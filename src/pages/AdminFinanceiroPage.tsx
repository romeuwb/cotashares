import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, Check, Clock } from "lucide-react";
import { toast } from "sonner";

const statusLabels: Record<string, string> = {
  pendente: "Pendente",
  pago_retido: "Pago (Retido)",
  em_uso: "Em Uso",
  finalizado: "Finalizado",
  cancelado: "Cancelado",
};

const statusColors: Record<string, string> = {
  pendente: "bg-muted text-muted-foreground",
  pago_retido: "bg-gold/15 text-gold border-gold/30",
  em_uso: "bg-accent/15 text-accent border-accent/30",
  finalizado: "bg-green-500/15 text-green-600 border-green-500/30",
  cancelado: "bg-destructive/15 text-destructive border-destructive/30",
};

const AdminFinanceiroPage = () => {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("transactions")
      .select("*, profiles!transactions_seller_id_fkey(full_name)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setTransactions(data || []));
  }, []);

  const releasePayment = async (txn: any) => {
    // Update transaction status
    await supabase.from("transactions").update({ status: "finalizado" }).eq("id", txn.id);
    
    // Credit seller wallet
    const { data: wallet } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", txn.seller_id)
      .single();

    if (wallet) {
      await supabase.from("wallets").update({
        available_balance: Number(wallet.available_balance) + Number(txn.seller_amount),
        pending_balance: Math.max(0, Number(wallet.pending_balance) - Number(txn.seller_amount)),
      }).eq("id", wallet.id);

      await supabase.from("wallet_transactions").insert({
        wallet_id: wallet.id,
        transaction_id: txn.id,
        amount: txn.seller_amount,
        type: "credit",
        description: `Pagamento liberado - Transação #${txn.id.slice(0, 8)}`,
      });
    }

    setTransactions((prev) => prev.map((t) => (t.id === txn.id ? { ...t, status: "finalizado" } : t)));
    toast.success("Pagamento liberado ao vendedor!");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Gestor Financeiro</h1>
          <p className="text-muted-foreground">Gerencie pagamentos e liberações</p>
        </div>

        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Transações</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p>Nenhuma transação registrada.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((txn) => (
                  <div key={txn.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-border rounded-lg gap-3">
                    <div>
                      <p className="font-medium text-foreground">Transação #{txn.id.slice(0, 8)}</p>
                      <p className="text-sm text-muted-foreground">
                        Total: R$ {Number(txn.amount).toLocaleString("pt-BR")} · 
                        Fee: R$ {Number(txn.platform_fee).toLocaleString("pt-BR")} · 
                        Vendedor: R$ {Number(txn.seller_amount).toLocaleString("pt-BR")}
                      </p>
                      <Badge className={`mt-1 ${statusColors[txn.status]}`}>
                        {statusLabels[txn.status]}
                      </Badge>
                    </div>
                    {(txn.status === "pago_retido" || txn.status === "em_uso") && (
                      <Button variant="gold" size="sm" onClick={() => releasePayment(txn)}>
                        <Check className="mr-1 h-4 w-4" /> Liberar Pagamento
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminFinanceiroPage;
