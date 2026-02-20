import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Check, X, ArrowRightLeft } from "lucide-react";

const statusLabels: Record<string, string> = {
  pendente: "Pendente",
  aceita: "Aceita",
  recusada: "Recusada",
  contra_proposta: "Contra-proposta",
};

const statusColors: Record<string, string> = {
  pendente: "bg-gold/15 text-gold border-gold/30",
  aceita: "bg-green-500/15 text-green-600 border-green-500/30",
  recusada: "bg-destructive/15 text-destructive border-destructive/30",
  contra_proposta: "bg-accent/15 text-accent border-accent/30",
};

const PropostasPage = () => {
  const { user } = useAuth();
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("proposals")
        .select("*, listings(*, cotas(*, resorts(*))), profiles!proposals_buyer_id_fkey(full_name)")
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order("created_at", { ascending: false });
      setProposals(data || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("proposals").update({ status: status as "aceita" | "recusada" | "contra_proposta" }).eq("id", id);
    setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Central de Propostas</h1>
          <p className="text-muted-foreground">Gerencie todas as suas propostas de negociação</p>
        </div>

        {proposals.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhuma proposta encontrada.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {proposals.map((p) => {
              const isSeller = p.seller_id === user?.id;
              return (
                <Card key={p.id} className="shadow-premium border-border/50">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-display font-semibold text-foreground">
                            {p.listings?.cotas?.resorts?.name || "Resort"}
                          </h3>
                          <Badge className={statusColors[p.status]}>
                            {statusLabels[p.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {isSeller ? "Proposta recebida" : "Proposta enviada"} · R$ {Number(p.amount).toLocaleString("pt-BR")}
                        </p>
                        {p.counter_amount && (
                          <p className="text-sm text-accent mt-1">
                            Contra-proposta: R$ {Number(p.counter_amount).toLocaleString("pt-BR")}
                          </p>
                        )}
                        {p.message && (
                          <p className="text-sm text-muted-foreground/70 mt-2 italic">"{p.message}"</p>
                        )}
                      </div>

                      {isSeller && p.status === "pendente" && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="gold" onClick={() => updateStatus(p.id, "aceita")}>
                            <Check className="mr-1 h-4 w-4" /> Aceitar
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateStatus(p.id, "recusada")}>
                            <X className="mr-1 h-4 w-4" /> Recusar
                          </Button>
                        </div>
                      )}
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

export default PropostasPage;
