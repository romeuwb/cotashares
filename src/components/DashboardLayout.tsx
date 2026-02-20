import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, Building2, MessageSquare, Wallet, FileText, ShieldCheck, BarChart3,
  Menu, X, LogOut, User, Home, Settings, ArrowLeftRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import NotificationBell from "@/components/NotificationBell";
import { cn } from "@/lib/utils";

type ViewMode = "usuario" | "admin";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    // Default to admin if on admin route and has role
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
         className={cn(
           "fixed inset-y-0 left-0 z-50 w-64 bg-primary transform transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 flex flex-col overflow-hidden",
           sidebarOpen ? "translate-x-0" : "-translate-x-full"
         )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-primary-foreground/10">
          <Link to="/" className="font-display font-bold text-primary-foreground text-lg">
            Cota<span className="text-accent">Share</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-primary-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode indicator in sidebar */}
        <div className="px-3 pt-3 pb-1">
          <div className={cn(
            "rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-center",
            viewMode === "admin"
              ? "bg-destructive/20 text-destructive"
              : "bg-accent/20 text-accent"
          )}>
            {viewMode === "admin" ? "⚙️ Painel Admin" : "👤 Painel do Usuário"}
          </div>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto flex-1">
          {navItems.map((item) => {
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-primary-foreground/10 space-y-1 mt-auto">
          {isAdmin && (
            <button
              onClick={toggleMode}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-accent hover:bg-primary-foreground/10 transition-colors font-medium"
            >
              <ArrowLeftRight className="h-4 w-4" />
              {viewMode === "admin" ? "Ir para Painel Usuário" : "Ir para Painel Admin"}
            </button>
          )}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-foreground">
              <Menu className="h-5 w-5" />
            </button>

            {/* Mode badge in header */}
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
