import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, ArrowDownLeft, ArrowUpRight, Clock } from "lucide-react";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statusLabels: Record<string, string> = {
  pendente: "Pendente",
  pago_retido: "Pago (custódia)",
  em_uso: "Em uso",
  finalizado: "Finalizado",
  cancelado: "Cancelado",
};

const statusColors: Record<string, string> = {
  pendente: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  pago_retido: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  em_uso: "bg-green-500/15 text-green-600 border-green-500/30",
  finalizado: "bg-muted text-muted-foreground border-border",
  cancelado: "bg-destructive/15 text-destructive border-destructive/30",
};

const TransacoesPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchTx = async () => {
      const { data } = await supabase
        .from("transactions")
        .select("*, listings(*, cotas(*, resorts(*)))")
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order("created_at", { ascending: false });
      setTransactions(data || []);
      setLoading(false);
    };
    fetchTx();
  }, [user]);

  const purchases = transactions.filter((t) => t.buyer_id === user?.id);
  const sales = transactions.filter((t) => t.seller_id === user?.id);

  const TxList = ({ items }: { items: any[] }) => {
    if (items.length === 0) {
      return (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhuma transação encontrada.</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {items.map((t) => {
          const isBuyer = t.buyer_id === user?.id;
          const resort = t.listings?.cotas?.resorts;
          return (
            <Card key={t.id} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${isBuyer ? "bg-destructive/10" : "bg-green-500/10"}`}>
                      {isBuyer ? <ArrowUpRight className="h-4 w-4 text-destructive" /> : <ArrowDownLeft className="h-4 w-4 text-green-600" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {resort?.name || "Resort"} — {t.listings?.type === "aluguel" ? "Aluguel" : t.listings?.type === "venda" ? "Venda" : "Ingresso"}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(t.created_at), "dd/MM/yyyy HH:mm")}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-semibold ${isBuyer ? "text-destructive" : "text-green-600"}`}>
                      {isBuyer ? "-" : "+"}R$ {Number(isBuyer ? t.amount : t.seller_amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                    <Badge className={`text-[10px] ${statusColors[t.status] || ""}`}>
                      {statusLabels[t.status] || t.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Histórico de Transações</h1>
          <p className="text-muted-foreground">Todas as suas compras e vendas na plataforma</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <Tabs defaultValue="todas">
            <TabsList>
              <TabsTrigger value="todas">Todas ({transactions.length})</TabsTrigger>
              <TabsTrigger value="compras">Compras ({purchases.length})</TabsTrigger>
              <TabsTrigger value="vendas">Vendas ({sales.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="todas" className="mt-4">
              <TxList items={transactions} />
            </TabsContent>
            <TabsContent value="compras" className="mt-4">
              <TxList items={purchases} />
            </TabsContent>
            <TabsContent value="vendas" className="mt-4">
              <TxList items={sales} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TransacoesPage;
