import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, Building2, MessageSquare, Wallet, FileText, ShieldCheck, BarChart3,
  Menu, X, LogOut, User, Home, Settings, ArrowLeftRight, PanelLeftClose, PanelLeftOpen, Users, ChevronDown,
  ShoppingBag, ClipboardList, Ticket
} from "lucide-react";
import { Button } from "@/components/ui/button";
import NotificationBell from "@/components/NotificationBell";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";

type ViewMode = "usuario" | "admin";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (location.pathname.startsWith("/admin") && hasRole("admin")) return "admin";
    return "usuario";
  });

  const isOwner = hasRole("owner");
  const isAdmin = hasRole("admin");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("avatar_url")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data?.avatar_url) setAvatarUrl(data.avatar_url);
      });
  }, [user]);

  const userItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Explorar", href: "/marketplace", icon: Home },
    { label: "Minhas Cotas", href: "/dashboard/cotas", icon: Building2, show: isOwner || isAdmin },
    { label: "Minhas Reservas", href: "/dashboard/reservas", icon: Ticket },
    { label: "Propostas", href: "/dashboard/propostas", icon: MessageSquare },
    { label: "Transações", href: "/dashboard/transacoes", icon: ShoppingBag },
    { label: "Carteira", href: "/dashboard/carteira", icon: Wallet },
    { label: "Meus Contratos", href: "/dashboard/contratos", icon: FileText },
    { label: "Documentos", href: "/dashboard/documentos", icon: FileText, show: isOwner || isAdmin },
  ];

  const adminItems = [
    { label: "Moderação", href: "/admin/moderacao", icon: ShieldCheck },
    { label: "Clientes", href: "/admin/clientes", icon: Users },
    { label: "Financeiro", href: "/admin/financeiro", icon: Wallet },
    { label: "Configurações", href: "/admin/configuracoes", icon: Settings },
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
        aria-current={active ? "page" : undefined}
        onClick={() => setSidebarOpen(false)}
        className={cn(
          "flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-150",
          collapsed ? "px-3 py-3 md:justify-center md:px-2 md:py-2.5" : "px-3 py-3 md:py-2.5",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-control"
            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
        )}
      >
        <item.icon className={cn("h-4 w-4 shrink-0", active && "text-sidebar-accent-foreground")} />
        <span className={cn("min-w-0", collapsed && "md:hidden")}>{item.label}</span>
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs">{item.label}</TooltipContent>
        </Tooltip>
      );
    }
    return content;
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Sidebar ── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-sidebar-border transition-[width,transform] duration-200",
          "md:sticky md:top-0 md:h-screen md:translate-x-0",
          collapsed ? "md:w-[68px] w-64" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo row — ALWAYS full, never affected by collapse */}
        <div className="flex items-center h-14 shrink-0 justify-between px-4">
          <Link to="/" className="font-display font-bold text-sidebar-foreground text-lg whitespace-nowrap">
            {collapsed ? <><span className="md:hidden">Cota<span className="text-accent">Share</span></span><span className="hidden md:inline" aria-label="CotaShare">C<span className="text-accent">S</span></span></> : <>Cota<span className="text-accent">Share</span></>}
          </Link>

          {/* Close button — mobile only */}
          <Button variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} className="md:hidden text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Collapse toggle + Mode indicator */}
        <div className={cn("shrink-0 space-y-2", collapsed ? "px-2 pb-1" : "px-3 pb-1")}>
          {/* Collapse toggle — desktop only, sits above mode indicator */}
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost"
                aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                  "hidden md:flex items-center gap-3 w-full rounded-lg text-sm transition-colors",
                  "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  collapsed ? "justify-center px-2 py-2" : "px-3 py-2"
                )}
              >
                {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                {!collapsed && <span>Recolher</span>}
              </Button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="text-xs">Expandir menu</TooltipContent>
            )}
          </Tooltip>

          {/* Mode indicator */}
          {collapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <div className={cn(
                  "w-full h-10 md:h-auto md:aspect-square rounded-lg flex items-center justify-center gap-2 text-xs cursor-default",
                  viewMode === "admin"
                    ? "bg-sidebar-primary/20 text-sidebar-foreground"
                    : "bg-sidebar-accent text-sidebar-foreground"
                )}>
                  {viewMode === "admin" ? <Settings className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  <span className="md:hidden">{viewMode === "admin" ? "Painel Admin" : "Painel do Usuário"}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {viewMode === "admin" ? "Painel Admin" : "Painel do Usuário"}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className={cn(
              "rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-center",
              viewMode === "admin"
                ? "bg-sidebar-primary/20 text-sidebar-foreground border border-sidebar-primary/30"
                : "bg-sidebar-accent text-sidebar-foreground border border-sidebar-border"
            )}>
              {viewMode === "admin" ? "⚙️ Painel Admin" : "👤 Painel do Usuário"}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className={cn("flex-1 overflow-y-auto space-y-1", collapsed ? "p-2" : "p-3")}>
          {navItems.map((item) => (
            <NavItem key={item.href} item={item} />
          ))}
        </nav>

        {/* Bottom actions — no visible border */}
        <div className={cn("space-y-1 mt-auto shrink-0", collapsed ? "p-2" : "p-3")}>
          {/* Admin toggle */}
          {isAdmin && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="ghost"
                  aria-label={viewMode === "admin" ? "Ir para Usuário" : "Ir para Admin"}
                  onClick={toggleMode}
                  className={cn(
                    "flex items-center gap-3 w-full rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors font-medium",
                    collapsed ? "px-3 py-3 md:justify-center md:px-2 md:py-2.5" : "px-3 py-3 md:py-2.5"
                  )}
                >
                  <ArrowLeftRight className="h-4 w-4 shrink-0" />
                  <span className={cn(collapsed && "md:hidden")}>{viewMode === "admin" ? "Ir para Usuário" : "Ir para Admin"}</span>
                </Button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" className="text-xs">
                  {viewMode === "admin" ? "Painel Usuário" : "Painel Admin"}
                </TooltipContent>
              )}
            </Tooltip>
          )}

          {/* Sign out */}
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button variant="ghost"
                aria-label="Sair"
                onClick={handleSignOut}
                className={cn(
                  "flex items-center gap-3 w-full rounded-lg text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors",
                  collapsed ? "px-3 py-3 md:justify-center md:px-2 md:py-2.5" : "px-3 py-3 md:py-2.5"
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span className={cn(collapsed && "md:hidden")}>Sair</span>
              </Button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="text-xs">Sair</TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0 dashboard-theme bg-background">
        {/* Top bar — only hamburger + user info */}
        <header className="h-14 bg-primary border-b border-primary/80 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <Button variant="ghost" size="icon" aria-label="Abrir menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} className="md:hidden text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
            <Menu className="h-5 w-5" />
          </Button>

          <p className="min-w-0 flex-1 truncate text-sm font-medium text-primary-foreground/90">{navItems.find(item => item.href === location.pathname)?.label || "Minha conta"}</p>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" aria-label="Minha conta" className="flex items-center gap-2 h-auto py-1 hover:bg-primary-foreground/10">
                  <div className="text-right hidden sm:block max-w-64">
                    <p className="truncate text-sm font-medium text-primary-foreground">{user?.user_metadata?.full_name || "Usuário"}</p>
                    <p className="truncate text-xs text-primary-foreground/75">{user?.email}</p>
                  </div>
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={avatarUrl ?? undefined} alt="Avatar" className="object-cover" />
                    <AvatarFallback className="bg-accent text-accent-foreground text-sm font-bold">
                      {(user?.user_metadata?.full_name as string | undefined)
                        ?.split(" ").slice(0, 2).map((n: string) => n[0]).join("").toUpperCase()
                        ?? user?.email?.[0]?.toUpperCase()
                        ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="h-3 w-3 text-primary-foreground/50 hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/perfil" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" /> Meu Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="flex items-center gap-2 cursor-pointer text-destructive">
                  <LogOut className="h-4 w-4" /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
