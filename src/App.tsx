import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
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
import WaitlistUsersPage from "./pages/dashboard/WaitlistUsersPage";
import EmailsPage from "./pages/dashboard/EmailsPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import PaymentsPage from "./pages/dashboard/PaymentsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import AdminPanel from "./pages/dashboard/AdminPanel";
import WaitlistSignup from "./pages/WaitlistSignup";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/new" element={<CreateProjectPage />} />
              <Route path="projects/:id" element={<ProjectDetailPage />} />
              <Route path="users" element={<WaitlistUsersPage />} />
              <Route path="emails" element={<EmailsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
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
