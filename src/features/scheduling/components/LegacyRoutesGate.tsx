import { Navigate } from "react-router-dom";
import { LoadingSpinner } from "@/shared/components/common/LoadingSpinner";
import { useHasLegacyRoutes } from "../hooks/useRoutes";

/**
 * Routes is retired. Only owners with appointments in 2027 can still open
 * the screen, and only to view what is already scheduled.
 */
export function LegacyRoutesGate({ children }: { children: React.ReactNode }) {
  const { data: hasLegacyRoutes, isLoading } = useHasLegacyRoutes();

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!hasLegacyRoutes) return <Navigate to="/schedule" replace />;
  return <>{children}</>;
}
