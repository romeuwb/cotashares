import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Check, X, FileText, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import ProposalChat from "@/components/ProposalChat";
const PLATFORM_FEE_RATE = 0.15;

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
  const navigate = useNavigate();
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [expandedChat, setExpandedChat] = useState<string | null>(null);
  useEffect(() => {
    if (!user) return;
    const fetchProposals = async () => {
      const { data: proposalsData } = await supabase
        .from("proposals")
        .select("*, listings(*, cotas(*, resorts(*)))")
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (!proposalsData || proposalsData.length === 0) {
        setProposals([]);
        setLoading(false);
        return;
      }

      // Fetch all participant profiles
      const allUserIds = [...new Set(proposalsData.flatMap((p) => [p.buyer_id, p.seller_id]))];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, full_name, cpf, phone")
        .in("user_id", allUserIds);

      const profilesMap = Object.fromEntries(
        (profilesData || []).map((p) => [p.user_id, p])
      );

      const enriched = proposalsData.map((p) => ({
        ...p,
        profiles: profilesMap[p.buyer_id] || null,
        seller_profile: profilesMap[p.seller_id] || null,
      }));

      setProposals(enriched);
      setLoading(false);
    };
    fetchProposals();
  }, [user]);

  const handleAccept = async (proposal: any) => {
    setAccepting(proposal.id);

    // 1. Update proposal status
    const { error: propError } = await supabase
      .from("proposals")
      .update({ status: "aceita" })
      .eq("id", proposal.id);

    if (propError) {
      toast.error("Erro ao aceitar proposta: " + propError.message);
      setAccepting(null);
      return;
    }

    // 2. Determine final amount (use counter_amount if seller sent counter and buyer is accepting)
    const finalAmount = proposal.counter_amount ?? proposal.amount;
    const platformFee = Number((finalAmount * PLATFORM_FEE_RATE).toFixed(2));
    const sellerAmount = Number((finalAmount - platformFee).toFixed(2));

    // 3. Create transaction (escrow)
    const { error: txnError } = await supabase.from("transactions").insert({
      proposal_id: proposal.id,
      listing_id: proposal.listing_id,
      buyer_id: proposal.buyer_id,
      seller_id: proposal.seller_id,
      amount: finalAmount,
      platform_fee: platformFee,
      seller_amount: sellerAmount,
      status: "pendente",
    });

    if (txnError) {
      toast.error("Erro ao criar transação: " + txnError.message);
      setAccepting(null);
      return;
    }

    // 4. Update local state
    setProposals((prev) =>
      prev.map((p) => (p.id === proposal.id ? { ...p, status: "aceita" } : p))
    );

    toast.success("Proposta aceita! Contrato gerado em Meus Contratos.");
    setAccepting(null);
  };

  const handleReject = async (id: string) => {
    await supabase.from("proposals").update({ status: "recusada" }).eq("id", id);
    setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status: "recusada" } : p)));
    toast.info("Proposta recusada.");
  };

  const rentalPeriodLabels: Record<string, string> = {
    diaria: "Diária",
    semana: "Semana",
    quinzena: "Quinzena",
    mes: "Mês",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Central de Propostas</h1>
          <p className="text-muted-foreground">Gerencie todas as suas propostas de negociação</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : proposals.length === 0 ? (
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
              const resort = p.listings?.cotas?.resorts?.name || "Resort";
              const unit = p.listings?.cotas?.unit_number || "Unidade";
              const period = p.listings?.rental_period;
              const finalAmount = p.counter_amount ?? p.amount;

              return (
                <Card key={p.id} className="shadow-premium border-border/50">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-display font-semibold text-foreground truncate">
                            {resort} — {unit}
                          </h3>
                          <Badge className={statusColors[p.status]}>
                            {statusLabels[p.status]}
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {isSeller ? "Proposta recebida de" : "Proposta enviada"}{" "}
                          {isSeller && p.profiles?.full_name ? (
                            <span className="font-medium text-foreground">{p.profiles.full_name}</span>
                          ) : null}
                        </p>

                        <div className="mt-2 space-y-0.5 text-sm">
                          <p>
                            <span className="text-muted-foreground">Valor proposto: </span>
                            <span className="font-semibold text-foreground">
                              R$ {Number(p.amount).toLocaleString("pt-BR")}
                              {period ? ` / ${rentalPeriodLabels[period] || period}` : ""}
                            </span>
                          </p>
                          {p.counter_amount && (
                            <p>
                              <span className="text-muted-foreground">Contra-proposta: </span>
                              <span className="font-semibold text-accent">
                                R$ {Number(p.counter_amount).toLocaleString("pt-BR")}
                              </span>
                            </p>
                          )}
                          {p.message && (
                            <p className="text-muted-foreground/70 italic mt-1">"{p.message}"</p>
                          )}
                        </div>

                        {/* Fee breakdown preview when pending */}
                        {p.status === "pendente" && (
                          <div className="mt-3 rounded-md bg-muted/40 border border-border/50 px-3 py-2 text-xs text-muted-foreground space-y-0.5">
                            <div className="flex justify-between">
                              <span>Valor final</span>
                              <span className="text-foreground font-medium">R$ {Number(finalAmount).toLocaleString("pt-BR")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Taxa plataforma (15%)</span>
                              <span>R$ {(finalAmount * PLATFORM_FEE_RATE).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between font-semibold text-foreground">
                              <span>Você recebe</span>
                              <span className="text-accent">R$ {(finalAmount * (1 - PLATFORM_FEE_RATE)).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        {/* Seller can accept/reject pending proposals */}
                        {isSeller && p.status === "pendente" && (
                          <>
                            <Button
                              size="sm"
                              variant="gold"
                              onClick={() => handleAccept(p)}
                              disabled={accepting === p.id}
                              className="gap-1"
                            >
                              {accepting === p.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                              Aceitar e Gerar Contrato
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(p.id)}
                              disabled={accepting === p.id}
                              className="gap-1"
                            >
                              <X className="h-4 w-4" /> Recusar
                            </Button>
                          </>
                        )}

                        {/* Show link to contract + chat toggle when accepted */}
                        {p.status === "aceita" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate("/dashboard/contratos")}
                              className="gap-1 border-accent/40 text-accent hover:bg-accent/10"
                            >
                              <FileText className="h-4 w-4" /> Ver Contrato
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setExpandedChat(expandedChat === p.id ? null : p.id)}
                              className="gap-1"
                            >
                              <MessageSquare className="h-4 w-4" />
                              Chat
                              {expandedChat === p.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Chat panel for accepted proposals */}
                    {p.status === "aceita" && expandedChat === p.id && (
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <ProposalChat
                          proposalId={p.id}
                          otherUserName={
                            isSeller
                              ? p.profiles?.full_name || "Comprador"
                              : p.seller_profile?.full_name || "Vendedor"
                          }
                        />
                      </div>
                    )}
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
