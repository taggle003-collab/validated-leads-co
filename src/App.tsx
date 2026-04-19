import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import DashboardOverview from "./pages/dashboard/DashboardOverview";
import ProjectsPage from "./pages/dashboard/ProjectsPage";
import CreateProjectPage from "./pages/dashboard/CreateProjectPage";
import ProjectDetailPage from "./pages/dashboard/ProjectDetailPage";
import CustomDomainPage from "./pages/dashboard/CustomDomainPage";
import WaitlistUsersPage from "./pages/dashboard/WaitlistUsersPage";
import EmailsPage from "./pages/dashboard/EmailsPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import PaymentsPage from "./pages/dashboard/PaymentsPage";
import WithdrawalsPage from "./pages/dashboard/WithdrawalsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import AdminPanel from "./pages/dashboard/AdminPanel";
import WaitlistSignup from "./pages/WaitlistSignup";
import NotFound from "./pages/NotFound";
import { getProjectIdForHostname } from "@/lib/customDomain";

const queryClient = new QueryClient();

// If the app is being served on a creator's verified custom domain at "/",
// resolve that hostname to a project and render the waitlist page directly.
const HostnameRouter = () => {
  const [resolved, setResolved] = useState<{ checked: boolean; projectId: string | null }>({
    checked: false,
    projectId: null,
  });

  useEffect(() => {
    const host = window.location.hostname;
    // Skip our own hosts
    const isOwnHost =
      host === "localhost" ||
      host.endsWith(".lovable.app") ||
      host.endsWith(".lovable.dev") ||
      host === "127.0.0.1";
    if (isOwnHost) {
      setResolved({ checked: true, projectId: null });
      return;
    }
    getProjectIdForHostname(host)
      .then((projectId) => setResolved({ checked: true, projectId }))
      .catch(() => setResolved({ checked: true, projectId: null }));
  }, []);

  if (!resolved.checked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (resolved.projectId) {
    return <WaitlistSignup overrideProjectId={resolved.projectId} />;
  }

  return <Index />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HostnameRouter />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/new" element={<CreateProjectPage />} />
              <Route path="projects/:id" element={<ProjectDetailPage />} />
              <Route path="projects/:id/domains" element={<CustomDomainPage />} />
              <Route path="users" element={<WaitlistUsersPage />} />
              <Route path="emails" element={<EmailsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="withdrawals" element={<WithdrawalsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="admin" element={<AdminPanel />} />
              <Route path="admin/users" element={<AdminPanel />} />
              <Route path="admin/credits" element={<AdminPanel />} />
              <Route path="admin/analytics" element={<AdminPanel />} />
            </Route>
            <Route path="/waitlist/:projectId" element={<WaitlistSignup />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
