import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye } from "lucide-react";
import TransactionTracker, { getAluguelSteps } from "@/components/TransactionTracker";
import { useAuth } from "@/hooks/useAuth";

const ContratosPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("transactions")
      .select("*, listings(*, cotas(*, resorts(*)))")
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .then(({ data }) => setTransactions(data || []));
  }, [user]);

  const statusLabels: Record<string, string> = {
    pendente: "Pendente",
    pago_retido: "Pago (Escrow)",
    em_uso: "Em Uso",
    finalizado: "Finalizado",
    cancelado: "Cancelado",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Meus Contratos</h1>
          <p className="text-muted-foreground">Contratos gerados, vouchers e acompanhamento de transações</p>
        </div>

        {transactions.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum contrato gerado ainda.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Contratos são gerados automaticamente após a confirmação de pagamento.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {transactions.map((txn) => {
              const resort = txn.listings?.cotas?.resorts?.name || "Resort";
              const unit = txn.listings?.cotas?.unit_number || "Unidade";
              const steps = getAluguelSteps(txn.status);

              return (
                <Card key={txn.id} className="shadow-premium border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="font-display text-lg">{resort} — {unit}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Contrato #{txn.id.slice(0, 8)} · R$ {Number(txn.amount).toLocaleString("pt-BR")}
                        </p>
                      </div>
                      <Badge variant="outline" className="border-accent/40 text-accent">
                        {statusLabels[txn.status] || txn.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Contract preview */}
                    <div className="rounded-lg border border-border p-4 bg-muted/30 text-sm space-y-2">
                      <p className="font-semibold text-foreground">Contrato de {txn.listings?.type === "venda" ? "Cessão" : "Locação"} de Cota</p>
                      <div className="grid grid-cols-2 gap-y-1 text-xs">
                        <span className="text-muted-foreground">Comprador/Locatário</span>
                        <span className="text-foreground">ID: {txn.buyer_id.slice(0, 8)}...</span>
                        <span className="text-muted-foreground">Vendedor/Proprietário</span>
                        <span className="text-foreground">ID: {txn.seller_id.slice(0, 8)}...</span>
                        <span className="text-muted-foreground">Valor Total</span>
                        <span className="text-foreground">R$ {Number(txn.amount).toLocaleString("pt-BR")}</span>
                        <span className="text-muted-foreground">Taxa Plataforma</span>
                        <span className="text-foreground">R$ {Number(txn.platform_fee).toLocaleString("pt-BR")}</span>
                        <span className="text-muted-foreground">Valor Líquido</span>
                        <span className="text-foreground">R$ {Number(txn.seller_amount).toLocaleString("pt-BR")}</span>
                        <span className="text-muted-foreground">Data</span>
                        <span className="text-foreground">{new Date(txn.created_at).toLocaleDateString("pt-BR")}</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Status Tracker */}
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-3">Acompanhamento</p>
                      <TransactionTracker steps={steps} />
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" disabled>
                        <Eye className="h-4 w-4 mr-1" /> Visualizar Contrato
                      </Button>
                      <Button variant="outline" size="sm" disabled>
                        <Download className="h-4 w-4 mr-1" /> Baixar PDF
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ContratosPage;
