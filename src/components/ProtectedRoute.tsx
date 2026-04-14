import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

const isPreviewEnv = () =>
  window.location.hostname.includes("lovable.app") ||
  window.location.hostname.includes("lovableproject.com") ||
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, isDemo, enableDemoMode } = useAuth();
  const preview = isPreviewEnv();

  useEffect(() => {
    if (!loading && !user && !isDemo && preview) {
      enableDemoMode();
    }
  }, [loading, user, isDemo, preview, enableDemoMode]);

  if (loading || (!user && !isDemo && preview)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user && !isDemo) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default ProtectedRoute;
