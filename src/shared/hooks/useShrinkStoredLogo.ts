import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useProfile } from "@/shared/hooks/useProfile";
import { shrinkStoredCompanyLogo } from "@/shared/services/companyLogo.service";
import { QK } from "@/shared/config/queryKeys";

/** One attempt per logo per page load, so a failed save does not loop. */
const attempted = new Set<string>();

/**
 * Shrinks a logo uploaded before uploads were resized, so the owner's PDFs
 * render with the logo instead of hitting the edge function CPU limit.
 */
export function useShrinkStoredLogo() {
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const userId = profile?.user_id;
  const logo = profile?.company_logo;

  useEffect(() => {
    if (!userId || !logo || !logo.startsWith("data:image/")) return;
    const key = `${userId}:${logo.length}:${logo.slice(-32)}`;
    if (attempted.has(key)) return;
    attempted.add(key);

    shrinkStoredCompanyLogo(userId, logo)
      .then((updated) => {
        if (updated) queryClient.invalidateQueries({ queryKey: QK.profile });
      })
      .catch((err) => console.warn("[useShrinkStoredLogo] could not shrink logo", err));
  }, [userId, logo, queryClient]);
}
