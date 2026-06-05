import {
  LayoutDashboard, FolderKanban, PlusCircle, Users, Mail, BarChart3,
  CreditCard, Settings, LogOut, ShieldCheck, FileText, Send, Bookmark, Wallet, Home,
  MessageSquare, RotateCcw,
} from "lucide-react";
import { NavLink, useLocation, Link } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel,
  SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useUserPlan } from "@/hooks/useUserPlan";
import { Badge } from "@/components/ui/badge";

const creatorNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Projects", url: "/dashboard/projects", icon: FolderKanban },
  { title: "Create Project", url: "/dashboard/projects/new", icon: PlusCircle },
  { title: "Waitlist Users", url: "/dashboard/users", icon: Users },
  { title: "My Waitlists", url: "/dashboard/joined", icon: Bookmark },
  { title: "Emails", url: "/dashboard/emails", icon: Mail },
  { title: "Analytics", url: "/dashboard/analytics", icon: BarChart3 },
  { title: "Payments", url: "/dashboard/payments", icon: CreditCard },
  { title: "Refunds", url: "/dashboard/refunds", icon: RotateCcw },
  { title: "Withdrawals", url: "/dashboard/withdrawals", icon: Wallet },
  { title: "Feedback", url: "/dashboard/feedback", icon: MessageSquare },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

const adminNav = [
  { title: "Admin Panel", url: "/dashboard/admin", icon: ShieldCheck },
  { title: "Blog Posts", url: "/dashboard/admin/blog", icon: FileText },
  { title: "Broadcast", url: "/dashboard/admin/broadcast", icon: Send },
];

export function DashboardSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { user, logout, profile } = useAuth();
  const navigate = useNavigate();
  const isAdmin = profile?.role === "admin";
  const { data: userPlan } = useUserPlan();
  const planId = userPlan?.plan ?? "free";
  const planLabel = planId === "lifetime" ? "Lifetime" : planId === "pro" ? "Pro" : "Free";
  const planClass =
    planId === "lifetime"
      ? "bg-yellow-400/15 text-yellow-400 border-yellow-400/30"
      : planId === "pro"
      ? "bg-primary/15 text-primary border-primary/30"
      : "bg-muted text-muted-foreground border-border";

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="pt-4">
        {!collapsed && (
          <Link to="/" className="px-4 pb-2 flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Back to home">
            <img src="/favicon.png" alt="UserOath logo" className="h-6 w-6" />
            <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              UserOath
            </span>
          </Link>
        )}

        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] uppercase tracking-wider text-muted-foreground/60">Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Back to home">
                  <NavLink to="/" className="transition-colors duration-150 text-muted-foreground hover:text-foreground">
                    <Home className="h-4 w-4" />
                    {!collapsed && <span>Back to home</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {creatorNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <NavLink to={item.url} className="transition-colors duration-150">
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[11px] uppercase tracking-wider text-muted-foreground/60">Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNav.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                      <NavLink to={item.url} className="transition-colors duration-150">
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 bg-primary/20">
              {profile?.profileImage ? (
                <AvatarImage src={profile.profileImage} alt="Profile" />
              ) : (
                <AvatarFallback className="bg-primary/20 text-primary text-xs">
                  {profile?.name?.[0] || user?.displayName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{profile?.name || user?.displayName || "User"}</p>
              <div className="flex items-center gap-1.5">
                <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                <Badge variant="outline" className={`text-[9px] px-1.5 py-0 h-4 leading-none ${planClass}`}>{planLabel}</Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Avatar className="h-8 w-8 bg-primary/20 mx-auto">
            {profile?.profileImage ? (
              <AvatarImage src={profile.profileImage} alt="Profile" />
            ) : (
              <AvatarFallback className="bg-primary/20 text-primary text-xs">
                {profile?.name?.[0] || user?.displayName?.[0] || "U"}
              </AvatarFallback>
            )}
          </Avatar>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
