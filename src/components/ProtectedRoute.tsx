import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef } from "react";

const isPreviewEnv = window.location.hostname.includes("lovable.app") || 
                     window.location.hostname === "localhost" ||
                     window.location.hostname === "127.0.0.1";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, isDemo, enableDemoMode } = useAuth();
  const demoTriggered = useRef(false);

  // Auto-enable demo mode in preview/development
  if (!loading && !user && !isDemo && !demoTriggered.current && isPreviewEnv) {
    demoTriggered.current = true;
    enableDemoMode();
  }

  if (loading || (!user && !isDemo && isPreviewEnv)) {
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
