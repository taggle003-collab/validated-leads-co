import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation, useParams } from "react-router-dom";
import { useEffect, useState, Suspense, lazy } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";
import CookieConsent from "@/components/CookieConsent";
import Index from "./pages/Index";
import { usePageviewTracker } from "@/hooks/usePageviewTracker";
import UpgradeProcessing from "./pages/UpgradeProcessing";
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const DashboardOverview = lazy(() => import("./pages/dashboard/DashboardOverview"));
const ProjectsPage = lazy(() => import("./pages/dashboard/ProjectsPage"));
const CreateProjectPage = lazy(() => import("./pages/dashboard/CreateProjectPage"));
const ProjectDetailPage = lazy(() => import("./pages/dashboard/ProjectDetailPage"));
const CustomDomainPage = lazy(() => import("./pages/dashboard/CustomDomainPage"));
const WaitlistUsersPage = lazy(() => import("./pages/dashboard/WaitlistUsersPage"));
const EmailsPage = lazy(() => import("./pages/dashboard/EmailsPage"));
const FeedbackPage = lazy(() => import("./pages/dashboard/FeedbackPage"));
const AnalyticsPage = lazy(() => import("./pages/dashboard/AnalyticsPage"));
const PaymentsPage = lazy(() => import("./pages/dashboard/PaymentsPage"));
const RefundsPage = lazy(() => import("./pages/dashboard/RefundsPage"));
const WithdrawalsPage = lazy(() => import("./pages/dashboard/WithdrawalsPage"));
const SettingsPage = lazy(() => import("./pages/dashboard/SettingsPage"));
const JoinedWaitlistsPage = lazy(() => import("./pages/dashboard/JoinedWaitlistsPage"));
const AdminPanel = lazy(() => import("./pages/dashboard/AdminPanel"));
const AdminBlogList = lazy(() => import("./pages/dashboard/admin/AdminBlogList"));
const AdminBlogEditor = lazy(() => import("./pages/dashboard/admin/AdminBlogEditor"));
const AdminBroadcast = lazy(() => import("./pages/dashboard/admin/AdminBroadcast"));
const WaitlistSignup = lazy(() => import("./pages/WaitlistSignup"));
const NotFound = lazy(() => import("./pages/NotFound"));
const BlogIndex = lazy(() => import("./pages/blog/BlogIndex"));
const BlogPost = lazy(() => import("./pages/blog/BlogPost"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const EmailUnsubscribe = lazy(() => import("./pages/EmailUnsubscribe"));
const Pricing = lazy(() => import("./pages/Pricing"));
import { getProjectIdForHostname, getSlugFromSubdomain, canUseSubdomainForHost } from "@/lib/customDomain";
import { getProjectBySlug } from "@/lib/firestore";

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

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

    // 1) Try resolving as a fully custom domain (creator brought their own).
    // 2) Otherwise, if this looks like `<slug>.<platform-apex>`, resolve the
    //    slug against the projects table so the waitlist renders directly.
    (async () => {
      try {
        const byCustom = await getProjectIdForHostname(host);
        if (byCustom) {
          setResolved({ checked: true, projectId: byCustom });
          return;
        }

        if (canUseSubdomainForHost(host)) {
          // Treat the last two labels as the platform apex (e.g. "myapp.com").
          const parts = host.split(".");
          const apex = parts.slice(-2).join(".");
          const slug = getSlugFromSubdomain(host, apex);
          if (slug) {
            const project = await getProjectBySlug(slug);
            if (project) {
              setResolved({ checked: true, projectId: project.id });
              return;
            }
          }
        }
      } catch {
        // fall through
      }
      setResolved({ checked: true, projectId: null });
    })();
  }, []);

  if (!resolved.checked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (resolved.projectId) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <WaitlistSignup overrideProjectId={resolved.projectId} />
      </Suspense>
    );
  }

  return <Index />;
};

// Handles /:slug on the main platform domain (e.g. www.useroath.com/mywaitlist).
const SlugRouter = () => {
  const { slug } = useParams();
  return (
    <Suspense fallback={<RouteFallback />}>
      <WaitlistSignup overrideProjectId={slug} />
    </Suspense>
  );
};

const RouteAnalytics = () => {
  usePageviewTracker();
  return null;
};

const noindexPrefixes = [
  "/dashboard",
  "/login",
  "/signup",
  "/forgot-password",
  "/unsubscribe",
  "/email-unsubscribe",
  "/upgrade",
];

const RouteRobotsMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const shouldNoindex = noindexPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
    const existing = document.querySelector('meta[name="robots"]');

    if (!shouldNoindex) {
      existing?.remove();
      return;
    }

    const meta = existing || document.createElement("meta");
    meta.setAttribute("name", "robots");
    meta.setAttribute("content", "noindex,nofollow");
    if (!existing) document.head.appendChild(meta);
  }, [pathname]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteAnalytics />
          <RouteRobotsMeta />
          <Suspense fallback={<RouteFallback />}>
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
              <Route path="feedback" element={<FeedbackPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="refunds" element={<RefundsPage />} />
              <Route path="withdrawals" element={<WithdrawalsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="joined" element={<JoinedWaitlistsPage />} />
              <Route path="admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
              <Route path="admin/users" element={<AdminRoute><AdminPanel /></AdminRoute>} />
              <Route path="admin/credits" element={<AdminRoute><AdminPanel /></AdminRoute>} />
              <Route path="admin/analytics" element={<AdminRoute><AdminPanel /></AdminRoute>} />
              <Route path="admin/blog" element={<AdminRoute><AdminBlogList /></AdminRoute>} />
              <Route path="admin/blog/new" element={<AdminRoute><AdminBlogEditor /></AdminRoute>} />
              <Route path="admin/blog/:id" element={<AdminRoute><AdminBlogEditor /></AdminRoute>} />
              <Route path="admin/broadcast" element={<AdminRoute><AdminBroadcast /></AdminRoute>} />
            </Route>
            <Route path="/waitlist/:projectId" element={<WaitlistSignup />} />
            <Route path="/blog" element={<BlogIndex />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/email-unsubscribe" element={<EmailUnsubscribe />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/upgrade/processing" element={<ProtectedRoute><UpgradeProcessing /></ProtectedRoute>} />
            <Route path="/:slug" element={<SlugRouter />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <CookieConsent />
        </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
