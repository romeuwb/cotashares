import { useState, useEffect, useMemo, useRef } from "react";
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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Building2, Megaphone, MapPin, Search, X, Pencil, Trash2, MoreVertical, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import CotaImageManager from "@/components/CotaImageManager";
import { cn } from "@/lib/utils";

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
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [imagesDialogOpen, setImagesDialogOpen] = useState(false);
  const [selectedCota, setSelectedCota] = useState<any>(null);
  const [creatingResort, setCreatingResort] = useState(false);
  const [resortSearch, setResortSearch] = useState("");
  const [resortDropdownOpen, setResortDropdownOpen] = useState(false);
  const resortSearchRef = useRef<HTMLDivElement>(null);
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

  const filteredResorts = useMemo(() => {
    if (!resortSearch.trim()) return resorts;
    const q = resortSearch.toLowerCase();
    return resorts.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q)
    );
  }, [resorts, resortSearch]);

  const selectedResort = resorts.find((r) => r.id === form.resort_id);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (resortSearchRef.current && !resortSearchRef.current.contains(e.target as Node)) {
        setResortDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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

  const handleEditCota = (cota: any) => {
    setSelectedCota(cota);
    setEditForm({
      unit_number: cota.unit_number,
      tier: cota.tier,
      bedrooms: String(cota.bedrooms),
      max_guests: String(cota.max_guests),
      description: cota.description || "",
    });
    setEditDialogOpen(true);
  };

  const [editForm, setEditForm] = useState({
    unit_number: "",
    tier: "prata",
    bedrooms: "1",
    max_guests: "2",
    description: "",
  });

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCota) return;
    const { error } = await supabase
      .from("cotas")
      .update({
        unit_number: editForm.unit_number,
        tier: editForm.tier as "diamante" | "ouro" | "prata",
        bedrooms: parseInt(editForm.bedrooms),
        max_guests: parseInt(editForm.max_guests),
        description: editForm.description || null,
      })
      .eq("id", selectedCota.id);

    if (error) {
      toast.error("Erro ao atualizar: " + error.message);
    } else {
      toast.success("Cota atualizada com sucesso!");
      setEditDialogOpen(false);
      setSelectedCota(null);
      fetchData();
    }
  };

  const handleDeleteCota = async () => {
    if (!selectedCota) return;
    const { error } = await supabase.from("cotas").delete().eq("id", selectedCota.id);
    if (error) {
      toast.error("Erro ao excluir: " + error.message);
    } else {
      toast.success("Cota excluída com sucesso!");
      setDeleteDialogOpen(false);
      setSelectedCota(null);
      fetchData();
    }
  };

  const handleToggleActive = async (cota: any) => {
    const newStatus = !cota.is_active;
    const { error } = await supabase.from("cotas").update({ is_active: newStatus }).eq("id", cota.id);
    if (error) {
      toast.error("Erro ao atualizar status: " + error.message);
    } else {
      toast.success(newStatus ? "Cota ativada!" : "Cota desativada temporariamente.");
      setCotas((prev) => prev.map((c) => (c.id === cota.id ? { ...c, is_active: newStatus } : c)));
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
                    <div ref={resortSearchRef} className="relative">
                      {selectedResort ? (
                        <div className="flex items-center gap-2 border border-border rounded-md px-3 py-2 bg-background">
                          <MapPin className="h-4 w-4 text-accent shrink-0" />
                          <span className="text-sm flex-1 truncate">
                            {selectedResort.name} - {selectedResort.location}, {selectedResort.state}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setForm({ ...form, resort_id: "" });
                              setResortSearch("");
                              setResortDropdownOpen(true);
                            }}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            value={resortSearch}
                            onChange={(e) => {
                              setResortSearch(e.target.value);
                              setResortDropdownOpen(true);
                            }}
                            onFocus={() => setResortDropdownOpen(true)}
                            placeholder="Buscar resort por nome, cidade ou estado..."
                            className="pl-9"
                          />
                        </div>
                      )}

                      {resortDropdownOpen && !selectedResort && (
                        <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-md shadow-lg max-h-52 overflow-y-auto">
                          {filteredResorts.length > 0 ? (
                            filteredResorts.map((r) => (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, resort_id: r.id });
                                  setResortSearch("");
                                  setResortDropdownOpen(false);
                                }}
                                className="w-full text-left px-3 py-2.5 text-sm hover:bg-muted transition-colors flex items-center gap-2"
                              >
                                <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                <span>
                                  <span className="font-medium">{r.name}</span>
                                  <span className="text-muted-foreground"> — {r.location}, {r.state}</span>
                                </span>
                              </button>
                            ))
                          ) : (
                            <div className="p-3 text-center space-y-2">
                              <p className="text-sm text-muted-foreground">
                                Nenhum resort encontrado{resortSearch ? ` para "${resortSearch}"` : ""}.
                              </p>
                              <Button
                                type="button"
                                variant="gold"
                                size="sm"
                                onClick={() => {
                                  setResortForm((prev) => ({ ...prev, name: resortSearch }));
                                  setResortDialogOpen(true);
                                  setResortDropdownOpen(false);
                                }}
                                className="w-full"
                              >
                                <Plus className="mr-2 h-4 w-4" />
                                Cadastrar "{resortSearch || "Novo Resort"}"
                              </Button>
                            </div>
                          )}

                          {filteredResorts.length > 0 && (
                            <div className="border-t border-border p-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setResortForm((prev) => ({ ...prev, name: resortSearch }));
                                  setResortDialogOpen(true);
                                  setResortDropdownOpen(false);
                                }}
                                className="w-full text-xs text-muted-foreground"
                              >
                                <Plus className="mr-1 h-3 w-3" />
                                Não encontrou? Cadastrar novo resort
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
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
              <Card key={cota.id} className={cn("shadow-premium border-border/50 transition-opacity overflow-hidden", !cota.is_active && "opacity-60")}>
                {/* Image preview */}
                <CotaImageManager cotaId={cota.id} ownerId={cota.owner_id} currentUserId={user?.id || ""} compact />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{cota.resorts?.name}</h3>
                      <p className="text-sm text-muted-foreground">Unidade {cota.unit_number}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge className={tierStyles[cota.tier]}>
                        {cota.tier.charAt(0).toUpperCase() + cota.tier.slice(1)}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedCota(cota); setImagesDialogOpen(true); }}>
                            <ImagePlus className="mr-2 h-4 w-4" />
                            Gerenciar Fotos
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditCota(cota)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedCota(cota);
                              setDeleteDialogOpen(true);
                            }}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {cota.bedrooms} quartos · {cota.max_guests} hóspedes
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1">
                    {cota.resorts?.location}, {cota.resorts?.state}
                  </p>
                  {cota.description && (
                    <p className="text-xs text-muted-foreground/60 mt-2 line-clamp-2">{cota.description}</p>
                  )}
                  {/* Toggle ativar/desativar */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                    <span className={cn("text-xs font-medium", cota.is_active ? "text-accent" : "text-muted-foreground")}>
                      {cota.is_active ? "Ativa" : "Desativada"}
                    </span>
                    <Switch
                      checked={cota.is_active}
                      onCheckedChange={() => handleToggleActive(cota)}
                    />
                  </div>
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

      {/* Dialog para editar cota */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Pencil className="h-5 w-5 text-accent" />
              Editar Cota
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Nº da Unidade</Label>
                <Input value={editForm.unit_number} onChange={(e) => setEditForm({ ...editForm, unit_number: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={editForm.tier} onValueChange={(v) => setEditForm({ ...editForm, tier: v })}>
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
                <Input type="number" min="1" value={editForm.bedrooms} onChange={(e) => setEditForm({ ...editForm, bedrooms: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Hóspedes</Label>
                <Input type="number" min="1" value={editForm.max_guests} onChange={(e) => setEditForm({ ...editForm, max_guests: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
            </div>
            <Button type="submit" variant="gold" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Cota</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a cota <strong>{selectedCota?.resorts?.name} - Unidade {selectedCota?.unit_number}</strong>? Esta ação não pode ser desfeita e todos os anúncios vinculados serão afetados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCota} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog para gerenciar fotos */}
      <Dialog open={imagesDialogOpen} onOpenChange={setImagesDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-accent" />
              Fotos — {selectedCota?.resorts?.name} (Unidade {selectedCota?.unit_number})
            </DialogTitle>
          </DialogHeader>
          {selectedCota && (
            <CotaImageManager
              cotaId={selectedCota.id}
              ownerId={selectedCota.owner_id}
              currentUserId={user?.id || ""}
            />
          )}
          <p className="text-[11px] text-muted-foreground">
            Dica: Adicione fotos da unidade, áreas comuns, piscinas e atrações. A primeira imagem será a capa do anúncio.
          </p>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default CotasPage;
