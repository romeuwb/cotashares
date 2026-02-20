import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Crown, Sparkles, Tag, ArrowRight, CreditCard, Receipt, Ticket } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const NovoAnuncioPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cotas, setCotas] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    cota_id: "",
    type: "aluguel" as "aluguel" | "venda" | "ingresso",
    price: "",
    description: "",
    plan_id: "",
    boost_days: "0",
    boost_payment_method: "repasse",
    quantity: "",
    access_description: "",
  });

  const selectedPlan = plans.find((p) => p.id === form.plan_id);
  const boostDays = parseInt(form.boost_days) || 0;
  const boostFee = (selectedPlan?.daily_rate || 0) * boostDays;

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("cotas").select("*, resorts(*)").eq("owner_id", user.id).eq("is_active", true).order("cota_type"),
      supabase.from("listing_plans").select("*").eq("is_active", true).order("sort_priority", { ascending: true }),
    ]).then(([cotasRes, plansRes]) => {
      setCotas(cotasRes.data || []);
      const plansData = plansRes.data || [];
      setPlans(plansData);
      // Default to basico
      const basico = plansData.find((p: any) => p.name === "basico");
      if (basico) setForm((f) => ({ ...f, plan_id: basico.id }));
    });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.cota_id || !form.price) return;
    setSubmitting(true);

    const now = new Date();
    const boostStart = boostDays > 0 ? now.toISOString() : null;
    const boostEnd = boostDays > 0 ? new Date(now.getTime() + boostDays * 86400000).toISOString() : null;

    const { error } = await supabase.from("listings").insert([{
      seller_id: user.id,
      cota_id: form.cota_id,
      type: form.type,
      price: parseFloat(form.price),
      description: form.description || null,
      plan_id: form.plan_id || null,
      boost_days: boostDays,
      boost_start: boostStart,
      boost_end: boostEnd,
      boost_fee: boostFee,
      boost_payment_method: form.boost_payment_method,
      quantity: form.type === "ingresso" && form.quantity ? parseInt(form.quantity) : null,
      access_description: form.type === "ingresso" ? form.access_description || null : null,
    }]);

    if (error) {
      toast.error("Erro ao criar anúncio: " + error.message);
    } else {
      toast.success("Anúncio criado com sucesso! Aguardando aprovação.");
      navigate("/dashboard/cotas");
    }
    setSubmitting(false);
  };

  const planIcons: Record<string, React.ReactNode> = {
    basico: <Tag className="h-5 w-5" />,
    destaque: <Sparkles className="h-5 w-5" />,
    premium: <Crown className="h-5 w-5" />,
  };

  const planStyles: Record<string, string> = {
    basico: "border-border/50 hover:border-muted-foreground/50",
    destaque: "border-gold/30 hover:border-gold/60",
    premium: "border-accent/30 hover:border-accent/60",
  };

  const planSelectedStyles: Record<string, string> = {
    basico: "border-muted-foreground ring-1 ring-muted-foreground/30 bg-secondary/50",
    destaque: "border-gold ring-1 ring-gold/30 bg-gold/5",
    premium: "border-accent ring-1 ring-accent/30 bg-accent/5",
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Novo Anúncio</h1>
          <p className="text-muted-foreground">Publique sua cota para aluguel, venda ou ingresso</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados do anúncio */}
          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display text-lg">Dados do Anúncio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Cota</Label>
                <Select value={form.cota_id} onValueChange={(v) => setForm({ ...form, cota_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione a cota" /></SelectTrigger>
                  <SelectContent>
                    {cotas.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.resorts?.name} — Unidade {c.unit_number} ({c.tier})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {cotas.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Nenhuma cota cadastrada.{" "}
                    <button type="button" onClick={() => navigate("/dashboard/cotas")} className="text-accent underline">
                      Cadastre uma cota primeiro
                    </button>
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as "aluguel" | "venda" | "ingresso" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aluguel">Aluguel (semana)</SelectItem>
                      <SelectItem value="venda">Venda (cota)</SelectItem>
                      <SelectItem value="ingresso">
                        <span className="flex items-center gap-1.5">
                          <Ticket className="h-3.5 w-3.5" />
                          Ingresso / Acesso
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Preço (R$)</Label>
                  <Input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Ex: 3200.00"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descrição (opcional)</Label>
                <Textarea
                  placeholder="Descreva detalhes do anúncio..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Campos específicos para ingresso */}
              {form.type === "ingresso" && (
                <div className="space-y-4 p-4 rounded-lg bg-accent/5 border border-accent/20">
                  <div className="flex items-center gap-2 text-accent">
                    <Ticket className="h-4 w-4" />
                    <span className="text-sm font-semibold">Detalhes do Ingresso/Acesso</span>
                  </div>
                  <div className="space-y-2">
                    <Label>Quantidade disponível</Label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Ex: 2 convites"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                      required
                    />
                    <p className="text-[11px] text-muted-foreground">Informe quantos ingressos/acessos você tem para vender</p>
                  </div>
                  <div className="space-y-2">
                    <Label>O que o acesso inclui</Label>
                    <Textarea
                      placeholder="Ex: Acesso ao parque aquático por 1 dia, inclui todas as piscinas e toboáguas..."
                      value={form.access_description}
                      onChange={(e) => setForm({ ...form, access_description: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Plano de destaque */}
          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display text-lg">Plano de Visibilidade</CardTitle>
              <CardDescription>Escolha um plano para aumentar a exposição do seu anúncio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const isSelected = form.plan_id === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setForm({ ...form, plan_id: plan.id, boost_days: plan.name === "basico" ? "0" : form.boost_days || "7" })}
                      className={cn(
                        "relative rounded-xl border-2 p-4 text-left transition-all duration-200",
                        isSelected ? planSelectedStyles[plan.name] : planStyles[plan.name]
                      )}
                    >
                      <div className={cn(
                        "mb-2",
                        plan.name === "premium" ? "text-accent" : plan.name === "destaque" ? "text-gold" : "text-muted-foreground"
                      )}>
                        {planIcons[plan.name]}
                      </div>
                      <h4 className="font-semibold text-foreground text-sm">{plan.display_name}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{plan.description}</p>
                      {plan.daily_rate > 0 && (
                        <p className={cn(
                          "text-sm font-bold mt-2",
                          plan.name === "premium" ? "text-accent" : "text-gold"
                        )}>
                          R$ {Number(plan.daily_rate).toFixed(2)}/dia
                        </p>
                      )}
                      {plan.daily_rate === 0 && (
                        <p className="text-sm font-bold mt-2 text-muted-foreground">Gratuito</p>
                      )}
                      {isSelected && (
                        <div className={cn(
                          "absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold",
                          plan.name === "premium" ? "bg-accent text-accent-foreground"
                            : plan.name === "destaque" ? "bg-gold text-primary"
                            : "bg-muted-foreground text-primary-foreground"
                        )}>
                          ✓
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Boost days & payment */}
              {selectedPlan && selectedPlan.name !== "basico" && (
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Dias de boost</Label>
                      <Input
                        type="number"
                        min="1"
                        max="90"
                        value={form.boost_days}
                        onChange={(e) => setForm({ ...form, boost_days: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Forma de cobrança</Label>
                      <Select value={form.boost_payment_method} onValueChange={(v) => setForm({ ...form, boost_payment_method: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="repasse">
                            <span className="flex items-center gap-1.5"><Receipt className="h-3.5 w-3.5" /> Descontar no repasse</span>
                          </SelectItem>
                          <SelectItem value="antecipado">
                            <span className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" /> Pagamento antecipado</span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Cost summary */}
                  <div className="rounded-lg bg-secondary/50 border border-border/30 p-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Plano {selectedPlan.display_name}</span>
                      <span className="text-foreground">R$ {Number(selectedPlan.daily_rate).toFixed(2)}/dia</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Duração</span>
                      <span className="text-foreground">{boostDays} dias</span>
                    </div>
                    <div className="flex justify-between font-bold text-base mt-3 pt-3 border-t border-border/50">
                      <span className="text-foreground">Total do boost</span>
                      <span className={selectedPlan.name === "premium" ? "text-accent" : "text-gold"}>
                        R$ {boostFee.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-2">
                      {form.boost_payment_method === "repasse"
                        ? "Valor será descontado automaticamente do repasse da transação."
                        : "Valor será cobrado antes da ativação do destaque."}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit */}
          <Button type="submit" variant="gold" size="lg" className="w-full gap-2" disabled={submitting || !form.cota_id || !form.price}>
            {submitting ? "Criando..." : "Publicar Anúncio"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default NovoAnuncioPage;
