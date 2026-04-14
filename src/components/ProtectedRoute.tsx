import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, isDemo, enableDemoMode } = useAuth();

  // Auto-enable demo mode in preview/development
  useEffect(() => {
    if (!loading && !user && !isDemo) {
      const isPreview = window.location.hostname.includes("lovable.app") || 
                        window.location.hostname === "localhost" ||
                        window.location.hostname === "127.0.0.1";
      if (isPreview) {
        enableDemoMode();
      }
    }
  }, [loading, user, isDemo, enableDemoMode]);

  if (loading) {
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
