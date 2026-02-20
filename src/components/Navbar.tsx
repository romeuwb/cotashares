import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-primary/90 backdrop-blur-md border-b border-primary-foreground/10">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-display font-bold text-primary-foreground">
            Cota<span className="text-accent">Share</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors">
            Início
          </Link>
          <Link to="/marketplace" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors">
            Marketplace
          </Link>
          <Link to="/como-funciona" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors">
            Como Funciona
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-accent hover:bg-primary-foreground/5">
            Entrar
          </Button>
          <Button variant="gold" size="sm">
            <User className="mr-2 h-4 w-4" />
            Criar Conta
          </Button>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-primary-foreground"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-primary border-t border-primary-foreground/10 overflow-hidden"
          >
            <div className="container py-4 flex flex-col gap-3">
              <Link to="/" className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Início</Link>
              <Link to="/marketplace" className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Marketplace</Link>
              <Link to="/como-funciona" className="py-2 text-sm text-primary-foreground/80 hover:text-accent">Como Funciona</Link>
              <div className="flex gap-3 pt-3 border-t border-primary-foreground/10">
                <Button variant="ghost" size="sm" className="text-primary-foreground/80 flex-1">Entrar</Button>
                <Button variant="gold" size="sm" className="flex-1">Criar Conta</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
