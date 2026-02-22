import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, MessageSquare, Wallet, TrendingUp, ArrowRight, Plus, Ticket, Hotel, ShoppingBag, Search, Store } from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/DashboardLayout";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DashboardPage = () => {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const isOwner = hasRole("owner");
  const isAdmin = hasRole("admin");
  const [stats, setStats] = useState({ cotas: 0, propostas: 0, saldo: "0,00", negocios: 0, reservas: 0 });
  const [becomingOwner, setBecomingOwner] = useState(false);

  const handleBecomeOwner = async () => {
    if (!user) return;
    setBecomingOwner(true);
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role: "owner" as any });
    if (error) {
      if (error.code === "23505") toast.info("Você já possui acesso de proprietário.");
      else toast.error("Erro ao ativar acesso: " + error.message);
      setBecomingOwner(false);
    } else {
      toast.success("Acesso de proprietário ativado! Recarregando...");
      // Reload to refresh roles
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const [cotasRes, proposalsRes, walletRes, reservasRes] = await Promise.all([
        supabase.from("cotas").select("id", { count: "exact", head: true }).eq("owner_id", user.id).eq("is_active", true),
        supabase.from("proposals").select("id", { count: "exact", head: true }).or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).eq("status", "pendente"),
        supabase.from("wallets").select("available_balance").eq("user_id", user.id).single(),
        supabase.from("transactions").select("id", { count: "exact", head: true }).eq("buyer_id", user.id).in("status", ["pago_retido", "em_uso"]),
      ]);
      setStats({
        cotas: cotasRes.count || 0,
        propostas: proposalsRes.count || 0,
        saldo: walletRes.data ? Number(walletRes.data.available_balance).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "0,00",
        negocios: 0,
        reservas: reservasRes.count || 0,
      });
    };
    fetchStats();
  }, [user]);

  const ownerStatCards = [
    { label: "Cotas Ativas", value: String(stats.cotas), icon: Building2, color: "text-accent", bg: "bg-accent/10" },
    { label: "Propostas Pendentes", value: String(stats.propostas), icon: MessageSquare, color: "text-accent", bg: "bg-accent/10" },
    { label: "Saldo Disponível", value: `R$ ${stats.saldo}`, icon: Wallet, color: "text-accent", bg: "bg-accent/10" },
    { label: "Negociações", value: String(stats.negocios), icon: TrendingUp, color: "text-accent", bg: "bg-accent/10" },
  ];

  const buyerStatCards = [
    { label: "Reservas Ativas", value: String(stats.reservas), icon: Ticket, color: "text-accent", bg: "bg-accent/10" },
    { label: "Propostas Enviadas", value: String(stats.propostas), icon: MessageSquare, color: "text-accent", bg: "bg-accent/10" },
    { label: "Saldo Disponível", value: `R$ ${stats.saldo}`, icon: Wallet, color: "text-accent", bg: "bg-accent/10" },
  ];

  const statCards = isOwner || isAdmin ? ownerStatCards : buyerStatCards;

  const ownerActions = [
    { label: "Nova Cota", icon: Plus, href: "/dashboard/cotas", variant: "gold" as const },
    { label: "Marketplace", icon: TrendingUp, href: "/marketplace", variant: "outline" as const },
    { label: "Propostas", icon: MessageSquare, href: "/dashboard/propostas", variant: "outline" as const },
  ];

  const buyerActions = [
    { label: "Explorar Marketplace", icon: Search, href: "/marketplace", variant: "gold" as const },
    { label: "Minhas Reservas", icon: Ticket, href: "/dashboard/reservas", variant: "outline" as const },
    { label: "Propostas", icon: MessageSquare, href: "/dashboard/propostas", variant: "outline" as const },
  ];

  const quickActions = isOwner || isAdmin ? ownerActions : buyerActions;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
            Olá, {user?.user_metadata?.full_name?.split(" ")[0] || "Usuário"} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            {isAdmin ? "Painel Administrativo — visão geral do sistema" : isOwner ? "Gerencie suas cotas, propostas e finanças" : "Encontre as melhores oportunidades e acompanhe suas reservas"}
          </p>
        </motion.div>

        {/* Quick actions */}
        <div className="flex items-center gap-3 flex-wrap">
          {quickActions.map((action) => (
            <Button key={action.label} variant={action.variant} size="sm" onClick={() => navigate(action.href)} className="gap-2">
              <action.icon className="h-4 w-4" />
              {action.label}
            </Button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Card className="border-border/50 hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</p>
                      <p className="text-2xl font-bold text-foreground mt-1.5">{stat.value}</p>
                    </div>
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                      <stat.icon className={cn("h-5 w-5", stat.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Become Owner CTA — buyers only */}
        {!isOwner && !isAdmin && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
            <Card className="border-accent/30 bg-accent/5">
              <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-accent/15 flex items-center justify-center shrink-0">
                  <Store className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-display font-bold text-foreground text-lg">Quer vender ou alugar cotas?</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    Ative seu acesso de proprietário para cadastrar cotas e criar anúncios no marketplace.
                  </p>
                </div>
                <Button variant="gold" onClick={handleBecomeOwner} disabled={becomingOwner} className="gap-2 whitespace-nowrap">
                  <Building2 className="h-4 w-4" />
                  {becomingOwner ? "Ativando..." : "Quero Vender"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Activity */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-lg">Atividade Recente</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs text-accent gap-1" onClick={() => navigate("/dashboard/propostas")}>
                Ver tudo <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-accent/40" />
              </div>
              <p className="text-muted-foreground text-sm">Nenhuma atividade recente.</p>
              <p className="text-muted-foreground/70 text-xs mt-1">Comece explorando o marketplace ou cadastrando uma cota!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
