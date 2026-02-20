import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, ShieldCheck, Settings2, Percent, Eye, EyeOff, Tag, Pencil, Star, Crown, Gem, Sliders } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type ListingPlan = {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  daily_rate: number;
  badge_color: string | null;
  is_active: boolean;
  sort_priority: number;
  billing_type: string;
};

const billingLabels: Record<string, string> = {
  daily: "Por dia (R$/dia)",
  percentage: "Percentual (% da venda)",
  fixed: "Taxa fixa única (R$)",
};

const planIcons: Record<string, React.ReactNode> = {
  basico: <Tag className="h-5 w-5 text-muted-foreground" />,
  destaque: <Star className="h-5 w-5 text-gold" />,
  premium: <Crown className="h-5 w-5 text-accent" />,
};

const AdminConfigPage = () => {
  const [activeTab, setActiveTab] = useState("gateway");

  // Gateway state
  const [gateway, setGateway] = useState("mercado_pago");
  const [sandbox, setSandbox] = useState(true);
  const [showKeys, setShowKeys] = useState(false);
  const [config, setConfig] = useState({
    publicKey: "",
    accessToken: "",
    platformFee: "15",
    pixEnabled: true,
    creditEnabled: true,
    boletoEnabled: true,
    transferEnabled: false,
    maxInstallments: "12",
    escrowDays: "7",
  });

  // Plans state
  const [plans, setPlans] = useState<ListingPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [editPlan, setEditPlan] = useState<ListingPlan | null>(null);
  const [editForm, setEditForm] = useState({
    display_name: "",
    description: "",
    daily_rate: "",
    billing_type: "daily",
    is_active: true,
  });

  const fetchPlans = async () => {
    const { data } = await supabase.from("listing_plans").select("*").order("sort_priority");
    if (data) setPlans(data as unknown as ListingPlan[]);
    setLoadingPlans(false);
  };

  useEffect(() => { fetchPlans(); }, []);

  const openEditPlan = (plan: ListingPlan) => {
    setEditPlan(plan);
    setEditForm({
      display_name: plan.display_name,
      description: plan.description || "",
      daily_rate: String(plan.daily_rate),
      billing_type: plan.billing_type || "daily",
      is_active: plan.is_active,
    });
  };

  const handleSavePlan = async () => {
    if (!editPlan) return;
    const { error } = await supabase.from("listing_plans").update({
      display_name: editForm.display_name,
      description: editForm.description || null,
      daily_rate: parseFloat(editForm.daily_rate) || 0,
      billing_type: editForm.billing_type,
      is_active: editForm.is_active,
    }).eq("id", editPlan.id);
    if (error) toast.error("Erro ao salvar plano: " + error.message);
    else { toast.success("Plano atualizado!"); setEditPlan(null); fetchPlans(); }
  };

  const handleSave = () => toast.success("Configurações salvas com sucesso! (Simulação)");

  const formatRate = (plan: ListingPlan) => {
    if (plan.daily_rate === 0) return "Gratuito";
    const type = plan.billing_type || "daily";
    if (type === "daily") return `R$ ${plan.daily_rate.toFixed(2)}/dia`;
    if (type === "percentage") return `${plan.daily_rate}%`;
    if (type === "fixed") return `R$ ${plan.daily_rate.toFixed(2)}`;
    return `R$ ${plan.daily_rate.toFixed(2)}`;
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground">Gerencie gateway, planos e configurações gerais da plataforma</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="gateway" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Gateway
            </TabsTrigger>
            <TabsTrigger value="planos" className="flex items-center gap-2">
              <Gem className="h-4 w-4" /> Planos
            </TabsTrigger>
            <TabsTrigger value="geral" className="flex items-center gap-2">
              <Sliders className="h-4 w-4" /> Geral
            </TabsTrigger>
          </TabsList>

          {/* ── TAB: GATEWAY ── */}
          <TabsContent value="gateway" className="space-y-6 mt-6">
            <Card className="shadow-premium border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-accent" />
                  Gateway de Pagamento
                </CardTitle>
                <CardDescription>Selecione e configure o provedor de pagamento</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Provedor</Label>
                  <Select value={gateway} onValueChange={setGateway}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mercado_pago">Mercado Pago</SelectItem>
                      <SelectItem value="pagarme">Pagar.me</SelectItem>
                      <SelectItem value="stripe">Stripe</SelectItem>
                      <SelectItem value="asaas">Asaas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">Modo Sandbox</p>
                    <p className="text-xs text-muted-foreground">Usar ambiente de testes</p>
                  </div>
                  <Switch checked={sandbox} onCheckedChange={setSandbox} />
                </div>
                <Badge className={sandbox ? "bg-accent/15 text-accent border-accent/30" : "bg-green-500/15 text-green-600 border-green-500/30"}>
                  {sandbox ? "Ambiente de Teste" : "Produção"}
                </Badge>
                <Separator />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold">Chaves de API</Label>
                    <button onClick={() => setShowKeys(!showKeys)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                      {showKeys ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      {showKeys ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Public Key</Label>
                      <Input type={showKeys ? "text" : "password"} value={config.publicKey} onChange={(e) => setConfig({ ...config, publicKey: e.target.value })} placeholder="APP_USR-xxxxxxxx" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Access Token</Label>
                      <Input type={showKeys ? "text" : "password"} value={config.accessToken} onChange={(e) => setConfig({ ...config, accessToken: e.target.value })} placeholder="APP_USR-xxxxxxxx" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Taxas e Métodos */}
            <Card className="shadow-premium border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Settings2 className="h-5 w-5 text-accent" /> Taxas e Métodos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1"><Percent className="h-3 w-3" /> Taxa da Plataforma (%)</Label>
                    <Input type="number" min="0" max="100" value={config.platformFee} onChange={(e) => setConfig({ ...config, platformFee: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Parcelas Máximas</Label>
                    <Input type="number" value={config.maxInstallments} onChange={(e) => setConfig({ ...config, maxInstallments: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Dias de Escrow</Label>
                    <Input type="number" value={config.escrowDays} onChange={(e) => setConfig({ ...config, escrowDays: e.target.value })} />
                  </div>
                </div>

                <div className="rounded-xl bg-muted/50 p-4 space-y-3">
                  <p className="text-sm font-semibold text-foreground">Simulação de Split (R$ 1.000)</p>
                  <div className="flex rounded-lg overflow-hidden h-8 text-xs font-semibold">
                    <div className="bg-accent flex items-center justify-center text-accent-foreground transition-all duration-300" style={{ width: `${Math.min(Number(config.platformFee) || 0, 100)}%` }}>
                      {Number(config.platformFee) >= 8 && `${config.platformFee}% Plataforma`}
                    </div>
                    <div className="bg-primary flex items-center justify-center text-primary-foreground transition-all duration-300" style={{ width: `${100 - Math.min(Number(config.platformFee) || 0, 100)}%` }}>
                      {(100 - Number(config.platformFee)) >= 15 && `${100 - Number(config.platformFee)}% Vendedor`}
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Plataforma: R$ {((Number(config.platformFee) / 100) * 1000).toFixed(0)}</span>
                    <span>Vendedor: R$ {(((100 - Number(config.platformFee)) / 100) * 1000).toFixed(0)}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Métodos Habilitados</Label>
                  {[
                    { key: "pixEnabled", label: "Pix", desc: "Pagamento instantâneo" },
                    { key: "creditEnabled", label: "Cartão de Crédito", desc: "Parcelamento" },
                    { key: "boletoEnabled", label: "Boleto Bancário", desc: "Vencimento em 3 dias" },
                    { key: "transferEnabled", label: "Transferência", desc: "Manual" },
                  ].map((method) => (
                    <div key={method.key} className="flex items-center justify-between p-3 rounded-lg border border-border">
                      <div>
                        <p className="text-sm font-medium text-foreground">{method.label}</p>
                        <p className="text-xs text-muted-foreground">{method.desc}</p>
                      </div>
                      <Switch checked={config[method.key as keyof typeof config] as boolean} onCheckedChange={(v) => setConfig({ ...config, [method.key]: v })} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Segurança */}
            <Card className="shadow-premium border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-accent" /> Segurança
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-sm text-foreground space-y-1">
                  <p className="font-medium">Escrow ativo</p>
                  <p className="text-muted-foreground text-xs">
                    Pagamentos retidos por {config.escrowDays} dias. Vendedor recebe valor líquido (− {config.platformFee}%) após liberação.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button variant="gold" onClick={handleSave} className="px-8">Salvar Gateway</Button>
            </div>
          </TabsContent>

          {/* ── TAB: PLANOS ── */}
          <TabsContent value="planos" className="space-y-6 mt-6">
            <Card className="shadow-premium border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Gem className="h-5 w-5 text-accent" /> Planos de Visibilidade
                </CardTitle>
                <CardDescription>Edite os planos de destaque para vendedores</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingPlans ? (
                  <p className="text-sm text-muted-foreground">Carregando planos...</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {plans.map((plan) => (
                      <div key={plan.id} className={cn(
                        "relative rounded-xl border p-4 space-y-3 transition-all",
                        !plan.is_active && "opacity-50",
                        plan.name === "premium" ? "border-accent/40 bg-accent/5"
                          : plan.name === "destaque" ? "border-gold/30 bg-gold/5"
                          : "border-border bg-card"
                      )}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {planIcons[plan.name] || <Tag className="h-5 w-5" />}
                            <h3 className="font-semibold text-foreground">{plan.display_name}</h3>
                          </div>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditPlan(plan)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{plan.description}</p>
                        <div className="pt-1">
                          <span className={cn("text-sm font-bold", plan.daily_rate === 0 ? "text-green-600" : "text-accent")}>
                            {formatRate(plan)}
                          </span>
                          {plan.billing_type && plan.daily_rate > 0 && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">{billingLabels[plan.billing_type] || plan.billing_type}</p>
                          )}
                        </div>
                        {!plan.is_active && <Badge variant="secondary" className="text-[10px]">Inativo</Badge>}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── TAB: GERAL ── */}
          <TabsContent value="geral" className="space-y-6 mt-6">
            <Card className="shadow-premium border-border/50">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-accent" /> Configurações Gerais
                </CardTitle>
                <CardDescription>Parâmetros gerais da plataforma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">Manutenção</p>
                    <p className="text-xs text-muted-foreground">Ativar modo de manutenção da plataforma</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">Novos cadastros</p>
                    <p className="text-xs text-muted-foreground">Permitir novos registros de usuários</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">Notificações por e-mail</p>
                    <p className="text-xs text-muted-foreground">Enviar e-mails automáticos de status</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Plan Dialog */}
        <Dialog open={!!editPlan} onOpenChange={(open) => !open && setEditPlan(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display">Editar Plano — {editPlan?.display_name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>Nome de Exibição</Label>
                <Input value={editForm.display_name} onChange={(e) => setEditForm({ ...editForm, display_name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Descrição</Label>
                <Textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label>Tipo de Cobrança</Label>
                <Select value={editForm.billing_type} onValueChange={(v) => setEditForm({ ...editForm, billing_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Por dia (R$/dia)</SelectItem>
                    <SelectItem value="percentage">Percentual da venda (%)</SelectItem>
                    <SelectItem value="fixed">Taxa fixa única (R$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>
                  {editForm.billing_type === "daily" ? "Valor por dia (R$)" : editForm.billing_type === "percentage" ? "Percentual (%)" : "Valor fixo (R$)"}
                </Label>
                <Input type="number" min="0" step="0.01" value={editForm.daily_rate} onChange={(e) => setEditForm({ ...editForm, daily_rate: e.target.value })} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <p className="text-sm font-medium text-foreground">Plano ativo</p>
                  <p className="text-xs text-muted-foreground">Desative para ocultar dos vendedores</p>
                </div>
                <Switch checked={editForm.is_active} onCheckedChange={(v) => setEditForm({ ...editForm, is_active: v })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditPlan(null)}>Cancelar</Button>
                <Button variant="gold" onClick={handleSavePlan}>Salvar Plano</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default AdminConfigPage;
