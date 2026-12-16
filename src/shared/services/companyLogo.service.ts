import { supabase } from "@/integrations/supabase/client";
import { shrinkLogoDataUrl } from "@/shared/utils/logoImage";

/**
 * Re-saves a stored company logo at PDF size when it is larger than
 * `LOGO_MAX_DIMENSION` or in a format the PDF functions cannot draw.
 * Returns true when the profile row was updated.
 */
export async function shrinkStoredCompanyLogo(userId: string, logo: string): Promise<boolean> {
  const shrunk = await shrinkLogoDataUrl(logo);
  if (!shrunk) return false;

  const { error } = await supabase
    .from("profiles")
    .update({ company_logo: shrunk })
    .eq("user_id", userId);

  if (error) throw error;
  return true;
}
