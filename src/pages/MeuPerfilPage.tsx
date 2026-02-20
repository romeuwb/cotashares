import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-\d{4}$/;
const cepRegex = /^\d{5}-\d{3}$/;

const profileSchema = z.object({
  full_name: z.string().min(3, "Informe o nome completo"),
  cpf: z.string().regex(cpfRegex, "CPF inválido"),
  phone: z.string().regex(phoneRegex, "Telefone inválido"),
  address_zip: z.string().regex(cepRegex, "CEP inválido"),
  address_street: z.string().min(3, "Informe a rua"),
  address_number: z.string().min(1, "Informe o número"),
  address_neighborhood: z.string().min(2, "Informe o bairro"),
  address_city: z.string().min(2, "Informe a cidade"),
  address_state: z.string().min(2, "Selecione o estado"),
});

const ESTADOS_BR = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

const formatCPF = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
};

const formatPhone = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const formatCEP = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
};

const MeuPerfilPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    full_name: "",
    cpf: "",
    phone: "",
    address_zip: "",
    address_street: "",
    address_number: "",
    address_complement: "",
    address_neighborhood: "",
    address_city: "",
    address_state: "",
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) {
        setForm({
          full_name: data.full_name || "",
          cpf: data.cpf || "",
          phone: data.phone || "",
          address_zip: data.address_zip || "",
          address_street: data.address_street || "",
          address_number: data.address_number || "",
          address_complement: data.address_complement || "",
          address_neighborhood: data.address_neighborhood || "",
          address_city: data.address_city || "",
          address_state: data.address_state || "",
        });
      }
      setLoading(false);
    });
  }, [user]);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const fetchAddressByCEP = async (cep: string) => {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setForm((prev) => ({
          ...prev,
          address_street: data.logradouro || prev.address_street,
          address_neighborhood: data.bairro || prev.address_neighborhood,
          address_city: data.localidade || prev.address_city,
          address_state: data.uf || prev.address_state,
        }));
      }
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const result = profileSchema.safeParse(form);
    if (!result.success) {
      const fe: Record<string, string> = {};
      result.error.errors.forEach((err) => { fe[err.path[0] as string] = err.message; });
      setErrors(fe);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("profiles").update({
      full_name: form.full_name,
      cpf: form.cpf,
      phone: form.phone,
      address_street: form.address_street,
      address_number: form.address_number,
      address_complement: form.address_complement || null,
      address_neighborhood: form.address_neighborhood,
      address_city: form.address_city,
      address_state: form.address_state,
      address_zip: form.address_zip,
    }).eq("user_id", user!.id);
    setSubmitting(false);
    if (error) toast.error("Erro ao salvar: " + error.message);
    else toast.success("Perfil atualizado com sucesso!");
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-sm text-destructive">{errors[field]}</p> : null;

  if (loading) return <DashboardLayout><div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Carregando...</p></div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Meu Perfil</h1>
          <p className="text-muted-foreground">Visualize e edite suas informações pessoais</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <User className="h-5 w-5 text-accent" /> Dados Pessoais
              </CardTitle>
              <CardDescription>E-mail: {user?.email}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome Completo *</Label>
                <Input value={form.full_name} onChange={(e) => updateField("full_name", e.target.value)} />
                <FieldError field="full_name" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CPF *</Label>
                  <Input value={form.cpf} onChange={(e) => updateField("cpf", formatCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} />
                  <FieldError field="cpf" />
                </div>
                <div className="space-y-2">
                  <Label>Telefone *</Label>
                  <Input value={form.phone} onChange={(e) => updateField("phone", formatPhone(e.target.value))} placeholder="(00) 00000-0000" maxLength={15} />
                  <FieldError field="phone" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-premium border-border/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <MapPin className="h-5 w-5 text-accent" /> Endereço
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CEP *</Label>
                  <Input value={form.address_zip} onChange={(e) => { const v = formatCEP(e.target.value); updateField("address_zip", v); if (v.length === 9) fetchAddressByCEP(v); }} placeholder="00000-000" maxLength={9} />
                  <FieldError field="address_zip" />
                </div>
                <div className="space-y-2">
                  <Label>Estado *</Label>
                  <Select value={form.address_state} onValueChange={(v) => updateField("address_state", v)}>
                    <SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger>
                    <SelectContent>
                      {ESTADOS_BR.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FieldError field="address_state" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Rua / Logradouro *</Label>
                <Input value={form.address_street} onChange={(e) => updateField("address_street", e.target.value)} />
                <FieldError field="address_street" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Número *</Label>
                  <Input value={form.address_number} onChange={(e) => updateField("address_number", e.target.value)} />
                  <FieldError field="address_number" />
                </div>
                <div className="space-y-2 col-span-1 sm:col-span-2">
                  <Label>Complemento</Label>
                  <Input value={form.address_complement} onChange={(e) => updateField("address_complement", e.target.value)} placeholder="Apto, bloco..." />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Bairro *</Label>
                  <Input value={form.address_neighborhood} onChange={(e) => updateField("address_neighborhood", e.target.value)} />
                  <FieldError field="address_neighborhood" />
                </div>
                <div className="space-y-2">
                  <Label>Cidade *</Label>
                  <Input value={form.address_city} onChange={(e) => updateField("address_city", e.target.value)} />
                  <FieldError field="address_city" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" variant="gold" className="px-8" disabled={submitting}>
              <Save className="h-4 w-4 mr-2" />
              {submitting ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default MeuPerfilPage;
