import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, Building2, MessageSquare, Wallet, FileText, ShieldCheck, BarChart3,
  Menu, X, LogOut, User, Home, Settings, ArrowLeftRight, PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import NotificationBell from "@/components/NotificationBell";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type ViewMode = "usuario" | "admin";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (location.pathname.startsWith("/admin") && hasRole("admin")) return "admin";
    return "usuario";
  });

  const isOwner = hasRole("owner");
  const isAdmin = hasRole("admin");

  const userItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Explorar", href: "/marketplace", icon: Home },
    { label: "Minhas Cotas", href: "/dashboard/cotas", icon: Building2, show: isOwner || isAdmin },
    { label: "Propostas", href: "/dashboard/propostas", icon: MessageSquare },
    { label: "Carteira", href: "/dashboard/carteira", icon: Wallet },
    { label: "Meus Contratos", href: "/dashboard/contratos", icon: FileText },
    { label: "Documentos", href: "/dashboard/documentos", icon: FileText, show: isOwner || isAdmin },
  ];

  const adminItems = [
    { label: "Moderação", href: "/admin/moderacao", icon: ShieldCheck },
    { label: "Financeiro", href: "/admin/financeiro", icon: Wallet },
    { label: "Gateway", href: "/admin/gateway", icon: Settings },
    { label: "Métricas", href: "/admin/metricas", icon: BarChart3 },
  ];

  const navItems = viewMode === "admin" ? adminItems : userItems.filter((n) => n.show !== false);

  const toggleMode = () => {
    const next = viewMode === "usuario" ? "admin" : "usuario";
    setViewMode(next);
    navigate(next === "admin" ? "/admin/moderacao" : "/dashboard");
    setSidebarOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const NavItem = ({ item }: { item: typeof navItems[0] }) => {
    const active = location.pathname === item.href;
    const content = (
      <Link
        to={item.href}
        onClick={() => setSidebarOpen(false)}
        className={cn(
          "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
          collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
          active
            ? "bg-accent text-accent-foreground"
            : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
        )}
      >
        <item.icon className="h-4 w-4 shrink-0" />
        {!collapsed && item.label}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs">
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return content;
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-primary transform transition-all duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 flex flex-col overflow-hidden",
          collapsed ? "md:w-16 w-64" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header with collapse toggle */}
        <div className={cn("flex items-center h-16 px-3 border-b border-primary-foreground/10 shrink-0", collapsed ? "justify-center gap-0" : "justify-between")}>
          {!collapsed && (
            <Link to="/" className="font-display font-bold text-primary-foreground text-lg">
              Cota<span className="text-accent">Share</span>
            </Link>
          )}
          {collapsed && (
            <Link to="/" className="font-display font-bold text-accent text-lg">C</Link>
          )}
          
          {/* Collapse toggle – desktop only, in the header */}
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                  "hidden md:flex items-center justify-center rounded-md text-primary-foreground/50 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors h-8 w-8",
                  collapsed && "absolute top-4 left-1/2 -translate-x-1/2 mt-12"
                )}
              >
                {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">
              {collapsed ? "Expandir menu" : "Recolher menu"}
            </TooltipContent>
          </Tooltip>

          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-primary-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Collapse toggle below logo when collapsed */}
        {collapsed && (
          <div className="flex justify-center pt-2 shrink-0">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setCollapsed(false)}
                  className="hidden md:flex items-center justify-center rounded-md text-primary-foreground/50 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors h-8 w-8"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">Expandir menu</TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Mode indicator */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1 shrink-0">
            <div className={cn(
              "rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-center",
              viewMode === "admin"
                ? "bg-destructive/20 text-destructive"
                : "bg-accent/20 text-accent"
            )}>
              {viewMode === "admin" ? "⚙️ Painel Admin" : "👤 Painel do Usuário"}
            </div>
          </div>
        )}
        {collapsed && (
          <div className="px-2 pt-2 pb-1 shrink-0 flex justify-center">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center text-xs cursor-default",
                  viewMode === "admin"
                    ? "bg-destructive/20 text-destructive"
                    : "bg-accent/20 text-accent"
                )}>
                  {viewMode === "admin" ? "⚙️" : "👤"}
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {viewMode === "admin" ? "Painel Admin" : "Painel do Usuário"}
              </TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Nav */}
        <nav className={cn("space-y-1 overflow-y-auto flex-1", collapsed ? "p-2" : "p-3")}>
          {navItems.map((item) => (
            <NavItem key={item.href} item={item} />
          ))}
        </nav>

        {/* Bottom */}
        <div className={cn("border-t border-primary-foreground/10 space-y-1 mt-auto shrink-0", collapsed ? "p-2" : "p-3")}>
          {isAdmin && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  onClick={toggleMode}
                  className={cn(
                    "flex items-center gap-3 w-full rounded-lg text-sm text-accent hover:bg-primary-foreground/10 transition-colors font-medium",
                    collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
                  )}
                >
                  <ArrowLeftRight className="h-4 w-4 shrink-0" />
                  {!collapsed && (viewMode === "admin" ? "Ir para Painel Usuário" : "Ir para Painel Admin")}
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" className="text-xs">
                  {viewMode === "admin" ? "Painel Usuário" : "Painel Admin"}
                </TooltipContent>
              )}
            </Tooltip>
          )}

          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button
                onClick={handleSignOut}
                className={cn(
                  "flex items-center gap-3 w-full rounded-lg text-sm text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors",
                  collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && "Sair"}
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="text-xs">Sair</TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 dashboard-theme bg-background">
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-foreground">
              <Menu className="h-5 w-5" />
            </button>

            <Badge
              variant={viewMode === "admin" ? "destructive" : "secondary"}
              className="hidden sm:flex items-center gap-1 text-xs"
            >
              {viewMode === "admin" ? (
                <>
                  <ShieldCheck className="h-3 w-3" />
                  Administrador
                </>
              ) : (
                <>
                  <User className="h-3 w-3" />
                  Usuário
                </>
              )}
            </Badge>

            {isAdmin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMode}
                className="hidden md:flex items-center gap-1 text-xs h-7"
              >
                <ArrowLeftRight className="h-3 w-3" />
                Trocar para {viewMode === "admin" ? "Usuário" : "Admin"}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{user?.user_metadata?.full_name || "Usuário"}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
              <User className="h-4 w-4 text-accent-foreground" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
