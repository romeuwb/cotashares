import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Clock } from "lucide-react";

const CarteiraPage = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data: w } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();
      setWallet(w);

      if (w) {
        const { data: txns } = await supabase
          .from("wallet_transactions")
          .select("*")
          .eq("wallet_id", w.id)
          .order("created_at", { ascending: false });
        setTransactions(txns || []);
      }
    };
    fetch();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Carteira</h1>
          <p className="text-muted-foreground">Acompanhe seu saldo e histórico de transações</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="shadow-premium border-border/50 bg-gradient-navy">
            <CardContent className="p-5">
              <p className="text-sm text-primary-foreground/70">Saldo Disponível</p>
              <p className="text-3xl font-bold text-primary-foreground mt-1">
                R$ {wallet ? Number(wallet.available_balance).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "0,00"}
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-premium border-border/50">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Em Custódia</p>
              <p className="text-3xl font-bold text-accent mt-1">
                R$ {wallet ? Number(wallet.pending_balance).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "0,00"}
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-premium border-border/50">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Comissão (15%)</p>
              <p className="text-xs text-muted-foreground/70 mt-2">A plataforma retém 15% de cada transação finalizada. Você recebe 85%.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Extrato</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <WalletIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p>Nenhuma transação ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        txn.type === "credit" ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
                      }`}>
                        {txn.type === "credit" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{txn.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(txn.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <p className={`font-semibold ${txn.type === "credit" ? "text-green-600" : "text-destructive"}`}>
                      {txn.type === "credit" ? "+" : "-"}R$ {Number(txn.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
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

export default CarteiraPage;
