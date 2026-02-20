import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, ChevronRight, User, FileText, CreditCard, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const steps = [
  { id: 1, label: "Dados Pessoais", icon: User },
  { id: 2, label: "Resumo", icon: FileText },
  { id: 3, label: "Pagamento", icon: CreditCard },
  { id: 4, label: "Confirmação", icon: ShieldCheck },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "", cpf: "", phone: "", email: "",
    agreeTerms: false, agreeContract: false,
  });

  const next = () => {
    if (currentStep === 1) {
      if (!formData.fullName || !formData.cpf || !formData.phone || !formData.email) {
        toast.error("Preencha todos os campos obrigatórios");
        return;
      }
    }
    if (currentStep === 2 && (!formData.agreeTerms || !formData.agreeContract)) {
      toast.error("Aceite os termos para continuar");
      return;
    }
    setCurrentStep((s) => Math.min(s + 1, 4));
  };
  const back = () => setCurrentStep((s) => Math.max(s - 1, 1));

  // Mock listing data
  const listing = {
    resort: "Beach Park Living",
    unit: "Suite Premium 204",
    tier: "diamante",
    type: "aluguel",
    period: "15 Mar – 22 Mar 2026",
    price: 3200,
    platformFee: 480,
    total: 3680,
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Checkout</h1>
          <p className="text-muted-foreground">Finalize sua reserva com segurança</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                    currentStep > step.id
                      ? "bg-accent text-accent-foreground"
                      : currentStep === step.id
                      ? "bg-primary text-primary-foreground ring-2 ring-accent ring-offset-2 ring-offset-background"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <span className={cn(
                  "text-xs mt-1.5 font-medium hidden sm:block",
                  currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={cn("h-0.5 flex-1 mx-2", currentStep > step.id ? "bg-accent" : "bg-muted")} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card className="shadow-premium border-border/50">
          <CardContent className="p-6">
            {currentStep === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-display font-semibold text-foreground">Dados Pessoais</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nome Completo *</Label>
                    <Input value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="João da Silva" />
                  </div>
                  <div className="space-y-2">
                    <Label>CPF *</Label>
                    <Input value={formData.cpf} onChange={(e) => setFormData({ ...formData, cpf: e.target.value })} placeholder="000.000.000-00" />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone *</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="(11) 99999-9999" />
                  </div>
                  <div className="space-y-2">
                    <Label>E-mail *</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="joao@email.com" />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-5">
                <h2 className="text-lg font-display font-semibold text-foreground">Resumo da Reserva</h2>
                <div className="rounded-lg bg-muted/50 p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-foreground">{listing.resort}</p>
                      <p className="text-sm text-muted-foreground">{listing.unit}</p>
                    </div>
                    <Badge variant="outline" className="border-accent/40 text-accent capitalize">{listing.tier}</Badge>
                  </div>
                  <Separator />
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Tipo</span><span className="text-foreground capitalize">{listing.type}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Período</span><span className="text-foreground">{listing.period}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Valor da cota</span><span className="text-foreground">R$ {listing.price.toLocaleString("pt-BR")}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Taxa da plataforma (15%)</span><span className="text-foreground">R$ {listing.platformFee.toLocaleString("pt-BR")}</span></div>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-foreground">
                    <span>Total</span>
                    <span className="text-accent">R$ {listing.total.toLocaleString("pt-BR")}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={formData.agreeTerms}
                      onCheckedChange={(v) => setFormData({ ...formData, agreeTerms: v as boolean })}
                    />
                    <Label htmlFor="terms" className="text-sm leading-snug">
                      Li e aceito os <span className="text-accent underline cursor-pointer">Termos de Uso</span> e a <span className="text-accent underline cursor-pointer">Política de Privacidade</span>
                    </Label>
                  </div>
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="contract"
                      checked={formData.agreeContract}
                      onCheckedChange={(v) => setFormData({ ...formData, agreeContract: v as boolean })}
                    />
                    <Label htmlFor="contract" className="text-sm leading-snug">
                      Aceito os termos do <span className="text-accent underline cursor-pointer">Contrato de Locação/Cessão</span>
                    </Label>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-display font-semibold text-foreground">Forma de Pagamento</h2>
                <p className="text-sm text-muted-foreground">A integração com gateway de pagamento será configurada pelo administrador. Por enquanto, selecione o método desejado.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: "Pix", desc: "Pagamento instantâneo", icon: "⚡" },
                    { label: "Cartão de Crédito", desc: "Até 12x sem juros", icon: "💳" },
                    { label: "Boleto Bancário", desc: "Vencimento em 3 dias úteis", icon: "📄" },
                    { label: "Transferência", desc: "TED ou DOC", icon: "🏦" },
                  ].map((method) => (
                    <button
                      key={method.label}
                      className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-accent/50 hover:bg-accent/5 text-left transition-colors"
                    >
                      <span className="text-2xl">{method.icon}</span>
                      <div>
                        <p className="font-medium text-foreground text-sm">{method.label}</p>
                        <p className="text-xs text-muted-foreground">{method.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-sm text-accent flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Pagamento processado com segurança via escrow. Valor retido até confirmação de check-in.
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="text-center space-y-4 py-6">
                <div className="w-16 h-16 rounded-full bg-accent/15 mx-auto flex items-center justify-center">
                  <Check className="h-8 w-8 text-accent" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">Reserva Confirmada!</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Sua solicitação foi registrada com sucesso. Quando o gateway de pagamento estiver ativo, o pagamento será processado automaticamente.
                </p>
                <div className="rounded-lg bg-muted/50 p-4 text-sm text-left max-w-sm mx-auto space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Protocolo</span><span className="font-mono text-foreground">#CTQ-2026-0001</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge className="bg-accent/15 text-accent border-accent/30">Aguardando Pagamento</Badge></div>
                </div>
                <Button variant="gold" onClick={() => navigate("/dashboard/contratos")} className="mt-4">
                  Ver Meus Contratos
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        {currentStep < 4 && (
          <div className="flex justify-between">
            <Button variant="outline" onClick={back} disabled={currentStep === 1}>Voltar</Button>
            <Button variant="gold" onClick={next}>
              {currentStep === 3 ? "Confirmar Reserva" : "Próximo"} <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CheckoutPage;
