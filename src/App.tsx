import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import DashboardOverview from "./pages/dashboard/DashboardOverview.tsx";
import ProjectsPage from "./pages/dashboard/ProjectsPage.tsx";
import CreateProjectPage from "./pages/dashboard/CreateProjectPage.tsx";
import ProjectDetailPage from "./pages/dashboard/ProjectDetailPage.tsx";
import WaitlistUsersPage from "./pages/dashboard/WaitlistUsersPage.tsx";
import EmailsPage from "./pages/dashboard/EmailsPage.tsx";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage.tsx";
import PaymentsPage from "./pages/dashboard/PaymentsPage.tsx";
import SettingsPage from "./pages/dashboard/SettingsPage.tsx";
import AdminPanel from "./pages/dashboard/AdminPanel.tsx";
import WaitlistSignup from "./pages/WaitlistSignup.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />}>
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
  </QueryClientProvider>
);

export default App;
