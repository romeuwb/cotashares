import { useState, useEffect, lazy, Suspense } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, BedDouble, Users, Star, ChevronLeft, ChevronRight, Shield, Calendar, MessageSquare, Send, Video, ExternalLink, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import resort1 from "@/assets/resort-1.jpg";

const tierLabels = { diamante: "Diamante", ouro: "Ouro", prata: "Prata" };
const typeLabels = { aluguel: "Aluguel Temporada", venda: "Venda de Cota", ingresso: "Ingresso / Acesso" };

const AnuncioDetalhePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [proposalAmount, setProposalAmount] = useState("");
  const [proposalMessage, setProposalMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      if (!id) return;
      const { data } = await supabase
        .from("listings")
        .select("*, cotas(*, resorts(*), cota_images(*)), listing_plans(*)")
        .eq("id", id)
        .single();
      setListing(data);
      if (data) setProposalAmount(String(data.price));
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 container flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 container flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">Anúncio não encontrado.</p>
          <Button variant="outline" onClick={() => navigate("/marketplace")}>Voltar ao Marketplace</Button>
        </div>
      </div>
    );
  }

  const cota = listing.cotas;
  const resort = cota?.resorts;
  const images = (cota?.cota_images || []).sort((a: any, b: any) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0));
  const imageUrls = images.length > 0 ? images.map((img: any) => img.image_url) : [resort1];
  const isSeller = user?.id === listing.seller_id;

  const handleSubmitProposal = async () => {
    if (!user) {
      toast.error("Faça login para enviar uma proposta");
      navigate("/auth");
      return;
    }
    if (isSeller) {
      toast.error("Você não pode fazer proposta no próprio anúncio");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("proposals").insert({
        listing_id: listing.id,
        buyer_id: user.id,
        seller_id: listing.seller_id,
        amount: Number(proposalAmount),
        message: proposalMessage || null,
      });
      if (error) throw error;
      toast.success("Proposta enviada com sucesso!");
      setProposalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Erro ao enviar proposta");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-16 pb-16">
        <div className="container max-w-5xl pt-6">
          {/* Back */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ChevronLeft className="h-4 w-4" /> Voltar
          </button>

          {/* Image Gallery */}
          <div className="relative aspect-[16/9] md:aspect-[2/1] rounded-2xl overflow-hidden mb-6 bg-muted">
            <img
              src={imageUrls[currentImage]}
              alt={cota?.unit_number}
              className="w-full h-full object-cover"
            />
            {imageUrls.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentImage((p) => (p - 1 + imageUrls.length) % imageUrls.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card shadow-md transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCurrentImage((p) => (p + 1) % imageUrls.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card shadow-md transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {imageUrls.map((_: string, i: number) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImage(i)}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        i === currentImage ? "bg-white w-4" : "bg-white/50"
                      )}
                    />
                  ))}
                </div>
              </>
            )}
            {/* Type badge */}
            <Badge className="absolute top-4 left-4 bg-card/90 text-foreground backdrop-blur-sm border-0 shadow-sm">
              {typeLabels[listing.type as keyof typeof typeLabels]}
            </Badge>

            {/* Virtual Tour badge */}
            {cota?.virtual_tour_url && (
              <button
                onClick={() => setTourOpen(true)}
                className="absolute top-4 right-4 flex items-center gap-1.5 bg-primary/90 hover:bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-full shadow-md backdrop-blur-sm transition-colors"
              >
                <Video className="h-3.5 w-3.5" />
                Tour Virtual 360°
              </button>
            )}
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left - Details */}
            <div className="md:col-span-2 space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{resort?.name}</h1>
                <p className="text-muted-foreground mt-1">{cota?.unit_number}</p>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {resort?.location}, {resort?.state}
                </div>
              </div>

              {/* Features */}
              {listing.type !== "ingresso" && (
                <div className="flex flex-wrap gap-4 py-4 border-y border-border">
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-5 w-5 text-primary" />
                    <span className="text-sm">{cota?.bedrooms} quartos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span className="text-sm">{cota?.max_guests} hóspedes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-accent" />
                    <span className="text-sm font-medium">{tierLabels[cota?.tier as keyof typeof tierLabels]}</span>
                  </div>
                </div>
              )}

              {/* Description */}
              {(listing.description || cota?.description) && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2">Descrição</h2>
                  <p className="text-muted-foreground leading-relaxed">{listing.description || cota?.description}</p>
                </div>
              )}

              {/* Week info */}
              {listing.type === "aluguel" && (listing.week_start || listing.week_end) && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Período: {listing.week_start} a {listing.week_end}</span>
                </div>
              )}

              {/* Access info for tickets */}
              {listing.type === "ingresso" && listing.access_description && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2">Detalhes do Acesso</h2>
                  <p className="text-muted-foreground leading-relaxed">{listing.access_description}</p>
                  {listing.quantity && (
                    <Badge variant="secondary" className="mt-2">{listing.quantity} disponíveis</Badge>
                  )}
                </div>
              )}

              {/* Resort info */}
              {resort?.description && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-2">Sobre o Resort</h2>
                  <p className="text-muted-foreground leading-relaxed">{resort.description}</p>
                </div>
              )}
            </div>

            {/* Right - Action Card */}
            <div>
              <Card className="sticky top-20 shadow-lg border-border">
                <CardContent className="p-6 space-y-4">
                  <div>
                    <p className="text-3xl font-bold text-foreground">
                      R$ {Number(listing.price).toLocaleString("pt-BR")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {listing.type === "aluguel" ? "/semana" : listing.type === "ingresso" ? "/acesso" : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    Transação protegida pela plataforma
                  </div>

                  {isSeller ? (
                    <p className="text-sm text-muted-foreground text-center py-2">Este é seu anúncio</p>
                  ) : (
                    <Dialog open={proposalOpen} onOpenChange={setProposalOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          {listing.type === "aluguel" ? "Reservar" : listing.type === "venda" ? "Fazer Proposta" : "Comprar Ingresso"}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Enviar Proposta</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                          <div>
                            <label className="text-sm font-medium text-foreground">Valor da proposta (R$)</label>
                            <Input
                              type="number"
                              value={proposalAmount}
                              onChange={(e) => setProposalAmount(e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">Mensagem (opcional)</label>
                            <Textarea
                              value={proposalMessage}
                              onChange={(e) => setProposalMessage(e.target.value)}
                              placeholder="Olá, tenho interesse..."
                              className="mt-1"
                            />
                          </div>
                          <Button
                            onClick={handleSubmitProposal}
                            disabled={submitting || !proposalAmount}
                            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          >
                            <Send className="h-4 w-4 mr-2" />
                            {submitting ? "Enviando..." : "Enviar Proposta"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Virtual Tour Modal */}
      {tourOpen && (cota?.virtual_tour_url || cota?.virtual_tour_photo_url) && (
        <div className="fixed inset-0 z-[100] bg-foreground/90 flex flex-col items-center justify-center p-4" onClick={() => setTourOpen(false)}>
          <div className="w-full max-w-4xl bg-card rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-accent" />
                <span className="font-semibold text-sm text-foreground">Tour Virtual — {resort?.name}</span>
              </div>
              <button onClick={() => setTourOpen(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-muted">
              {cota?.virtual_tour_type === "photo360" && cota?.virtual_tour_photo_url ? (
                <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">Carregando viewer 360°...</div>}>
                  {(() => {
                    const PhotoSphere360 = lazy(() => import("@/components/PhotoSphere360"));
                    return <PhotoSphere360 imageUrl={cota.virtual_tour_photo_url} className="w-full h-full" />;
                  })()}
                </Suspense>
              ) : cota?.virtual_tour_type === "youtube" && cota?.virtual_tour_url ? (
                (() => {
                  const { parseYouTubeUrl } = require("@/lib/youtubeUtils");
                  const embedUrl = parseYouTubeUrl(cota.virtual_tour_url);
                  return embedUrl ? (
                    <iframe src={embedUrl} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="Tour YouTube" />
                  ) : null;
                })()
              ) : (
                <iframe src={cota?.virtual_tour_url} className="w-full h-full" allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen" allowFullScreen title="Tour Virtual" />
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default AnuncioDetalhePage;
        <div className="fixed inset-0 z-[100] bg-foreground/90 flex flex-col items-center justify-center p-4" onClick={() => setTourOpen(false)}>
          <div className="w-full max-w-4xl bg-card rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-accent" />
                <span className="font-semibold text-sm text-foreground">Tour Virtual — {resort?.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <a href={cota.virtual_tour_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Abrir em nova aba
                </a>
                <button onClick={() => setTourOpen(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="aspect-video w-full bg-muted">
              <iframe
                src={cota.virtual_tour_url}
                className="w-full h-full"
                allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
                allowFullScreen
                title="Tour Virtual"
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default AnuncioDetalhePage;
