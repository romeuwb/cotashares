import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Building2, Megaphone, MapPin } from "lucide-react";
import { toast } from "sonner";

const ESTADOS_BR = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"
];

const CotasPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cotas, setCotas] = useState<any[]>([]);
  const [resorts, setResorts] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resortDialogOpen, setResortDialogOpen] = useState(false);
  const [creatingResort, setCreatingResort] = useState(false);
  const [form, setForm] = useState({
    resort_id: "",
    unit_number: "",
    tier: "prata",
    bedrooms: "1",
    max_guests: "2",
    description: "",
  });
  const [resortForm, setResortForm] = useState({
    name: "",
    location: "",
    state: "",
    description: "",
  });

  const fetchData = async () => {
    if (!user) return;
    const [cotasRes, resortsRes] = await Promise.all([
      supabase.from("cotas").select("*, resorts(*)").eq("owner_id", user.id),
      supabase.from("resorts").select("*").order("name"),
    ]);
    setCotas(cotasRes.data || []);
    setResorts(resortsRes.data || []);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleCreateResort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resortForm.name || !resortForm.location || !resortForm.state) {
      toast.error("Preencha todos os campos obrigatórios do resort.");
      return;
    }

    setCreatingResort(true);
    const { data, error } = await supabase
      .from("resorts")
      .insert([{
        name: resortForm.name,
        location: resortForm.location,
        state: resortForm.state,
        description: resortForm.description || null,
      }])
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        toast.error("Este resort já está cadastrado nessa cidade/estado. Selecione-o na lista.");
      } else {
        toast.error("Erro ao cadastrar resort: " + error.message);
      }
    } else if (data) {
      toast.success(`Resort "${data.name}" cadastrado com sucesso!`);
      setResorts((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      setForm((prev) => ({ ...prev, resort_id: data.id }));
      setResortForm({ name: "", location: "", state: "", description: "" });
      setResortDialogOpen(false);
    }
    setCreatingResort(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.resort_id) {
      toast.error("Selecione um resort.");
      return;
    }

    await supabase.from("user_roles").upsert({ user_id: user.id, role: "owner" as const }, { onConflict: "user_id,role" });

    const { error } = await supabase.from("cotas").insert([{
      owner_id: user.id,
      resort_id: form.resort_id,
      unit_number: form.unit_number,
      tier: form.tier as "diamante" | "ouro" | "prata",
      bedrooms: parseInt(form.bedrooms),
      max_guests: parseInt(form.max_guests),
      description: form.description,
    }]);

    if (error) {
      toast.error("Erro ao cadastrar cota: " + error.message);
    } else {
      toast.success("Cota cadastrada com sucesso!");
      setDialogOpen(false);
      fetchData();
    }
  };

  const tierStyles: Record<string, string> = {
    diamante: "bg-accent/15 text-accent border-accent/30",
    ouro: "bg-gold/15 text-gold border-gold/30",
    prata: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Minhas Cotas</h1>
            <p className="text-muted-foreground">Gerencie suas cotas de multipropriedade</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/dashboard/novo-anuncio")}>
              <Megaphone className="mr-2 h-4 w-4" />
              Novo Anúncio
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="gold">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Cota
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-display">Cadastrar Nova Cota</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Resort</Label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Select value={form.resort_id} onValueChange={(v) => setForm({ ...form, resort_id: v })}>
                          <SelectTrigger><SelectValue placeholder="Selecione o resort" /></SelectTrigger>
                          <SelectContent>
                            {resorts.map((r) => (
                              <SelectItem key={r.id} value={r.id}>{r.name} - {r.location}, {r.state}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setResortDialogOpen(true)}
                        title="Cadastrar novo resort"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Não encontrou seu resort? Clique no <strong>+</strong> para cadastrar.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Nº da Unidade</Label>
                      <Input value={form.unit_number} onChange={(e) => setForm({ ...form, unit_number: e.target.value })} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Categoria</Label>
                      <Select value={form.tier} onValueChange={(v) => setForm({ ...form, tier: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="diamante">Diamante</SelectItem>
                          <SelectItem value="ouro">Ouro</SelectItem>
                          <SelectItem value="prata">Prata</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Quartos</Label>
                      <Input type="number" min="1" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Hóspedes</Label>
                      <Input type="number" min="1" value={form.max_guests} onChange={(e) => setForm({ ...form, max_guests: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <Button type="submit" variant="gold" className="w-full">Cadastrar Cota</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {cotas.length === 0 ? (
          <Card className="shadow-premium border-border/50">
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Você ainda não cadastrou nenhuma cota.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Clique em "Nova Cota" para começar.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cotas.map((cota) => (
              <Card key={cota.id} className="shadow-premium border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{cota.resorts?.name}</h3>
                      <p className="text-sm text-muted-foreground">Unidade {cota.unit_number}</p>
                    </div>
                    <Badge className={tierStyles[cota.tier]}>
                      {cota.tier.charAt(0).toUpperCase() + cota.tier.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {cota.bedrooms} quartos · {cota.max_guests} hóspedes
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {cota.resorts?.location}, {cota.resorts?.state}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Dialog para cadastrar novo resort */}
      <Dialog open={resortDialogOpen} onOpenChange={setResortDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" />
              Cadastrar Novo Resort
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateResort} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do Resort *</Label>
              <Input
                value={resortForm.name}
                onChange={(e) => setResortForm({ ...resortForm, name: e.target.value })}
                placeholder="Ex: Beach Park Living"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Cidade *</Label>
                <Input
                  value={resortForm.location}
                  onChange={(e) => setResortForm({ ...resortForm, location: e.target.value })}
                  placeholder="Ex: Aquiraz"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Estado *</Label>
                <Select value={resortForm.state} onValueChange={(v) => setResortForm({ ...resortForm, state: v })}>
                  <SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger>
                  <SelectContent>
                    {ESTADOS_BR.map((uf) => (
                      <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                value={resortForm.description}
                onChange={(e) => setResortForm({ ...resortForm, description: e.target.value })}
                placeholder="Breve descrição do resort (opcional)"
              />
            </div>
            <Button type="submit" variant="gold" className="w-full" disabled={creatingResort}>
              {creatingResort ? "Cadastrando..." : "Cadastrar Resort"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default CotasPage;
