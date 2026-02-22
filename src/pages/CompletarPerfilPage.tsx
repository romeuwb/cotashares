import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ShieldCheck, User, MapPin } from "lucide-react";
import { z } from "zod";

const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-\d{4}$/;
const cepRegex = /^\d{5}-\d{3}$/;

const profileSchema = z.object({
  cpf: z.string().regex(cpfRegex, "CPF inválido. Use o formato 000.000.000-00"),
  phone: z.string().regex(phoneRegex, "Telefone inválido. Use o formato (00) 00000-0000"),
  address_zip: z.string().regex(cepRegex, "CEP inválido. Use o formato 00000-000"),
  address_street: z.string().min(3, "Informe a rua/logradouro"),
  address_number: z.string().min(1, "Informe o número"),
  address_neighborhood: z.string().min(2, "Informe o bairro"),
  address_city: z.string().min(2, "Informe a cidade"),
  address_state: z.string().min(2, "Selecione o estado"),
});

const ESTADOS_BR = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"
];

const formatCPF = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
};

const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const formatCEP = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
};

const CompletarPerfilPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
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
    } catch {
      // silently fail
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = profileSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        cpf: form.cpf,
        phone: form.phone,
        address_street: form.address_street,
        address_number: form.address_number,
        address_complement: form.address_complement || null,
        address_neighborhood: form.address_neighborhood,
        address_city: form.address_city,
        address_state: form.address_state,
        address_zip: form.address_zip,
      })
      .eq("user_id", user!.id);

    if (error) {
      toast.error("Erro ao salvar dados: " + error.message);
      setSubmitting(false);
    } else {
      toast.success("Perfil completo! Bem-vindo ao CotaShare.");
      navigate("/dashboard", { replace: true });
    }
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-sm text-destructive">{errors[field]}</p> : null;

  return (
    <div className="min-h-screen bg-gradient-navy flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-4">
            <ShieldCheck className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-2xl font-display font-bold text-primary-foreground">
            Complete seu Perfil
          </h1>
          <p className="text-primary-foreground/60 mt-2">
            Para garantir a segurança das negociações, precisamos de alguns dados adicionais.
          </p>
        </div>

        <Card className="shadow-premium border-border/50">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <User className="h-5 w-5 text-accent" />
              Dados Pessoais
            </CardTitle>
            <CardDescription>
              Informações necessárias para operar na plataforma e prevenir fraudes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* CPF & Telefone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={form.cpf}
                    onChange={(e) => updateField("cpf", formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                  <FieldError field="cpf" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone / WhatsApp *</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => updateField("phone", formatPhone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                  />
                  <FieldError field="phone" />
                </div>
              </div>

              {/* Endereço */}
              <div className="pt-2 border-t border-border/50">
                <h3 className="font-display text-base font-semibold flex items-center gap-2 mb-4">
                  <MapPin className="h-4 w-4 text-accent" />
                  Endereço
                </h3>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cep">CEP *</Label>
                      <Input
                        id="cep"
                        value={form.address_zip}
                        onChange={(e) => {
                          const val = formatCEP(e.target.value);
                          updateField("address_zip", val);
                          if (val.length === 9) fetchAddressByCEP(val);
                        }}
                        placeholder="00000-000"
                        maxLength={9}
                      />
                      <FieldError field="address_zip" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">Estado *</Label>
                      <Select
                        value={form.address_state}
                        onValueChange={(v) => updateField("address_state", v)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="UF" />
                        </SelectTrigger>
                        <SelectContent>
                          {ESTADOS_BR.map((uf) => (
                            <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError field="address_state" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="street">Rua / Logradouro *</Label>
                    <Input
                      id="street"
                      value={form.address_street}
                      onChange={(e) => updateField("address_street", e.target.value)}
                      placeholder="Nome da rua"
                    />
                    <FieldError field="address_street" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="number">Número *</Label>
                      <Input
                        id="number"
                        value={form.address_number}
                        onChange={(e) => updateField("address_number", e.target.value)}
                        placeholder="Nº"
                      />
                      <FieldError field="address_number" />
                    </div>
                    <div className="space-y-2 col-span-1 sm:col-span-2">
                      <Label htmlFor="complement">Complemento</Label>
                      <Input
                        id="complement"
                        value={form.address_complement}
                        onChange={(e) => updateField("address_complement", e.target.value)}
                        placeholder="Apto, bloco, etc."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="neighborhood">Bairro *</Label>
                      <Input
                        id="neighborhood"
                        value={form.address_neighborhood}
                        onChange={(e) => updateField("address_neighborhood", e.target.value)}
                        placeholder="Bairro"
                      />
                      <FieldError field="address_neighborhood" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade *</Label>
                      <Input
                        id="city"
                        value={form.address_city}
                        onChange={(e) => updateField("address_city", e.target.value)}
                        placeholder="Cidade"
                      />
                      <FieldError field="address_city" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">🔒 Por que precisamos desses dados?</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Validação de identidade para transações financeiras</li>
                  <li>Prevenção contra fraudes nas negociações</li>
                  <li>Geração de contratos e documentos legais</li>
                  <li>Comunicação sobre propostas e contratos</li>
                </ul>
              </div>

              <Button type="submit" variant="gold" className="w-full" disabled={submitting}>
                {submitting ? "Salvando..." : "Completar Cadastro"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CompletarPerfilPage;
