import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, LayoutDashboard } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const isHome = useLocation().pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!isHome) return;
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [isHome]);
  const hidden = isHome && !scrolled && !mobileOpen;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-700 ease-out ${hidden ? "-translate-y-full focus-within:translate-y-0" : "translate-y-0"} bg-primary/90 backdrop-blur-md border-b border-primary-foreground/10`}>
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-display font-bold text-primary-foreground">
            Cota<span className="text-accent">Share</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors">Início</Link>
          <Link to="/marketplace" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors">Explorar</Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <NotificationBell />
              <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-accent hover:bg-primary-foreground/5" onClick={() => navigate("/dashboard")}>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
              <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-accent hover:bg-primary-foreground/5" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-accent hover:bg-primary-foreground/5" onClick={() => navigate("/auth")}>
                Entrar
              </Button>
              <Button variant="gold" size="sm" onClick={() => navigate("/auth")}>
                <User className="mr-2 h-4 w-4" />
                Criar Conta
              </Button>
            </>
          )}
        </div>

        <Button variant="ghost" size="icon" aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-primary border-t border-primary-foreground/10 overflow-hidden"
          >
            <div className="container py-4 flex flex-col gap-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Início</Link>
              <Link to="/marketplace" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Explorar</Link>
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Dashboard</Link>
                  <Button variant="ghost" size="sm" className="text-primary-foreground/80 justify-start" onClick={handleSignOut}>Sair</Button>
                </>
              ) : (
                <div className="flex gap-3 pt-3 border-t border-primary-foreground/10">
                  <Button variant="ghost" size="sm" className="text-primary-foreground/80 flex-1" onClick={() => { setMobileOpen(false); navigate("/auth"); }}>Entrar</Button>
                  <Button variant="gold" size="sm" className="flex-1" onClick={() => { setMobileOpen(false); navigate("/auth"); }}>Criar Conta</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
