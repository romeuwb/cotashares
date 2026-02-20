import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MessageSquare, Wallet, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const DashboardPage = () => {
  const { user, hasRole } = useAuth();
  const isOwner = hasRole("owner");
  const isAdmin = hasRole("admin");

  const stats = [
    { label: "Cotas Ativas", value: "0", icon: Building2, color: "text-accent" },
    { label: "Propostas", value: "0", icon: MessageSquare, color: "text-accent" },
    { label: "Saldo Disponível", value: "R$ 0,00", icon: Wallet, color: "text-accent" },
    { label: "Negociações", value: "0", icon: TrendingUp, color: "text-accent" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
            Olá, {user?.user_metadata?.full_name || "Usuário"} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            {isAdmin ? "Painel Administrativo" : isOwner ? "Gerencie suas cotas e propostas" : "Encontre as melhores oportunidades"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="shadow-premium border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  </div>
                  <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center">
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhuma atividade recente. Comece explorando o marketplace!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
