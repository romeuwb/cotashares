import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye, Loader2, CheckCircle2, Stamp } from "lucide-react";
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
  const sellerCity = sellerProfile?.address_city || "Local não informado";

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
    .clauses li { margin-bottom: 14px; font-size: 10.5pt; line-height: 1.65; color: #333; }
    .clause-highlight { background: #fff8e1; border-left: 4px solid #b8860b; padding: 10px 14px; margin-bottom: 14px; border-radius: 0 4px 4px 0; font-size: 10.5pt; line-height: 1.65; color: #333; list-style: none; }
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
        <label>Proprietário / Cedente (Locador)</label>
        <span>${sellerProfile?.full_name || "—"}</span>
      </div>
      <div class="field">
        <label>Locatário / Cessionário (Hóspede)</label>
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
        <label>Data de Entrada (Check-in)</label>
        <span>${weekStart}</span>
      </div>` : ""}
      ${weekEnd ? `
      <div class="field">
        <label>Data de Saída (Check-out)</label>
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
      <li><strong>Cláusula 1ª — Objeto:</strong> O presente contrato tem por objeto a ${type.toLowerCase()} da unidade habitacional descrita acima, situada no resort ${resort}, pelo período negociado entre as partes na plataforma CotaShare.</li>

      <li class="clause-highlight">
        <strong>Cláusula 2ª — Direito de Uso por Terceiros (Lei nº 13.777/2018 — Art. 1.358-K do Código Civil):</strong><br/>
        O LOCADOR, na qualidade de titular de fração imobiliária regida pela Lei 13.777/18, exerce neste ato seu direito de cessão de uso a terceiros. Fica o CONDÔMINO/RESORT obrigado a autorizar o check-in do LOCATÁRIO mediante a apresentação deste instrumento e do documento de identificação, sob pena de violação ao direito de propriedade e livre disposição do bem (Art. 1.358-K do Código Civil).
      </li>

      <li><strong>Cláusula 3ª — Custódia (Escrow):</strong> O valor total será retido pela plataforma CotaShare até a confirmação do check-in pelo locatário, quando então será liberado ao proprietário, deduzida a taxa de serviço contratada.</li>
      <li><strong>Cláusula 4ª — Obrigações do Proprietário:</strong> Garantir o acesso à unidade nas datas acordadas, informar eventuais restrições com antecedência mínima de 72 horas e manter a unidade nas condições descritas no anúncio da plataforma.</li>
      <li><strong>Cláusula 5ª — Obrigações do Locatário:</strong> Realizar o pagamento integral antes do período de uso, zelar pelo patrimônio durante a estadia, respeitar os regulamentos internos do resort e comunicar qualquer problema em até 24h do check-in.</li>
      <li><strong>Cláusula 6ª — Cancelamento:</strong> O cancelamento pelo locatário em até 48h antes do check-in implica devolução de 50% do valor pago. Após esse prazo, não haverá reembolso, salvo acordo mútuo entre as partes e anuência da plataforma.</li>
      <li><strong>Cláusula 7ª — Mediação e Foro:</strong> Eventuais disputas serão mediadas pela plataforma CotaShare, que atuará como intermediária neutra. Persistindo o conflito, as partes elegem o Foro da Comarca de ${sellerCity} como competente, com renúncia a qualquer outro.</li>
      <li><strong>Cláusula 8ª — Vigência:</strong> Este contrato produz efeitos a partir da data de emissão e permanece válido até o encerramento da transação registrada na plataforma, observado o prazo legal de prescrição.</li>
    </ol>
  </div>

  <div class="signatures">
    <div class="sig-block">
      <div class="sig-line">
        <strong>${sellerProfile?.full_name || "Proprietário"}</strong>
        <div class="sig-sub">CPF: ${sellerProfile?.cpf || "—"}</div>
        <div class="sig-sub">Proprietário / Locador / Cedente</div>
      </div>
    </div>
    <div class="sig-block">
      <div class="sig-line">
        <strong>${buyerProfile?.full_name || "Locatário"}</strong>
        <div class="sig-sub">CPF: ${buyerProfile?.cpf || "—"}</div>
        <div class="sig-sub">Locatário / Cessionário / Hóspede</div>
      </div>
    </div>
  </div>

  <div class="footer">
    Contrato gerado eletronicamente pela plataforma CotaShare &nbsp;|&nbsp; ${sellerCity}, ${today}
    <br/>Protocolo: #${txn.id.slice(0, 8).toUpperCase()} &nbsp;|&nbsp; Validade legal conforme Lei nº 14.063/2020 e Lei nº 13.777/2018.
  </div>
</body>
</html>`;
}

// ── Authorization Letter (Ofício) HTML builder ────────────────────────────
function buildOficioHTML(txn: any, buyerProfile: any, sellerProfile: any): string {
  const resort = txn.listings?.cotas?.resorts?.name || "—";
  const unit = txn.listings?.cotas?.unit_number || "—";
  const weekStart = txn.listings?.week_start
    ? new Date(txn.listings.week_start).toLocaleDateString("pt-BR")
    : "a confirmar";
  const weekEnd = txn.listings?.week_end
    ? new Date(txn.listings.week_end).toLocaleDateString("pt-BR")
    : "a confirmar";

  const today = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit", month: "long", year: "numeric",
  });
  const sellerCity = sellerProfile?.address_city || "Local não informado";
  const cityDate = `${sellerCity}, ${today}`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Ofício de Autorização de Hospedagem — CotaShare</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Arial', sans-serif; font-size: 12pt; color: #1a1a1a; background: #fff; padding: 70px 90px; line-height: 1.8; }
    .header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #1a1a1a; padding-bottom: 16px; }
    .logo { font-size: 22pt; font-weight: bold; }
    .logo span { color: #b8860b; }
    .header-right { text-align: right; font-size: 9pt; color: #555; }
    .doc-title { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 30px 0 8px; }
    .doc-ref { text-align: center; font-size: 10pt; color: #777; margin-bottom: 40px; }
    .to-block { margin-bottom: 28px; }
    .to-block p { margin-bottom: 2px; }
    .label { font-weight: bold; }
    .body-text { margin-bottom: 18px; text-align: justify; font-size: 11.5pt; }
    .highlight { background: #fffbf0; border: 1px solid #d4a017; border-radius: 4px; padding: 14px 18px; margin: 24px 0; }
    .highlight table { width: 100%; border-collapse: collapse; }
    .highlight table td { padding: 4px 8px; font-size: 11pt; }
    .highlight table td:first-child { color: #777; width: 45%; }
    .highlight table td:last-child { font-weight: 600; }
    .legal-note { font-size: 9.5pt; color: #555; border-top: 1px solid #ddd; padding-top: 14px; margin-top: 30px; text-align: justify; }
    .closing { margin-top: 40px; margin-bottom: 60px; }
    .signature-area { margin-top: 70px; }
    .sig-line { border-top: 1px solid #333; display: inline-block; width: 280px; padding-top: 6px; font-size: 10.5pt; }
    .footer { margin-top: 48px; text-align: center; font-size: 8.5pt; color: #aaa; border-top: 1px solid #eee; padding-top: 14px; }
    @media print { body { padding: 50px 70px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">Cota<span>Share</span></div>
      <div style="font-size:9pt;color:#777;margin-top:2px;">Plataforma de Negociação de Cotas de Resort</div>
    </div>
    <div class="header-right">
      <div>Protocolo: #${txn.id.slice(0, 8).toUpperCase()}</div>
      <div>${cityDate}</div>
    </div>
  </div>

  <div class="doc-title">Ofício de Autorização de Hospedagem</div>
  <div class="doc-ref">Ref.: Autorização de Check-in — Cessão de Uso de Cota (Lei nº 13.777/2018)</div>

  <div class="to-block">
    <p><span class="label">À:</span> Gerência / Recepção do ${resort}</p>
    <p><span class="label">Unidade:</span> ${unit}</p>
    <p>&nbsp;</p>
    <p><span class="label">Prezados Senhores,</span></p>
  </div>

  <p class="body-text">
    Por meio deste ofício, eu, <strong>${sellerProfile?.full_name || "—"}</strong>, inscrito(a) no CPF sob o nº <strong>${sellerProfile?.cpf || "não informado"}</strong>, na qualidade de <strong>titular de fração de direito real de laje / cota de resort</strong> da unidade acima identificada, venho exercer meu direito legalmente garantido de <strong>cessão temporária de uso a terceiros</strong>, nos termos da <strong>Lei nº 13.777/2018</strong> e do <strong>Art. 1.358-K do Código Civil Brasileiro</strong>.
  </p>

  <p class="body-text">
    Nesse sentido, <strong>autorizo expressamente</strong> a realização do check-in da seguinte pessoa, que utilizará a unidade no período abaixo descrito:
  </p>

  <div class="highlight">
    <table>
      <tr>
        <td>Hóspede Autorizado:</td>
        <td>${buyerProfile?.full_name || "—"}</td>
      </tr>
      <tr>
        <td>CPF do Hóspede:</td>
        <td>${buyerProfile?.cpf || "Não informado"}</td>
      </tr>
      <tr>
        <td>Telefone do Hóspede:</td>
        <td>${buyerProfile?.phone || "Não informado"}</td>
      </tr>
      <tr>
        <td>Resort:</td>
        <td>${resort}</td>
      </tr>
      <tr>
        <td>Unidade:</td>
        <td>${unit}</td>
      </tr>
      <tr>
        <td>Data de Entrada (Check-in):</td>
        <td>${weekStart}</td>
      </tr>
      <tr>
        <td>Data de Saída (Check-out):</td>
        <td>${weekEnd}</td>
      </tr>
      <tr>
        <td>Protocolo da Transação:</td>
        <td>#${txn.id.slice(0, 8).toUpperCase()}</td>
      </tr>
    </table>
  </div>

  <p class="body-text">
    Solicito, portanto, que a equipe de recepção realize o check-in do(a) hóspede acima identificado(a), mediante apresentação de documento de identidade com foto, e que lhe confira todos os direitos de uso da unidade, conforme as regras internas do condomínio.
  </p>

  <p class="legal-note">
    <strong>Fundamento Legal:</strong> O proprietário de cota de resort (fração de tempo) possui o direito de ceder temporariamente o uso de sua unidade a terceiros, independentemente de autorização prévia do condomínio, conforme expressamente garantido pelo <strong>Art. 1.358-K, § 2º, do Código Civil</strong> (introduzido pela Lei nº 13.777/2018). O impedimento injustificado ao check-in do cessionário poderá caracterizar violação ao direito de propriedade, sujeitando o condomínio às sanções legais cabíveis.
  </p>

  <div class="closing">
    <p>Atenciosamente,</p>
  </div>

  <div class="signature-area">
    <div class="sig-line">
      <strong>${sellerProfile?.full_name || "Proprietário"}</strong><br/>
      <span style="font-size:10pt;color:#555;">CPF: ${sellerProfile?.cpf || "—"}</span><br/>
      <span style="font-size:10pt;color:#555;">Proprietário / Titular da Cota</span><br/>
      <span style="font-size:10pt;color:#555;">${sellerProfile?.phone || ""}</span>
    </div>
  </div>

  <div class="footer">
    Documento gerado pela plataforma CotaShare &nbsp;|&nbsp; ${cityDate}
    <br/>Protocolo: #${txn.id.slice(0, 8).toUpperCase()} &nbsp;|&nbsp; Lei nº 13.777/2018 — Art. 1.358-K do Código Civil
  </div>
</body>
</html>`;
}

// ── Print helpers ──────────────────────────────────────────────────────────
function openPrintWindow(html: string) {
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) { alert("Permita pop-ups para gerar o documento."); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 600);
}

