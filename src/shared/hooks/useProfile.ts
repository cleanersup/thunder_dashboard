import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { QK } from "@/shared/config/queryKeys";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const PROFILE_WAIT_ATTEMPTS = 24;
const PROFILE_WAIT_MS = 400;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function fetchProfileRow(userId: string): Promise<Profile | null> {
  for (let attempt = 0; attempt < PROFILE_WAIT_ATTEMPTS; attempt++) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    if (data) return data;
    if (attempt < PROFILE_WAIT_ATTEMPTS - 1) await wait(PROFILE_WAIT_MS);
  }
  return null;
}

/**
 * Fetches the authenticated user's profile from Supabase.
 * Signup inserts the real profile after the Auth session exists, so a missing
 * row is retried before a blank recovery row is created.
 *
 * @returns TanStack Query result containing the profile row or null
 * @example
 * const { data: profile, isLoading } = useProfile();
 */
export function useProfile() {
  return useQuery<Profile | null>({
    queryKey: QK.profile,
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const existing = await fetchProfileRow(user.id);
      if (existing) return existing;

      // Recovery for an Auth user whose signup insert never landed.
      const { data: newProfile, error: createError } = await supabase
        .from("profiles")
        .insert({ user_id: user.id, first_name: "", last_name: "" })
        .select()
        .maybeSingle();

      if (createError) {
        const raced = await fetchProfileRow(user.id);
        if (raced) return raced;
        throw createError;
      }
      return newProfile;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

/**
 * Builds a formatted full address string from a profile row.
 * @param profile - Profile row from Supabase
 * @returns Formatted address or empty string if profile is null
 */
export function getCompanyAddress(profile: Profile | null | undefined): string {
  if (!profile) return "";
  const apt = profile.company_apt_suite ? ` ${profile.company_apt_suite}` : "";
  return `${profile.company_address}${apt}, ${profile.company_city}, ${profile.company_state} ${profile.company_zip}`;
}
