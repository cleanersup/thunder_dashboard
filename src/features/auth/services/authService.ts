/**
 * @module authService
 * Authentication service for Thunder Pro web.
 * All calls use the shared Supabase client (localStorage persistence, no Capacitor).
 */

import { SIGNUP_WELCOME_EDGE_FUNCTION } from "@/config/signupWelcome.config";
import { supabase } from "@/integrations/supabase/client";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SignUpData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  companyName?: string;
  companyCountry: string;
  companyState?: string;
  referralCode?: string;
}

export interface SignUpResult {
  userId: string;
  verificationCode: string;
}

// ─── Service functions ────────────────────────────────────────────────────────

/**
 * Signs in a user with email and password.
 * @param email - User email address
 * @param password - User password
 * @returns Supabase session data
 * @throws {Error} If credentials are invalid or email is not confirmed
 */
export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

/**
 * Registers a new user, creates their profile, and sends a verification email.
 * @param data - User registration data
 * @returns Object with userId and the 6-digit verificationCode (pass to /verify-email)
 * @throws {Error} If signup fails or profile creation fails
 *
 * @example
 * const { verificationCode } = await signUp({ email, password, firstName, ... });
 * navigate("/verify-email", { state: { email, verificationCode } });
 */
export async function signUp(data: SignUpData): Promise<SignUpResult> {
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const redirectUrl = `${window.location.origin}/`;

  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        verification_code: verificationCode,
        first_name: data.firstName,
        last_name: data.lastName,
        platform: "web",
      },
    },
  });

  if (error) throw error;
  if (!authData.user) throw new Error("User creation failed");

  // Send verification email via Supabase edge function
  const { error: emailError } = await supabase.functions.invoke("send-verification-email", {
    body: { email: data.email, verificationCode },
  });

  if (emailError) {
    console.error("[authService] Failed to send verification email:", emailError);
  }

  // Create user profile
  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .insert({
      user_id: authData.user.id,
      first_name: data.firstName,
      last_name: data.lastName,
      phone_number: data.phoneNumber,
      company_name: data.companyName ?? null,
      company_country: data.companyCountry,
      company_state: data.companyState || null,
      referral_code: data.referralCode ?? null,
      trial_start_date: new Date().toISOString(),
    } as never)
    .select()
    .single();

  if (profileError) throw profileError;

  // Session exists before this insert. Tell the subscription provider the trial row is ready.
  window.dispatchEvent(new Event("subscription-updated"));

  const { error: internalNotifyError } = await supabase.functions.invoke(
    "notify-internal-registration",
    {
      body: {
        type: "INSERT",
        table: "profiles",
        record: profileRow,
        schema: "public",
      },
    },
  );
  if (internalNotifyError) {
    console.error("[authService] Failed to notify internal team of signup:", internalNotifyError);
  }

  const { error: welcomeError } = await supabase.functions.invoke(SIGNUP_WELCOME_EDGE_FUNCTION, {
    body: { userId: authData.user.id },
  });
  if (welcomeError) {
    console.error("[authService] Failed to send signup welcome (SMS/email):", welcomeError);
  }

  return { userId: authData.user.id, verificationCode };
}

/**
 * Signs out the current user.
 * @throws {Error} If sign-out fails
 */
export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export const UNKNOWN_EMAIL_MESSAGE =
  "Wrong email, we don't have an account with the provided email.";

/**
 * Reads the JSON body of a non-2xx edge function response. Without this the
 * Supabase client only exposes "Edge Function returned a non-2xx status code".
 */
async function readEdgeFunctionError(error: unknown): Promise<string | null> {
  const context = (error as { context?: Response }).context;
  if (!context || typeof context.clone !== "function") return null;
  try {
    const payload = await context.clone().json();
    return typeof payload?.error === "string" ? payload.error : null;
  } catch {
    return null;
  }
}

/** The recovery link can only fail to generate when no account matches the email. */
function isUnknownEmailError(detail: string | null): boolean {
  if (!detail) return false;
  return /generate password reset link|user not found|email not found/i.test(detail);
}

/**
 * Sends a password reset email via the send-password-reset-email edge function.
 * @param email - Email address to send the reset link to
 * @throws {Error} If the email has no account, or the edge function fails
 */
export async function sendPasswordResetEmail(email: string) {
  const { error } = await supabase.functions.invoke("send-password-reset-email", {
    body: { email, appUrl: window.location.origin },
  });
  if (!error) return;

  const detail = await readEdgeFunctionError(error);
  if (isUnknownEmailError(detail)) throw new Error(UNKNOWN_EMAIL_MESSAGE);
  throw new Error(detail ?? "We couldn't send the reset email. Please try again.");
}

/**
 * Updates the authenticated user's password.
 * Requires a valid session (user must have clicked the reset link from email).
 * @param password - New password (minimum 6 characters)
 * @throws {Error} If session is invalid or update fails
 */
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/**
 * Generates a new verification code and resends it to the user's email.
 * @param email - Email address to resend to
 * @returns The new 6-digit verification code (update location state with it)
 * @throws {Error} If the edge function fails
 */
export async function resendVerificationEmail(email: string): Promise<string> {
  const newCode = Math.floor(100000 + Math.random() * 900000).toString();
  const { error } = await supabase.functions.invoke("send-verification-email", {
    body: { email, verificationCode: newCode },
  });
  if (error) throw error;
  return newCode;
}