// ── Main Component ─────────────────────────────────────────────────────────
const ContratosPage = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [previewTxn, setPreviewTxn] = useState<any | null>(null);
  const [previewMode, setPreviewMode] = useState<"contrato" | "oficio">("contrato");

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

      const ids = Array.from(
        new Set(txns.flatMap((t: any) => [t.buyer_id, t.seller_id]))
      );
      if (ids.length > 0) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("user_id, full_name, cpf, phone, address_city")
          .in("user_id", ids);
        const map: Record<string, any> = {};
        (profileData || []).forEach((p) => { map[p.user_id] = p; });
        setProfiles(map);
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const openPreview = (txn: any, mode: "contrato" | "oficio") => {
    setPreviewMode(mode);
    setPreviewTxn(txn);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Meus Contratos</h1>
          <p className="text-muted-foreground">Contratos, ofícios de autorização e acompanhamento de transações</p>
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
              const isSeller = txn.seller_id === user?.id;
              const period = txn.listings?.rental_period;

              return (
                <Card key={txn.id} className="shadow-premium border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="font-display text-lg">{resort} — {unit}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Contrato #{txn.id.slice(0, 8).toUpperCase()} · {isSeller ? "Proprietário" : "Locatário"}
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
                        <span className="text-muted-foreground">Proprietário (Locador)</span>
                        <span className="text-foreground font-medium">{seller?.full_name || `ID: ${txn.seller_id.slice(0, 8)}…`}</span>

                        <span className="text-muted-foreground">Locatário (Hóspede)</span>
                        <span className="text-foreground font-medium">{buyer?.full_name || `ID: ${txn.buyer_id.slice(0, 8)}…`}</span>

                        {period && (
                          <>
                            <span className="text-muted-foreground">Período</span>
                            <span className="text-foreground">{rentalPeriodLabels[period] || period}</span>
                          </>
                        )}
                        {txn.listings?.week_start && (
                          <>
                            <span className="text-muted-foreground">Check-in</span>
                            <span className="text-foreground">{new Date(txn.listings.week_start).toLocaleDateString("pt-BR")}</span>
                          </>
                        )}
                        {txn.listings?.week_end && (
                          <>
                            <span className="text-muted-foreground">Check-out</span>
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

                    {/* Legal clause highlight */}
                    <div className="rounded-lg border border-accent/20 bg-accent/5 px-4 py-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-accent">Lei nº 13.777/2018 — Art. 1.358-K CC:</span>{" "}
                      O proprietário pode ceder o uso da cota a terceiros. O resort é obrigado a autorizar o check-in mediante apresentação do contrato e documento de identificação.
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
                        className="gap-1.5"
                        onClick={() => openPreview(txn, "contrato")}
                      >
                        <Eye className="h-4 w-4" /> Visualizar Contrato
                      </Button>
                      <Button
                        variant="gold"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => openPrintWindow(buildContractHTML(txn, buyer, seller))}
                      >
                        <Download className="h-4 w-4" /> Baixar Contrato PDF
                      </Button>

                      {/* Ofício — only visible to the seller (owner) */}
                      {isSeller && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10"
                            onClick={() => openPreview(txn, "oficio")}
                          >
                            <Stamp className="h-4 w-4" /> Ver Ofício
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10"
                            onClick={() => openPrintWindow(buildOficioHTML(txn, buyer, seller))}
                          >
                            <Download className="h-4 w-4" /> Gerar Ofício de Autorização
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewTxn && (
        <Dialog open onOpenChange={() => setPreviewTxn(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">
                {previewMode === "oficio"
                  ? `Ofício de Autorização — #${previewTxn.id.slice(0, 8).toUpperCase()}`
                  : `Contrato #${previewTxn.id.slice(0, 8).toUpperCase()}`}
              </DialogTitle>
            </DialogHeader>
            <div
              className="text-sm contract-preview-wrapper"
              style={{ maxWidth: "100%" }}
              dangerouslySetInnerHTML={{
                __html: (previewMode === "oficio"
                  ? buildOficioHTML(previewTxn, profiles[previewTxn.buyer_id], profiles[previewTxn.seller_id])
                  : buildContractHTML(previewTxn, profiles[previewTxn.buyer_id], profiles[previewTxn.seller_id])
                ).replace(
                  /body\s*\{[^}]*\}/,
                  (match) => match.replace(/padding:\s*[^;]+;/, "padding: 16px 8px;")
                ),
              }}
            />
            <div className="flex justify-end gap-2 pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setPreviewTxn(null)}>Fechar</Button>
              <Button
                variant="gold"
                className="gap-1.5"
                onClick={() =>
                  openPrintWindow(
                    previewMode === "oficio"
                      ? buildOficioHTML(previewTxn, profiles[previewTxn.buyer_id], profiles[previewTxn.seller_id])
                      : buildContractHTML(previewTxn, profiles[previewTxn.buyer_id], profiles[previewTxn.seller_id])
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
