import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye, Loader2, CheckCircle2 } from "lucide-react";
import TransactionTracker, { getAluguelSteps } from "@/components/TransactionTracker";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const statusLabels: Record<string, string> = {
  pendente: "Aguardando Pagamento",
  pago_retido: "Pago (Escrow)",
  em_uso: "Em Uso",
  finalizado: "Finalizado",
  cancelado: "Cancelado",
};

const statusColors: Record<string, string> = {
  pendente: "bg-gold/15 text-gold border-gold/30",
  pago_retido: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  em_uso: "bg-accent/15 text-accent border-accent/30",
  finalizado: "bg-green-500/15 text-green-600 border-green-500/30",
  cancelado: "bg-destructive/15 text-destructive border-destructive/30",
};

const rentalPeriodLabels: Record<string, string> = {
  diaria: "Diária",
  semana: "Semana",
  quinzena: "Quinzena",
  mes: "Mês",
};

// ── Contract HTML builder ──────────────────────────────────────────────────
function buildContractHTML(txn: any, buyerProfile: any, sellerProfile: any): string {
  const resort = txn.listings?.cotas?.resorts?.name || "—";
  const unit = txn.listings?.cotas?.unit_number || "—";
  const type = txn.listings?.type === "venda" ? "Cessão de Cota" : "Locação de Cota";
  const period = txn.listings?.rental_period;
  const periodLabel = period ? rentalPeriodLabels[period] || period : "—";
  const weekStart = txn.listings?.week_start
    ? new Date(txn.listings.week_start).toLocaleDateString("pt-BR")
    : null;
  const weekEnd = txn.listings?.week_end
    ? new Date(txn.listings.week_end).toLocaleDateString("pt-BR")
    : null;

  const today = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit", month: "long", year: "numeric",
  });

  const fmt = (v: number) =>
    Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Contrato de ${type} — CotaShare</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Georgia', serif; font-size: 12pt; color: #1a1a1a; background: #fff; padding: 60px 80px; line-height: 1.7; }
    .header { text-align: center; margin-bottom: 36px; border-bottom: 3px solid #b8860b; padding-bottom: 20px; }
    .logo { font-size: 26pt; font-weight: bold; letter-spacing: -0.5px; }
    .logo span { color: #b8860b; }
    .header p { color: #555; font-size: 10pt; margin-top: 4px; }
    h1 { font-size: 16pt; text-align: center; margin: 24px 0 8px; text-transform: uppercase; letter-spacing: 1px; color: #1a1a1a; }
    .protocol { text-align: center; font-size: 10pt; color: #777; margin-bottom: 32px; }
    .section { margin-bottom: 28px; }
    .section-title { font-size: 11pt; font-weight: bold; color: #b8860b; border-bottom: 1px solid #e8d5a0; padding-bottom: 4px; margin-bottom: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
    .field { display: flex; flex-direction: column; margin-bottom: 8px; }
    .field label { font-size: 9pt; color: #888; text-transform: uppercase; letter-spacing: 0.3px; }
    .field span { font-size: 11pt; color: #1a1a1a; font-weight: 500; border-bottom: 1px solid #e0e0e0; padding-bottom: 2px; }
    .highlight-box { background: #fffbf0; border: 1px solid #e8d5a0; border-radius: 6px; padding: 16px 20px; margin-top: 10px; }
    .amount-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 11pt; }
    .amount-row.total { border-top: 2px solid #b8860b; margin-top: 8px; padding-top: 10px; font-weight: bold; font-size: 13pt; color: #b8860b; }
    .clauses ol { padding-left: 22px; }
    .clauses li { margin-bottom: 12px; font-size: 10.5pt; line-height: 1.6; color: #333; }
    .signatures { margin-top: 60px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
    .sig-block { text-align: center; }
    .sig-line { border-top: 1px solid #555; margin-top: 50px; padding-top: 8px; font-size: 10pt; }
    .sig-sub { font-size: 9pt; color: #777; }
    .footer { margin-top: 48px; text-align: center; font-size: 9pt; color: #aaa; border-top: 1px solid #eee; padding-top: 16px; }
    @media print { body { padding: 40px 60px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Cota<span>Share</span></div>
    <p>Plataforma de Negociação de Cotas de Resort</p>
  </div>

  <h1>Contrato de ${type}</h1>
  <p class="protocol">Protocolo: #${txn.id.slice(0, 8).toUpperCase()} &nbsp;|&nbsp; Emitido em ${today}</p>

  <div class="section">
    <div class="section-title">Partes Envolvidas</div>
    <div class="grid">
      <div class="field">
        <label>Proprietário / Cedente (Vendedor)</label>
        <span>${sellerProfile?.full_name || "—"}</span>
      </div>
      <div class="field">
        <label>Locatário / Cessionário (Comprador)</label>
        <span>${buyerProfile?.full_name || "—"}</span>
      </div>
      <div class="field">
        <label>CPF do Proprietário</label>
        <span>${sellerProfile?.cpf || "Não informado"}</span>
      </div>
      <div class="field">
        <label>CPF do Locatário</label>
        <span>${buyerProfile?.cpf || "Não informado"}</span>
      </div>
      <div class="field">
        <label>Telefone do Proprietário</label>
        <span>${sellerProfile?.phone || "Não informado"}</span>
      </div>
      <div class="field">
        <label>Telefone do Locatário</label>
        <span>${buyerProfile?.phone || "Não informado"}</span>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Objeto do Contrato</div>
    <div class="grid">
      <div class="field">
        <label>Resort</label>
        <span>${resort}</span>
      </div>
      <div class="field">
        <label>Unidade</label>
        <span>${unit}</span>
      </div>
      <div class="field">
        <label>Tipo</label>
        <span>${type}</span>
      </div>
      <div class="field">
        <label>Período de Locação</label>
        <span>${periodLabel}</span>
      </div>
      ${weekStart ? `
      <div class="field">
        <label>Data de Entrada</label>
        <span>${weekStart}</span>
      </div>` : ""}
      ${weekEnd ? `
      <div class="field">
        <label>Data de Saída</label>
        <span>${weekEnd}</span>
      </div>` : ""}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Valores</div>
    <div class="highlight-box">
      <div class="amount-row">
        <span>Valor Bruto da Negociação</span>
        <span>${fmt(txn.amount)}</span>
      </div>
      <div class="amount-row">
        <span>Taxa da Plataforma CotaShare (15%)</span>
        <span>${fmt(txn.platform_fee)}</span>
      </div>
      <div class="amount-row">
        <span>Valor Líquido ao Proprietário</span>
        <span>${fmt(txn.seller_amount)}</span>
      </div>
      <div class="amount-row total">
        <span>Total a Pagar pelo Locatário</span>
        <span>${fmt(txn.amount)}</span>
      </div>
    </div>
  </div>

  <div class="section clauses">
    <div class="section-title">Cláusulas e Condições</div>
    <ol>
      <li><strong>Objeto:</strong> O presente contrato tem por objeto a ${type.toLowerCase()} da unidade habitacional descrita acima, situada no resort ${resort}, pelo período negociado entre as partes.</li>
      <li><strong>Custódia (Escrow):</strong> O valor total será retido pela plataforma CotaShare até a confirmação do check-in pelo locatário, quando então será liberado ao proprietário, deduzida a taxa de serviço.</li>
      <li><strong>Obrigações do Proprietário:</strong> Garantir o acesso à unidade nas datas acordadas, informar eventuais restrições com antecedência mínima de 72 horas e manter a unidade nas condições descritas no anúncio.</li>
      <li><strong>Obrigações do Locatário:</strong> Realizar o pagamento integral antes do período de uso, zelar pelo patrimônio durante a estadia, respeitar os regulamentos internos do resort e comunicar qualquer problema em até 24h do check-in.</li>
      <li><strong>Cancelamento:</strong> O cancelamento pelo locatário em até 48h antes do check-in implica devolução de 50% do valor pago. Após esse prazo, não haverá reembolso, salvo acordo entre as partes.</li>
      <li><strong>Mediação:</strong> Eventuais disputas serão mediadas pela plataforma CotaShare, que atuará como intermediária neutra. Persistindo o conflito, as partes elegem o Foro da Comarca de São Paulo como competente.</li>
      <li><strong>Vigência:</strong> Este contrato produz efeitos a partir da data de emissão e permanece válido até o encerramento da transação registrada na plataforma.</li>
    </ol>
  </div>

  <div class="signatures">
    <div class="sig-block">
      <div class="sig-line">
        <strong>${sellerProfile?.full_name || "Proprietário"}</strong>
        <div class="sig-sub">CPF: ${sellerProfile?.cpf || "—"}</div>
        <div class="sig-sub">Proprietário / Cedente</div>
      </div>
    </div>
    <div class="sig-block">
      <div class="sig-line">
        <strong>${buyerProfile?.full_name || "Locatário"}</strong>
        <div class="sig-sub">CPF: ${buyerProfile?.cpf || "—"}</div>
        <div class="sig-sub">Locatário / Cessionário</div>
      </div>
    </div>
  </div>

  <div class="footer">
    Contrato gerado eletronicamente pela plataforma CotaShare &nbsp;|&nbsp; ${today}
    <br/>Protocolo: #${txn.id.slice(0, 8).toUpperCase()} &nbsp;|&nbsp; Este documento tem validade legal conforme Lei nº 14.063/2020.
  </div>
</body>
</html>`;
}

// ── Download as PDF via print dialog ──────────────────────────────────────
function downloadContractPDF(txn: any, buyerProfile: any, sellerProfile: any) {
  const html = buildContractHTML(txn, buyerProfile, sellerProfile);
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("Permita pop-ups para baixar o contrato.");
    return;
  }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 600);
}

// ── Main Component ─────────────────────────────────────────────────────────
const ContratosPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [previewTxn, setPreviewTxn] = useState<any | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("transactions")
        .select("*, listings(*, cotas(*, resorts(*)))")
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      const txns = data || [];
      setTransactions(txns);

      // Fetch profiles for all unique user ids
      const ids = Array.from(
        new Set(txns.flatMap((t: any) => [t.buyer_id, t.seller_id]))
      );
      if (ids.length > 0) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("user_id, full_name, cpf, phone")
          .in("user_id", ids);
        const map: Record<string, any> = {};
        (profileData || []).forEach((p) => { map[p.user_id] = p; });
        setProfiles(map);
      }
      setLoading(false);
    };
    load();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Meus Contratos</h1>
          <p className="text-muted-foreground">Contratos gerados, vouchers e acompanhamento de transações</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : transactions.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum contrato gerado ainda.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Contratos são gerados automaticamente quando uma proposta é aceita.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {transactions.map((txn) => {
              const resort = txn.listings?.cotas?.resorts?.name || "Resort";
              const unit = txn.listings?.cotas?.unit_number || "Unidade";
              const steps = getAluguelSteps(txn.status);
              const buyer = profiles[txn.buyer_id];
              const seller = profiles[txn.seller_id];
              const isBuyer = txn.buyer_id === user?.id;
              const period = txn.listings?.rental_period;

              return (
                <Card key={txn.id} className="shadow-premium border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="font-display text-lg">{resort} — {unit}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Contrato #{txn.id.slice(0, 8).toUpperCase()} · {isBuyer ? "Locatário" : "Proprietário"}
                        </p>
                      </div>
                      <Badge className={statusColors[txn.status] || "border-border text-foreground"}>
                        {statusLabels[txn.status] || txn.status}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Contract summary */}
                    <div className="rounded-lg border border-border p-4 bg-muted/30 text-sm space-y-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                        <span className="font-semibold text-foreground">
                          Contrato de {txn.listings?.type === "venda" ? "Cessão" : "Locação"} de Cota
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                        <span className="text-muted-foreground">Proprietário</span>
                        <span className="text-foreground font-medium">{seller?.full_name || `ID: ${txn.seller_id.slice(0, 8)}…`}</span>

                        <span className="text-muted-foreground">Locatário</span>
                        <span className="text-foreground font-medium">{buyer?.full_name || `ID: ${txn.buyer_id.slice(0, 8)}…`}</span>

                        {period && (
                          <>
                            <span className="text-muted-foreground">Período</span>
                            <span className="text-foreground">{rentalPeriodLabels[period] || period}</span>
                          </>
                        )}
                        {txn.listings?.week_start && (
                          <>
                            <span className="text-muted-foreground">Entrada</span>
                            <span className="text-foreground">{new Date(txn.listings.week_start).toLocaleDateString("pt-BR")}</span>
                          </>
                        )}
                        {txn.listings?.week_end && (
                          <>
                            <span className="text-muted-foreground">Saída</span>
                            <span className="text-foreground">{new Date(txn.listings.week_end).toLocaleDateString("pt-BR")}</span>
                          </>
                        )}

                        <span className="text-muted-foreground">Valor Total</span>
                        <span className="text-foreground font-semibold">R$ {Number(txn.amount).toLocaleString("pt-BR")}</span>

                        <span className="text-muted-foreground">Taxa Plataforma</span>
                        <span className="text-foreground">R$ {Number(txn.platform_fee).toLocaleString("pt-BR")}</span>

                        <span className="text-muted-foreground">Valor Líquido Proprietário</span>
                        <span className="text-foreground">R$ {Number(txn.seller_amount).toLocaleString("pt-BR")}</span>

                        <span className="text-muted-foreground">Emissão</span>
                        <span className="text-foreground">{new Date(txn.created_at).toLocaleDateString("pt-BR")}</span>
                      </div>
                    </div>

                    <Separator />

                    {/* Status Tracker */}
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-3">Acompanhamento</p>
                      <TransactionTracker steps={steps} />
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => setPreviewTxn(txn)}
                      >
                        <Eye className="h-4 w-4" /> Visualizar Contrato
                      </Button>
                      <Button
                        variant="gold"
                        size="sm"
                        className="gap-1"
                        onClick={() => downloadContractPDF(txn, buyer, seller)}
                      >
                        <Download className="h-4 w-4" /> Baixar PDF
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Contract Preview Modal */}
      {previewTxn && (
        <Dialog open onOpenChange={() => setPreviewTxn(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">
                Contrato #{previewTxn.id.slice(0, 8).toUpperCase()}
              </DialogTitle>
            </DialogHeader>
            <div
              className="text-sm"
              dangerouslySetInnerHTML={{
                __html: buildContractHTML(
                  previewTxn,
                  profiles[previewTxn.buyer_id],
                  profiles[previewTxn.seller_id]
                ),
              }}
            />
            <div className="flex justify-end gap-2 pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setPreviewTxn(null)}>Fechar</Button>
              <Button
                variant="gold"
                className="gap-1"
                onClick={() =>
                  downloadContractPDF(
                    previewTxn,
                    profiles[previewTxn.buyer_id],
                    profiles[previewTxn.seller_id]
                  )
                }
              >
                <Download className="h-4 w-4" /> Baixar PDF
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
};

export default ContratosPage;
