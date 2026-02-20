import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, ShieldCheck, Settings2, Percent, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const AdminGatewayPage = () => {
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

  const handleSave = () => {
    toast.success("Configurações salvas com sucesso! (Simulação)");
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Configuração de Pagamento</h1>
          <p className="text-muted-foreground">Gerencie o gateway de pagamento e taxas da plataforma</p>
        </div>

        {/* Gateway Selection */}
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
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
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
                <p className="text-xs text-muted-foreground">Usar ambiente de testes (sem cobranças reais)</p>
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
                  <Input
                    type={showKeys ? "text" : "password"}
                    value={config.publicKey}
                    onChange={(e) => setConfig({ ...config, publicKey: e.target.value })}
                    placeholder="APP_USR-xxxxxxxx-xxxx-xxxx"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Access Token</Label>
                  <Input
                    type={showKeys ? "text" : "password"}
                    value={config.accessToken}
                    onChange={(e) => setConfig({ ...config, accessToken: e.target.value })}
                    placeholder="APP_USR-xxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fee & Methods */}
        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-accent" />
              Taxas e Métodos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1"><Percent className="h-3 w-3" /> Taxa da Plataforma (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={config.platformFee}
                  onChange={(e) => setConfig({ ...config, platformFee: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Parcelas Máximas</Label>
                <Input
                  type="number"
                  value={config.maxInstallments}
                  onChange={(e) => setConfig({ ...config, maxInstallments: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Dias de Escrow</Label>
                <Input
                  type="number"
                  value={config.escrowDays}
                  onChange={(e) => setConfig({ ...config, escrowDays: e.target.value })}
                />
              </div>
            </div>

            {/* Split Visual Preview */}
            <div className="rounded-xl bg-muted/50 p-4 space-y-3">
              <p className="text-sm font-semibold text-foreground">Simulação de Split (exemplo: R$ 1.000)</p>
              <div className="flex rounded-lg overflow-hidden h-8 text-xs font-semibold">
                <div
                  className="bg-accent flex items-center justify-center text-accent-foreground transition-all duration-300"
                  style={{ width: `${Math.min(Number(config.platformFee) || 0, 100)}%` }}
                >
                  {Number(config.platformFee) >= 8 && `${config.platformFee}% Plataforma`}
                </div>
                <div
                  className="bg-primary flex items-center justify-center text-primary-foreground transition-all duration-300"
                  style={{ width: `${100 - Math.min(Number(config.platformFee) || 0, 100)}%` }}
                >
                  {(100 - Number(config.platformFee)) >= 15 && `${100 - Number(config.platformFee)}% Vendedor`}
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Plataforma: R$ {((Number(config.platformFee) / 100) * 1000).toFixed(0)}</span>
                <span>Vendedor (custódia): R$ {(((100 - Number(config.platformFee)) / 100) * 1000).toFixed(0)}</span>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-sm font-semibold">Métodos Habilitados</Label>
              {[
                { key: "pixEnabled", label: "Pix", desc: "Pagamento instantâneo" },
                { key: "creditEnabled", label: "Cartão de Crédito", desc: "Parcelamento" },
                { key: "boletoEnabled", label: "Boleto Bancário", desc: "Vencimento em 3 dias" },
                { key: "transferEnabled", label: "Transferência (TED/DOC)", desc: "Manual" },
              ].map((method) => (
                <div key={method.key} className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">{method.label}</p>
                    <p className="text-xs text-muted-foreground">{method.desc}</p>
                  </div>
                  <Switch
                    checked={config[method.key as keyof typeof config] as boolean}
                    onCheckedChange={(v) => setConfig({ ...config, [method.key]: v })}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-accent" />
              Segurança
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-sm text-foreground space-y-1">
              <p className="font-medium">Escrow ativo</p>
              <p className="text-muted-foreground text-xs">
                Todos os pagamentos ficam retidos por {config.escrowDays} dias ou até confirmação de check-in.
                O vendedor recebe o valor líquido (valor − taxa de {config.platformFee}%) após liberação administrativa.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button variant="gold" onClick={handleSave} className="px-8">
            Salvar Configurações
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminGatewayPage;
