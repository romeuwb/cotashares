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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Building2, Megaphone, MapPin, Search, X, Pencil, Trash2, MoreVertical, ImagePlus, Ticket, Hotel, ArrowRight, Users, BedDouble, Zap, Video, ExternalLink, Youtube, Camera, Loader2, Lock, Clock } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import CotaImageManager from "@/components/CotaImageManager";
import { cn } from "@/lib/utils";
import { parseYouTubeUrl, isYouTubeUrl } from "@/lib/youtubeUtils";
import { getPlanRestrictions } from "@/lib/planRestrictions";

const ESTADOS_BR = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"
];

type CotaType = "hospedagem" | "ingresso";
type DialogStep = "choose-type" | "form";

const CotasPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cotas, setCotas] = useState<any[]>([]);
  const [cotaListings, setCotaListings] = useState<Record<string, any>>({});
  const [resorts, setResorts] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogStep, setDialogStep] = useState<DialogStep>("choose-type");
  const [selectedCotaType, setSelectedCotaType] = useState<CotaType>("hospedagem");
  const [resortDialogOpen, setResortDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [imagesDialogOpen, setImagesDialogOpen] = useState(false);
  const [selectedCota, setSelectedCota] = useState<any>(null);
  const [creatingResort, setCreatingResort] = useState(false);
  const [resortSearch, setResortSearch] = useState("");
  const [resortDropdownOpen, setResortDropdownOpen] = useState(false);
  const [successCota, setSuccessCota] = useState<any>(null);
  const resortSearchRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState({
    resort_id: "",
    unit_number: "",
    tier: "prata",
    bedrooms: "1",
    max_guests: "2",
    description: "",
    monthly_access_limit: "2",
    suggested_price: "",
    available_quantity: "1",
    rental_period: "semana" as "diaria" | "semana" | "quinzena" | "mes",
  });
  const [resortForm, setResortForm] = useState({
    name: "",
    location: "",
    state: "",
    description: "",
  });

  const fetchData = async () => {
    if (!user) return;
    const [cotasRes, resortsRes, listingsRes] = await Promise.all([
      supabase.from("cotas").select("*, resorts(*)").eq("owner_id", user.id),
      supabase.from("resorts").select("*").order("name"),
      supabase
        .from("listings")
        .select("id, cota_id, status, is_active, type, price, plan_id, listing_plans(name)")
        .eq("seller_id", user.id),
    ]);
    setCotas(cotasRes.data || []);
    setResorts(resortsRes.data || []);
    // Map listings by cota_id — prefer approved > pending
    const listingMap: Record<string, any> = {};
    (listingsRes.data || []).forEach((l: any) => {
      if (!listingMap[l.cota_id] || l.status === 'pendente' || l.status === 'aprovado') {
        listingMap[l.cota_id] = l;
      }
    });
    setCotaListings(listingMap);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Auto-deactivate cotas that reached monthly limit
  useEffect(() => {
    const checkMonthlyLimits = async () => {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      
      for (const cota of cotas) {
        if (cota.cota_type !== 'ingresso') continue;
        
        if (cota.month_reset_date && cota.month_reset_date < currentMonth) {
          await supabase.from("cotas").update({ 
            monthly_uses: 0, 
            month_reset_date: currentMonth,
            is_active: true 
          }).eq("id", cota.id);
        }
        
        if (cota.monthly_access_limit && cota.monthly_uses >= cota.monthly_access_limit && cota.is_active) {
          await supabase.from("cotas").update({ is_active: false }).eq("id", cota.id);
          toast.info(`Cota "${cota.resorts?.name}" desativada — limite mensal atingido.`);
        }
      }
      fetchData();
    };
    
    if (cotas.length > 0) checkMonthlyLimits();
  }, [cotas.length]);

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

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (resortSearchRef.current && !resortSearchRef.current.contains(e.target as Node)) {
        setResortDropdownOpen(false);
      }
      if (editResortSearchRef.current && !editResortSearchRef.current.contains(e.target as Node)) {
        setEditResortDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpenDialog = () => {
    setDialogStep("choose-type");
    setSelectedCotaType("hospedagem");
    setForm({ resort_id: "", unit_number: "", tier: "prata", bedrooms: "1", max_guests: "2", description: "", monthly_access_limit: "2", suggested_price: "", available_quantity: "1", rental_period: "semana" });
    setDialogOpen(true);
  };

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

    const insertData: any = {
      owner_id: user.id,
      resort_id: form.resort_id,
      unit_number: form.unit_number,
      tier: form.tier as "diamante" | "ouro" | "prata",
      bedrooms: parseInt(form.bedrooms),
      max_guests: parseInt(form.max_guests),
      description: form.description,
      cota_type: selectedCotaType,
      available_quantity: parseInt(form.available_quantity) || 1,
      rental_period: selectedCotaType === "hospedagem" ? form.rental_period : "semana",
    };

    if (selectedCotaType === "ingresso") {
      insertData.monthly_access_limit = parseInt(form.monthly_access_limit) || 2;
      insertData.monthly_uses = 0;
      insertData.month_reset_date = new Date().toISOString().slice(0, 10);
      insertData.suggested_price = form.suggested_price ? parseFloat(form.suggested_price) : null;
    }

    const { data, error } = await supabase.from("cotas").insert([insertData]).select("*, resorts(*)");

    if (error) {
      toast.error("Erro ao cadastrar cota: " + error.message);
    } else {
      toast.success("Cota cadastrada com sucesso!");
      setDialogOpen(false);
      fetchData();
      // Show success dialog prompting to create listing
      if (data && data[0]) {
        setSuccessCota(data[0]);
      }
    }
  };

  const handleEditCota = (cota: any) => {
    setSelectedCota(cota);
    setEditForm({
      resort_id: cota.resort_id || "",
      unit_number: cota.unit_number,
      tier: cota.tier,
      bedrooms: String(cota.bedrooms),
      max_guests: String(cota.max_guests),
      description: cota.description || "",
      monthly_access_limit: String(cota.monthly_access_limit || 2),
      suggested_price: cota.suggested_price ? String(cota.suggested_price) : "",
      virtual_tour_url: cota.virtual_tour_url || "",
      available_quantity: String(cota.available_quantity || 1),
      rental_period: cota.rental_period || "semana",
    });
    setEditResortSearch("");
    setEditResortDropdownOpen(false);
    setEditDialogOpen(true);
  };

  const handleSaveTourUrl = async () => {
    if (!selectedCota) return;
    const updateData: any = { virtual_tour_url: null, virtual_tour_photo_url: null, virtual_tour_type: null };
    if (tourTab === "photo360" && tourPhotoUrl) {
      updateData.virtual_tour_photo_url = tourPhotoUrl;
      updateData.virtual_tour_type = "photo360";
    } else if (tourTab === "youtube" && tourUrl) {
      updateData.virtual_tour_url = tourUrl;
      updateData.virtual_tour_type = "youtube";
    } else if (tourTab === "link" && tourUrl) {
      updateData.virtual_tour_url = tourUrl;
      updateData.virtual_tour_type = "external";
    }
    const { error } = await supabase.from("cotas").update(updateData).eq("id", selectedCota.id);
    if (error) {
      toast.error("Erro ao salvar tour: " + error.message);
    } else {
      toast.success("Tour virtual salvo!");
      setTourDialogOpen(false);
      fetchData();
    }
  };

  const [editForm, setEditForm] = useState({
    resort_id: "",
    unit_number: "",
    tier: "prata",
    bedrooms: "1",
    max_guests: "2",
    description: "",
    monthly_access_limit: "2",
    suggested_price: "",
    virtual_tour_url: "",
    available_quantity: "1",
    rental_period: "semana",
  });
  const [editResortSearch, setEditResortSearch] = useState("");
  const [editResortDropdownOpen, setEditResortDropdownOpen] = useState(false);
  const editResortSearchRef = useRef<HTMLDivElement>(null);
  const [tourDialogOpen, setTourDialogOpen] = useState(false);
  const [tourUrl, setTourUrl] = useState("");
  const [tourTab, setTourTab] = useState<"link" | "youtube" | "photo360">("link");
  const [tourPhotoUrl, setTourPhotoUrl] = useState("");
  const [uploadingTourPhoto, setUploadingTourPhoto] = useState(false);
  const tourPhotoInputRef = useRef<HTMLInputElement>(null);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCota) return;
    const updateData: any = {
      resort_id: editForm.resort_id,
      unit_number: editForm.unit_number,
      tier: editForm.tier as "diamante" | "ouro" | "prata",
      bedrooms: parseInt(editForm.bedrooms),
      max_guests: parseInt(editForm.max_guests),
      description: editForm.description || null,
      virtual_tour_url: editForm.virtual_tour_url || null,
      available_quantity: parseInt(editForm.available_quantity) || 1,
      rental_period: selectedCota?.cota_type === "hospedagem" ? editForm.rental_period : "semana",
    };
    if (selectedCota.cota_type === "ingresso") {
      updateData.monthly_access_limit = parseInt(editForm.monthly_access_limit) || 2;
      updateData.suggested_price = editForm.suggested_price ? parseFloat(editForm.suggested_price) : null;
    }
    const { error } = await supabase
      .from("cotas")
      .update(updateData)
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
    const update: any = { is_active: newStatus };
    if (newStatus && cota.cota_type === "ingresso") {
      const now = new Date();
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      if (cota.month_reset_date && cota.month_reset_date < currentMonth) {
        update.monthly_uses = 0;
        update.month_reset_date = currentMonth;
      }
    }
    const { error } = await supabase.from("cotas").update(update).eq("id", cota.id);
    if (error) {
      toast.error("Erro ao atualizar status: " + error.message);
    } else {
      toast.success(newStatus ? "Cota ativada!" : "Cota desativada temporariamente.");
      setCotas((prev) => prev.map((c) => (c.id === cota.id ? { ...c, ...update } : c)));
    }
  };

  const tierStyles: Record<string, string> = {
    diamante: "bg-accent/15 text-accent border-accent/30",
    ouro: "bg-gold/15 text-gold border-gold/30",
    prata: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30",
  };

  const hospedagemCotas = cotas.filter(c => c.cota_type !== 'ingresso');
  const ingressoCotas = cotas.filter(c => c.cota_type === 'ingresso');

  const renderCotaCard = (cota: any) => {
    const listing = cotaListings[cota.id];
    const planName: string = listing?.listing_plans?.name || "basico";
    const restrictions = getPlanRestrictions(planName);

    return (
    <motion.div
      key={cota.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn(
        "group relative overflow-hidden border transition-all duration-300 hover:shadow-xl",
        !cota.is_active && "opacity-50",
        cota.cota_type === 'ingresso'
          ? "border-accent/20 hover:border-accent/40"
          : "border-border/50 hover:border-accent/30"
      )}>
        <div className={cn(
          "h-1 w-full",
          cota.cota_type === 'ingresso'
            ? "bg-gradient-to-r from-accent via-gold to-accent"
            : "bg-gradient-to-r from-primary via-navy-light to-primary"
        )} />
        
        <CotaImageManager cotaId={cota.id} ownerId={cota.owner_id} currentUserId={user?.id || ""} compact planName={planName} />
        
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {cota.cota_type === 'ingresso' ? (
                  <Ticket className="h-4 w-4 text-accent shrink-0" />
                ) : (
                  <Hotel className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <h3 className="font-display font-semibold text-foreground truncate">{cota.resorts?.name}</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {cota.cota_type === 'ingresso' ? 'Acesso / Ingresso' : `Unidade ${cota.unit_number}`}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Badge className={cn("text-[10px]", tierStyles[cota.tier])}>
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
                    {restrictions.maxPhotos !== -1 && (
                      <span className="ml-auto text-[10px] text-muted-foreground">máx {restrictions.maxPhotos}</span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!restrictions.tourAllowed}
                    onClick={() => {
                      if (!restrictions.tourAllowed) return;
                      setSelectedCota(cota);
                      setTourUrl(cota.virtual_tour_url || "");
                      setTourPhotoUrl(cota.virtual_tour_photo_url || "");
                      const t = cota.virtual_tour_type;
                      // default to first allowed tab
                      const firstAllowed = restrictions.tourTypes[0] || "link";
                      setTourTab(
                        t === "photo360" && restrictions.tourTypes.includes("photo360") ? "photo360"
                        : t === "youtube" && restrictions.tourTypes.includes("youtube") ? "youtube"
                        : firstAllowed
                      );
                      setTourDialogOpen(true);
                    }}
                    className={!restrictions.tourAllowed ? "opacity-50 cursor-not-allowed" : ""}
                  >
                    <Video className="mr-2 h-4 w-4" />
                    {!restrictions.tourAllowed
                      ? "Tour Virtual (plano Básico não inclui)"
                      : (cota.virtual_tour_url || cota.virtual_tour_photo_url) ? "Editar Tour Virtual" : "Adicionar Tour Virtual"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate(`/dashboard/novo-anuncio?cota_id=${cota.id}`)}>
                    <Megaphone className="mr-2 h-4 w-4" />
                    Criar Anúncio
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleEditCota(cota)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => { setSelectedCota(cota); setDeleteDialogOpen(true); }}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Excluir
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {cota.cota_type === 'hospedagem' ? (
            <div className="space-y-2 mb-3">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5" /> {cota.bedrooms} quartos
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {cota.max_guests} hósp.
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {cota.rental_period === 'diaria' ? 'Diária' : cota.rental_period === 'semana' ? 'Semana' : cota.rental_period === 'quinzena' ? 'Quinzena' : 'Mês'}
                </span>
                <span>•</span>
                <span className={cn("font-semibold", (cota.available_quantity || 0) > 0 ? "text-accent" : "text-destructive")}>
                  {cota.available_quantity || 0} disponível(is)
                </span>
              </div>
            </div>
          ) : (
          <div className="space-y-2 mb-3">
              {cota.suggested_price && (
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Valor/acesso</span>
                  <span className="font-bold text-accent">R$ {Number(cota.suggested_price).toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Uso mensal</span>
                <span className="font-semibold text-foreground">
                  {cota.monthly_uses || 0}/{cota.monthly_access_limit || '∞'}
                </span>
              </div>
              {cota.monthly_access_limit && (
                <Progress 
                  value={((cota.monthly_uses || 0) / cota.monthly_access_limit) * 100} 
                  className="h-2"
                />
              )}
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{cota.max_guests} {cota.max_guests === 1 ? 'pessoa' : 'pessoas'} por acesso</span>
              </div>
              {cota.monthly_uses >= (cota.monthly_access_limit || Infinity) && (
                <p className="text-[11px] text-destructive font-medium">
                  ⚠ Limite mensal atingido — reativa automaticamente no próximo mês
                </p>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground/70">
            <MapPin className="h-3 w-3 inline mr-1" />
            {cota.resorts?.location}, {cota.resorts?.state}
          </p>
          
          {cota.description && (
            <p className="text-xs text-muted-foreground/60 mt-2 line-clamp-2">{cota.description}</p>
          )}

          {/* Virtual Tour badge */}
          {(cota.virtual_tour_url || cota.virtual_tour_photo_url) && (
            <div className="flex items-center gap-1.5 mt-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-accent bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
                <Video className="h-3 w-3" />
                Tour Virtual Disponível
              </span>
            </div>
          )}

          {/* Listing status indicator */}
          {(() => {
            const listing = cotaListings[cota.id];
            if (!listing) return (
              <div className="flex items-center gap-1.5 mt-3 p-2 rounded-lg bg-muted/50 border border-border/30">
                <Megaphone className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">Sem anúncio — </span>
                <button type="button" onClick={() => navigate(`/dashboard/novo-anuncio?cota_id=${cota.id}`)} className="text-[11px] text-accent font-semibold hover:underline">
                  Criar anúncio
                </button>
              </div>
            );
            const statusColors: Record<string, string> = {
              pendente: "text-gold bg-gold/10 border-gold/20",
              aprovado: "text-accent bg-accent/10 border-accent/20",
              rejeitado: "text-destructive bg-destructive/10 border-destructive/20",
            };
            const statusLabels: Record<string, string> = {
              pendente: "⏳ Anúncio aguardando aprovação",
              aprovado: "✅ Anúncio aprovado e visível",
              rejeitado: "❌ Anúncio rejeitado",
            };
            return (
              <div className={cn("flex items-center gap-1.5 mt-3 p-2 rounded-lg border", statusColors[listing.status] || "")}>
                <Megaphone className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-medium">{statusLabels[listing.status] || listing.status}</span>
              </div>
            );
          })()}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
            <span className={cn("text-xs font-semibold uppercase tracking-wide", cota.is_active ? "text-accent" : "text-muted-foreground")}>
              {cota.is_active ? "● Ativa" : "○ Desativada"}
            </span>
            <Switch
              checked={cota.is_active}
              onCheckedChange={() => handleToggleActive(cota)}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Minhas Cotas</h1>
            <p className="text-muted-foreground mt-1">Gerencie suas cotas de hospedagem e ingressos</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/dashboard/novo-anuncio")} className="gap-2">
              <Megaphone className="h-4 w-4" />
              Novo Anúncio
            </Button>
            <Button variant="gold" onClick={handleOpenDialog} className="gap-2 shadow-gold">
              <Plus className="h-4 w-4" />
              Nova Cota
            </Button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{cotas.length}</p>
                <p className="text-xs text-muted-foreground">Total de Cotas</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{cotas.filter(c => c.is_active).length}</p>
                <p className="text-xs text-muted-foreground">Ativas</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                <Hotel className="h-5 w-5 text-gold" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{hospedagemCotas.length}</p>
                <p className="text-xs text-muted-foreground">Hospedagem</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Ticket className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{ingressoCotas.length}</p>
                <p className="text-xs text-muted-foreground">Ingressos</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {cotas.length === 0 ? (
          <Card className="border-dashed border-2 border-border/50">
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-accent/50" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-lg mb-2">Nenhuma cota cadastrada</h3>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
                Comece cadastrando uma cota de hospedagem ou um ingresso de acesso para anunciar no marketplace.
              </p>
              <Button variant="gold" onClick={handleOpenDialog} className="gap-2 shadow-gold">
                <Plus className="h-4 w-4" />
                Cadastrar Primeira Cota
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {hospedagemCotas.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Hotel className="h-5 w-5 text-foreground" />
                  <h2 className="font-display font-semibold text-lg text-foreground">Hospedagem</h2>
                  <Badge variant="secondary" className="text-xs">{hospedagemCotas.length}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {hospedagemCotas.map(renderCotaCard)}
                </div>
              </div>
            )}

            {ingressoCotas.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Ticket className="h-5 w-5 text-accent" />
                  <h2 className="font-display font-semibold text-lg text-foreground">Ingressos / Acessos</h2>
                  <Badge variant="secondary" className="text-xs">{ingressoCotas.length}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {ingressoCotas.map(renderCotaCard)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dialog Nova Cota — Step 1: Choose Type */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {dialogStep === "choose-type" ? (
              <motion.div
                key="choose-type"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">O que você deseja cadastrar?</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => { setSelectedCotaType("hospedagem"); setDialogStep("form"); }}
                    className={cn(
                      "group relative rounded-2xl border-2 p-6 text-left transition-all duration-200 hover:shadow-lg",
                      "border-border/50 hover:border-primary/40 hover:bg-primary/5"
                    )}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Hotel className="h-7 w-7 text-primary" />
                    </div>
                    <h4 className="font-display font-bold text-foreground text-lg mb-2">Hospedagem</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Cota de multipropriedade para aluguel de semana ou venda da cota completa.
                    </p>
                    <ArrowRight className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => { setSelectedCotaType("ingresso"); setDialogStep("form"); }}
                    className={cn(
                      "group relative rounded-2xl border-2 p-6 text-left transition-all duration-200 hover:shadow-lg",
                      "border-border/50 hover:border-accent/40 hover:bg-accent/5"
                    )}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Ticket className="h-7 w-7 text-accent" />
                    </div>
                    <h4 className="font-display font-bold text-foreground text-lg mb-2">Ingresso / Acesso</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Convites ou acessos a clubes, parques aquáticos e áreas de lazer com controle mensal.
                    </p>
                    <ArrowRight className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/30 group-hover:text-accent transition-colors" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDialogStep("choose-type")}
                      className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <ArrowRight className="h-4 w-4 rotate-180 text-foreground" />
                    </button>
                    <DialogTitle className="font-display text-lg flex items-center gap-2">
                      {selectedCotaType === "ingresso" ? (
                        <>
                          <Ticket className="h-5 w-5 text-accent" />
                          Cadastrar Ingresso / Acesso
                        </>
                      ) : (
                        <>
                          <Hotel className="h-5 w-5 text-primary" />
                          Cadastrar Hospedagem
                        </>
                      )}
                    </DialogTitle>
                  </div>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4 mt-4">
                  {/* Resort selector */}
                  <div className="space-y-2">
                    <Label>Resort / Local</Label>
                    <div ref={resortSearchRef} className="relative">
                      {selectedResort ? (
                        <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 bg-background">
                          <MapPin className="h-4 w-4 text-accent shrink-0" />
                          <span className="text-sm flex-1 truncate">
                            {selectedResort.name} — {selectedResort.location}, {selectedResort.state}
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
                        <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-52 overflow-y-auto">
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
                      <Label>{selectedCotaType === "ingresso" ? "Código / ID" : "Nº da Unidade"}</Label>
                      <Input value={form.unit_number} onChange={(e) => setForm({ ...form, unit_number: e.target.value })} required placeholder={selectedCotaType === "ingresso" ? "Ex: PASS-001" : "Ex: 204-B"} />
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

                  {selectedCotaType === "hospedagem" && (
                    <>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-2">
                          <Label>Quartos</Label>
                          <Input type="number" min="1" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Hóspedes</Label>
                          <Input type="number" min="1" value={form.max_guests} onChange={(e) => setForm({ ...form, max_guests: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Qtd. Disponível</Label>
                          <Input type="number" min="1" value={form.available_quantity} onChange={(e) => setForm({ ...form, available_quantity: e.target.value })} />
                        </div>
                      </div>

                      <div className="space-y-3 p-4 rounded-xl bg-secondary/40 border border-border/50">
                        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                          <Clock className="h-4 w-4 text-primary" />
                          Tipo de Locação
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            { value: "diaria", label: "Diária", sub: "por dia" },
                            { value: "semana", label: "Semana", sub: "7 dias" },
                            { value: "quinzena", label: "Quinzena", sub: "15 dias" },
                            { value: "mes", label: "Mês", sub: "30 dias" },
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setForm({ ...form, rental_period: opt.value as typeof form.rental_period })}
                              className={cn(
                                "flex flex-col items-center py-3 px-2 rounded-xl border-2 transition-all duration-200 text-center",
                                form.rental_period === opt.value
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border/50 text-muted-foreground hover:border-muted-foreground/50 hover:text-foreground"
                              )}
                            >
                              <span className="font-semibold text-sm">{opt.label}</span>
                              <span className="text-[10px] mt-0.5 opacity-70">{opt.sub}</span>
                            </button>
                          ))}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Define o tipo de período em que esta cota será comercializada no marketplace.
                        </p>
                      </div>
                    </>
                  )}

                  {selectedCotaType === "ingresso" && (
                    <div className="space-y-5 p-5 rounded-2xl bg-accent/5 border-2 border-accent/25">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
                          <Ticket className="h-4 w-4 text-accent" />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-foreground">Detalhes do Ingresso</span>
                          <p className="text-[11px] text-muted-foreground">Configure o valor, quantidade de acessos e capacidade</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-semibold">Valor por acesso (R$) *</Label>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="Ex: 150.00"
                          value={form.suggested_price}
                          onChange={(e) => setForm({ ...form, suggested_price: e.target.value })}
                          required
                          className="text-lg font-bold"
                        />
                        <p className="text-[11px] text-muted-foreground">Preço sugerido para cada acesso vendido no marketplace</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold">Acessos por mês *</Label>
                          <Input
                            type="number"
                            min="1"
                            value={form.monthly_access_limit}
                            onChange={(e) => setForm({ ...form, monthly_access_limit: e.target.value })}
                            required
                          />
                          <p className="text-[11px] text-muted-foreground">Quantas vezes o acesso pode ser usado por mês</p>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold">Pessoas por acesso *</Label>
                          <Input type="number" min="1" value={form.max_guests} onChange={(e) => setForm({ ...form, max_guests: e.target.value })} required />
                          <p className="text-[11px] text-muted-foreground">Quantas pessoas podem entrar em cada uso</p>
                        </div>
                      </div>

                      {/* Resumo visual */}
                      <div className="rounded-xl bg-gradient-to-br from-accent/10 to-gold/10 border border-accent/20 p-4 space-y-3">
                        <p className="text-xs font-bold text-accent uppercase tracking-wider">Resumo do Ingresso</p>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="bg-card/80 rounded-lg p-3 border border-border/30">
                            <p className="text-xl font-bold text-foreground">
                              {form.suggested_price ? `R$ ${parseFloat(form.suggested_price).toFixed(2)}` : '—'}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">por acesso</p>
                          </div>
                          <div className="bg-card/80 rounded-lg p-3 border border-border/30">
                            <p className="text-xl font-bold text-foreground">{form.monthly_access_limit || '—'}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">{parseInt(form.monthly_access_limit) === 1 ? 'acesso/mês' : 'acessos/mês'}</p>
                          </div>
                          <div className="bg-card/80 rounded-lg p-3 border border-border/30">
                            <p className="text-xl font-bold text-foreground">{form.max_guests || '—'}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">{parseInt(form.max_guests) === 1 ? 'pessoa' : 'pessoas'}</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground text-center leading-relaxed">
                          Cada comprador terá direito a <strong className="text-foreground">{form.monthly_access_limit || '—'} {parseInt(form.monthly_access_limit) === 1 ? 'acesso' : 'acessos'}</strong> por mês, 
                          para até <strong className="text-foreground">{form.max_guests || '—'} {parseInt(form.max_guests) === 1 ? 'pessoa' : 'pessoas'}</strong> por entrada.
                        </p>
                      </div>

                      <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-secondary/50 rounded-lg p-3">
                        <span className="text-base leading-none">💡</span>
                        <span>Quando todos os acessos do mês forem utilizados, a cota será <strong>desativada automaticamente</strong> até o próximo mês ou até você reativá-la manualmente.</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea 
                      value={form.description} 
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder={selectedCotaType === "ingresso" 
                        ? "Ex: Acesso ao parque aquático com piscinas, toboáguas e área de lazer..." 
                        : "Descreva os detalhes da unidade..."
                      }
                    />
                  </div>
                  <Button type="submit" variant="gold" className="w-full gap-2 shadow-gold">
                    <Plus className="h-4 w-4" />
                    Cadastrar {selectedCotaType === "ingresso" ? "Ingresso" : "Cota"}
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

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

      {/* Dialog para editar cota — COMPLETO */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Pencil className="h-5 w-5 text-accent" />
              Editar {selectedCota?.cota_type === 'ingresso' ? 'Ingresso' : 'Cota'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {/* Resort selector */}
            <div className="space-y-2">
              <Label>Resort / Local</Label>
              <div ref={editResortSearchRef} className="relative">
                {(() => {
                  const editSelectedResort = resorts.find((r) => r.id === editForm.resort_id);
                  if (editSelectedResort) {
                    return (
                      <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 bg-background">
                        <MapPin className="h-4 w-4 text-accent shrink-0" />
                        <span className="text-sm flex-1 truncate">
                          {editSelectedResort.name} — {editSelectedResort.location}, {editSelectedResort.state}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditForm({ ...editForm, resort_id: "" });
                            setEditResortSearch("");
                            setEditResortDropdownOpen(true);
                          }}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  }
                  return (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={editResortSearch}
                        onChange={(e) => {
                          setEditResortSearch(e.target.value);
                          setEditResortDropdownOpen(true);
                        }}
                        onFocus={() => setEditResortDropdownOpen(true)}
                        placeholder="Buscar resort por nome, cidade ou estado..."
                        className="pl-9"
                      />
                    </div>
                  );
                })()}

                {editResortDropdownOpen && !editForm.resort_id && (() => {
                  const q = editResortSearch.toLowerCase();
                  const filtered = q ? resorts.filter(
                    (r) => r.name.toLowerCase().includes(q) || r.location.toLowerCase().includes(q) || r.state.toLowerCase().includes(q)
                  ) : resorts;
                  return (
                    <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-52 overflow-y-auto">
                      {filtered.length > 0 ? (
                        filtered.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              setEditForm({ ...editForm, resort_id: r.id });
                              setEditResortSearch("");
                              setEditResortDropdownOpen(false);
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
                        <div className="p-3 text-center">
                          <p className="text-sm text-muted-foreground">Nenhum resort encontrado.</p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{selectedCota?.cota_type === 'ingresso' ? 'Código / ID' : 'Nº da Unidade'}</Label>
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
            {selectedCota?.cota_type === 'hospedagem' && (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label>Quartos</Label>
                    <Input type="number" min="1" value={editForm.bedrooms} onChange={(e) => setEditForm({ ...editForm, bedrooms: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Hóspedes</Label>
                    <Input type="number" min="1" value={editForm.max_guests} onChange={(e) => setEditForm({ ...editForm, max_guests: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Qtd. Disponível</Label>
                    <Input type="number" min="1" value={editForm.available_quantity} onChange={(e) => setEditForm({ ...editForm, available_quantity: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-xl bg-secondary/40 border border-border/50">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Clock className="h-4 w-4 text-primary" />
                    Tipo de Locação
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { value: "diaria", label: "Diária", sub: "por dia" },
                      { value: "semana", label: "Semana", sub: "7 dias" },
                      { value: "quinzena", label: "Quinzena", sub: "15 dias" },
                      { value: "mes", label: "Mês", sub: "30 dias" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setEditForm({ ...editForm, rental_period: opt.value })}
                        className={cn(
                          "flex flex-col items-center py-3 px-2 rounded-xl border-2 transition-all duration-200 text-center",
                          editForm.rental_period === opt.value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border/50 text-muted-foreground hover:border-muted-foreground/50 hover:text-foreground"
                        )}
                      >
                        <span className="font-semibold text-sm">{opt.label}</span>
                        <span className="text-[10px] mt-0.5 opacity-70">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Define o tipo de período em que esta cota será comercializada no marketplace.
                  </p>
                </div>
              </>
            )}
            {selectedCota?.cota_type === 'ingresso' && (
              <div className="space-y-4 p-4 rounded-xl bg-accent/5 border border-accent/20">
                <div className="flex items-center gap-2 text-accent mb-1">
                  <Ticket className="h-4 w-4" />
                  <span className="text-sm font-bold">Detalhes do Ingresso</span>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Valor por acesso (R$)</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Ex: 150.00"
                    value={editForm.suggested_price}
                    onChange={(e) => setEditForm({ ...editForm, suggested_price: e.target.value })}
                    className="text-lg font-bold"
                  />
                  <p className="text-[11px] text-muted-foreground">Preço sugerido para cada acesso vendido no marketplace</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Acessos por mês</Label>
                    <Input type="number" min="1" value={editForm.monthly_access_limit} onChange={(e) => setEditForm({ ...editForm, monthly_access_limit: e.target.value })} />
                    <p className="text-[11px] text-muted-foreground">Quantas vezes o acesso pode ser usado por mês</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Pessoas por acesso</Label>
                    <Input type="number" min="1" value={editForm.max_guests} onChange={(e) => setEditForm({ ...editForm, max_guests: e.target.value })} />
                    <p className="text-[11px] text-muted-foreground">Quantas pessoas podem entrar em cada uso</p>
                  </div>
                </div>
                {/* Resumo visual */}
                <div className="rounded-xl bg-gradient-to-br from-accent/10 to-gold/10 border border-accent/20 p-4 space-y-3">
                  <p className="text-xs font-bold text-accent uppercase tracking-wider">Resumo do Ingresso</p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-card/80 rounded-lg p-2.5 border border-border/30">
                      <p className="text-lg font-bold text-foreground">
                        {editForm.suggested_price ? `R$ ${parseFloat(editForm.suggested_price).toFixed(2)}` : '—'}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">por acesso</p>
                    </div>
                    <div className="bg-card/80 rounded-lg p-2.5 border border-border/30">
                      <p className="text-lg font-bold text-foreground">{editForm.monthly_access_limit || '—'}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{parseInt(editForm.monthly_access_limit) === 1 ? 'acesso/mês' : 'acessos/mês'}</p>
                    </div>
                    <div className="bg-card/80 rounded-lg p-2.5 border border-border/30">
                      <p className="text-lg font-bold text-foreground">{editForm.max_guests || '—'}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{parseInt(editForm.max_guests) === 1 ? 'pessoa' : 'pessoas'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground text-center leading-relaxed">
                    Cada comprador terá direito a <strong className="text-foreground">{editForm.monthly_access_limit || '—'} {parseInt(editForm.monthly_access_limit) === 1 ? 'acesso' : 'acessos'}</strong> por mês, 
                    para até <strong className="text-foreground">{editForm.max_guests || '—'} {parseInt(editForm.max_guests) === 1 ? 'pessoa' : 'pessoas'}</strong> por entrada.
                  </p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Video className="h-4 w-4 text-accent" />
                Link do Tour Virtual (opcional)
              </Label>
              <Input
                value={editForm.virtual_tour_url}
                onChange={(e) => setEditForm({ ...editForm, virtual_tour_url: e.target.value })}
                placeholder="Ex: https://matterport.com/... ou https://youtu.be/..."
                type="url"
              />
              <p className="text-[11px] text-muted-foreground">Cole um link de Matterport, YouTube 360°, Google Tour ou qualquer tour virtual externo.</p>
            </div>
            <Button type="submit" variant="gold" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {selectedCota?.cota_type === 'ingresso' ? 'Ingresso' : 'Cota'}</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{selectedCota?.resorts?.name} - {selectedCota?.cota_type === 'ingresso' ? selectedCota?.unit_number : `Unidade ${selectedCota?.unit_number}`}</strong>? Esta ação não pode ser desfeita.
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

      {/* Dialog para adicionar/editar tour virtual */}
      <Dialog open={tourDialogOpen} onOpenChange={setTourDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Video className="h-5 w-5 text-accent" />
              Tour Virtual — {selectedCota?.resorts?.name}
            </DialogTitle>
          </DialogHeader>

          {/* Plan restriction info */}
          {(() => {
            const listing = selectedCota ? cotaListings[selectedCota.id] : null;
            const planName: string = listing?.listing_plans?.name || "basico";
            const r = getPlanRestrictions(planName);
            if (!r.tourAllowed) return null;
            const planLabels: Record<string, string> = { basico: "Básico", destaque: "Destaque", premium: "Premium" };
            const missingYoutube = !r.tourTypes.includes("youtube");
            return missingYoutube ? (
              <div className="flex items-start gap-2 text-xs text-muted-foreground bg-secondary/50 border border-border/40 rounded-lg px-3 py-2.5">
                <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>Plano <strong className="text-foreground">{planLabels[planName]}</strong>: YouTube disponível apenas no plano <strong className="text-foreground">Premium</strong>.</span>
              </div>
            ) : null;
          })()}

          {(() => {
            const listing = selectedCota ? cotaListings[selectedCota.id] : null;
            const planName: string = listing?.listing_plans?.name || "basico";
            const r = getPlanRestrictions(planName);
            const tabCount = r.tourTypes.length;
            return (
              <Tabs value={tourTab} onValueChange={(v) => setTourTab(v as any)} className="mt-2">
                <TabsList className={cn("w-full grid", tabCount === 3 ? "grid-cols-3" : "grid-cols-2")}>
                  {r.tourTypes.includes("link") && (
                    <TabsTrigger value="link" className="flex items-center gap-1.5 text-xs">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Link Externo
                    </TabsTrigger>
                  )}
                  {r.tourTypes.includes("youtube") && (
                    <TabsTrigger value="youtube" className="flex items-center gap-1.5 text-xs">
                      <Youtube className="h-3.5 w-3.5" />
                      YouTube
                    </TabsTrigger>
                  )}
                  {r.tourTypes.includes("photo360") && (
                    <TabsTrigger value="photo360" className="flex items-center gap-1.5 text-xs">
                      <Camera className="h-3.5 w-3.5" />
                      Foto 360°
                    </TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="link" className="space-y-3 mt-4">
                  <p className="text-sm text-muted-foreground">Cole o link de um tour profissional: <strong>Matterport</strong>, Google Tour Creator, Kuula, Roundme, etc.</p>
                  <div className="space-y-2">
                    <Label>URL do Tour</Label>
                    <Input value={tourUrl} onChange={(e) => setTourUrl(e.target.value)} placeholder="https://my.matterport.com/show/?m=..." type="url" />
                  </div>
                  {tourUrl && (
                    <div className="rounded-lg border border-border overflow-hidden aspect-video bg-muted">
                      <iframe src={tourUrl} className="w-full h-full" allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen" allowFullScreen title="Prévia" />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="youtube" className="space-y-3 mt-4">
                  <p className="text-sm text-muted-foreground">Cole o link de um vídeo do <strong>YouTube</strong> — funciona com vídeos normais, 360° e Shorts. Grave direto pelo smartphone!</p>
                  <div className="space-y-2">
                    <Label>Link do YouTube</Label>
                    <Input value={tourUrl} onChange={(e) => setTourUrl(e.target.value)} placeholder="https://youtu.be/... ou youtube.com/watch?v=..." type="url" />
                  </div>
                  {tourUrl && (() => {
                    const embedUrl = parseYouTubeUrl(tourUrl);
                    if (!embedUrl) return <p className="text-xs text-destructive">Link do YouTube inválido.</p>;
                    return (
                      <div className="rounded-lg border border-border overflow-hidden aspect-video bg-muted">
                        <iframe src={embedUrl} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="Prévia YouTube" />
                      </div>
                    );
                  })()}
                  <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-secondary/50 rounded-lg p-3">
                    <span className="text-base leading-none">📱</span>
                    <span>No celular: YouTube → Compartilhar → copie o link → cole aqui.</span>
                  </div>
                </TabsContent>

                <TabsContent value="photo360" className="space-y-3 mt-4">
                  <p className="text-sm text-muted-foreground">Envie uma foto panorâmica ou 360° tirada com câmera esférica ou o modo <strong>Panorâmica</strong> do smartphone.</p>
                  <input ref={tourPhotoInputRef} type="file" accept="image/*" className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file || !selectedCota) return;
                      if (!file.type.startsWith("image/")) { toast.error("Selecione uma imagem válida"); return; }
                      if (file.size > 20 * 1024 * 1024) { toast.error("A foto não pode exceder 20MB"); return; }
                      setUploadingTourPhoto(true);
                      const ext = file.name.split(".").pop();
                      const fileName = `${selectedCota.id}/tour360-${Date.now()}.${ext}`;
                      const { error: uploadErr } = await supabase.storage.from("cota-images").upload(fileName, file, { upsert: true });
                      if (uploadErr) {
                        toast.error("Erro ao enviar foto: " + uploadErr.message);
                      } else {
                        const { data: urlData } = supabase.storage.from("cota-images").getPublicUrl(fileName);
                        setTourPhotoUrl(urlData.publicUrl);
                        toast.success("Foto 360° carregada!");
                      }
                      setUploadingTourPhoto(false);
                      if (tourPhotoInputRef.current) tourPhotoInputRef.current.value = "";
                    }}
                  />
                  <Button type="button" variant="outline" className="w-full gap-2"
                    onClick={() => tourPhotoInputRef.current?.click()} disabled={uploadingTourPhoto}>
                    {uploadingTourPhoto ? <><Loader2 className="h-4 w-4 animate-spin" />Enviando...</> : <><Camera className="h-4 w-4" />Selecionar foto do dispositivo</>}
                  </Button>
                  {tourPhotoUrl && (
                    <div className="rounded-lg overflow-hidden border border-border aspect-video bg-muted relative">
                      <img src={tourPhotoUrl} alt="Foto 360°" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center bg-foreground/40">
                        <span className="text-background text-xs font-semibold bg-foreground/60 px-3 py-1.5 rounded-full">Viewer 360° ativo no anúncio</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-secondary/50 rounded-lg p-3">
                    <span className="text-base leading-none">📷</span>
                    <span>Use câmera 360° (Insta360, Ricoh Theta) ou ative o modo <strong>Panorâmica</strong> no iPhone/Android.</span>
                  </div>
                </TabsContent>
              </Tabs>
            );
          })()}

          <div className="flex gap-2 pt-2 border-t border-border mt-2">
            {(tourUrl || tourPhotoUrl) && (
              <Button variant="outline" className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/5"
                onClick={() => { setTourUrl(""); setTourPhotoUrl(""); }}>
                Remover Tour
              </Button>
            )}
            <Button variant="gold" className="flex-1" onClick={handleSaveTourUrl}>Salvar Tour</Button>
          </div>
        </DialogContent>
      </Dialog>


      <Dialog open={!!successCota} onOpenChange={() => setSuccessCota(null)}>
        <DialogContent className="max-w-sm text-center">
          <div className="py-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center mx-auto">
              {successCota?.cota_type === 'ingresso' ? (
                <Ticket className="h-8 w-8 text-accent" />
              ) : (
                <Hotel className="h-8 w-8 text-accent" />
              )}
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-foreground">
                {successCota?.cota_type === 'ingresso' ? 'Ingresso' : 'Cota'} cadastrad{successCota?.cota_type === 'ingresso' ? 'o' : 'a'}!
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Para que {successCota?.cota_type === 'ingresso' ? 'o ingresso' : 'a cota'} apareça no marketplace, você precisa <strong>criar um anúncio</strong> que será enviado para aprovação do admin.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                variant="gold"
                className="w-full gap-2"
                onClick={() => {
                  const cotaId = successCota?.id;
                  setSuccessCota(null);
                  navigate(`/dashboard/novo-anuncio?cota_id=${cotaId}`);
                }}
              >
                <Megaphone className="h-4 w-4" />
                Criar Anúncio Agora
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setSuccessCota(null)}
              >
                Depois
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default CotasPage;
