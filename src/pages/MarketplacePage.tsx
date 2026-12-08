import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, Navigation, Ticket, Hotel, Tag, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import resort1 from "@/assets/resort-1.jpg";
import resort2 from "@/assets/resort-2.jpg";
import resort3 from "@/assets/resort-3.jpg";

const resortImages = [resort1, resort2, resort3];

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const MarketplacePage = () => {
  const [searchParams] = useSearchParams();
  const [listings, setListings] = useState<any[]>([]);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [typeFilter, setTypeFilter] = useState(searchParams.get("tipo") || "todos");
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");

  useEffect(() => {
    setLocationStatus("loading");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationStatus("granted");
        },
        () => setLocationStatus("denied"),
        { timeout: 8000 }
      );
    } else {
      setLocationStatus("denied");
    }
  }, []);

  useEffect(() => {
    const fetchListings = async () => {
      let query = supabase
        .from("listings")
        .select("*, cotas(*, resorts(*), cota_images(*)), listing_plans(*)")
        .eq("status", "aprovado")
        .eq("is_active", true);

      if (typeFilter !== "todos") {
        query = query.eq("type", typeFilter as "aluguel" | "venda" | "ingresso");
      }

      const { data } = await query.order("created_at", { ascending: false });
      
      const sorted = (data || []).sort((a: any, b: any) => {
        const now = new Date().toISOString();
        const aBoosted = a.boost_end && a.boost_end > now ? (a.listing_plans?.sort_priority || 0) : 0;
        const bBoosted = b.boost_end && b.boost_end > now ? (b.listing_plans?.sort_priority || 0) : 0;
        return bBoosted - aBoosted;
      });
      
      setListings(sorted);
      setLoading(false);
    };
    fetchListings();
  }, [typeFilter]);

  const filtered = listings.filter((l) => {
    const name = l.cotas?.resorts?.name?.toLowerCase() || "";
    const loc = l.cotas?.resorts?.location?.toLowerCase() || "";
    const s = search.toLowerCase();
    return name.includes(s) || loc.includes(s);
  });

  const showMock = !loading && filtered.length === 0;
  const mockData = [
    { image: resort1, title: "Suíte Premium Frente Mar", resort: "Beach Park Living", location: "Aquiraz, CE", tier: "diamante" as const, type: "aluguel" as const, price: "R$ 3.200", guests: 6, bedrooms: 2, rating: 4.9, lat: -3.831, lng: -38.393 },
    { image: resort2, title: "Chalé Montanha Encantada", resort: "Campos do Jordão Resort", location: "Campos do Jordão, SP", tier: "ouro" as const, type: "venda" as const, price: "R$ 85.000", guests: 4, bedrooms: 1, rating: 4.7, lat: -22.739, lng: -45.591 },
    { image: resort3, title: "Flat Skyline Deluxe", resort: "Wyndham São Paulo", location: "São Paulo, SP", tier: "prata" as const, type: "aluguel" as const, price: "R$ 1.800", guests: 2, bedrooms: 1, rating: 4.5, lat: -23.550, lng: -46.633 },
    { image: resort1, title: "Ingresso Parque Aquático", resort: "Thermas dos Laranjais", location: "Olímpia, SP", tier: "ouro" as const, type: "ingresso" as const, price: "R$ 120", guests: 2, bedrooms: 0, rating: 4.8, lat: -20.737, lng: -48.911, quantity: 4 },
    { image: resort2, title: "Villa Tropical Paradise", resort: "Costão do Santinho", location: "Florianópolis, SC", tier: "diamante" as const, type: "venda" as const, price: "R$ 120.000", guests: 8, bedrooms: 3, rating: 4.8, lat: -27.463, lng: -48.393 },
    { image: resort3, title: "Acesso Clube de Lazer", resort: "Hot Springs Resort", location: "Caldas Novas, GO", tier: "prata" as const, type: "ingresso" as const, price: "R$ 80", guests: 4, bedrooms: 0, rating: 4.6, lat: -17.742, lng: -48.625, quantity: 2 },
    { image: resort1, title: "Loft Serrano Premium", resort: "Serra Park Hotel", location: "Gramado, RS", tier: "ouro" as const, type: "aluguel" as const, price: "R$ 2.600", guests: 4, bedrooms: 2, rating: 4.7, lat: -29.374, lng: -50.876 },
    { image: resort2, title: "Penthouse Vista Mar", resort: "Salinas Maragogi", location: "Maragogi, AL", tier: "diamante" as const, type: "venda" as const, price: "R$ 150.000", guests: 6, bedrooms: 2, rating: 4.9, lat: -9.012, lng: -35.222 },
    { image: resort3, title: "Day Use Piscinas Naturais", resort: "Eco Resort Praia do Forte", location: "Mata de São João, BA", tier: "prata" as const, type: "ingresso" as const, price: "R$ 95", guests: 2, bedrooms: 0, rating: 4.5, lat: -12.572, lng: -38.004, quantity: 6 },
  ];

  const mapItem = (listing: any, i: number) => {
    const images = listing.cotas?.cota_images || [];
    const primaryImage = images.find((img: any) => img.is_primary)?.image_url || images[0]?.image_url || resortImages[i % 3];
    return {
      id: listing.id,
      image: primaryImage,
      title: listing.cotas?.unit_number || "Unidade",
      resort: listing.cotas?.resorts?.name || "Resort",
      location: `${listing.cotas?.resorts?.location || ""}, ${listing.cotas?.resorts?.state || ""}`,
      tier: listing.cotas?.tier || "prata",
      type: listing.type,
      price: `R$ ${Number(listing.price).toLocaleString("pt-BR")}`,
      guests: listing.cotas?.max_guests || 2,
      bedrooms: listing.cotas?.bedrooms || 1,
      rating: 4.5,
      lat: listing.cotas?.resorts?.latitude,
      lng: listing.cotas?.resorts?.longitude,
      boostPlan: listing.listing_plans?.name || null,
      quantity: listing.quantity,
      hasVirtualTour: !!listing.cotas?.virtual_tour_url,
      rentalPeriod: listing.rental_period || "semana",
    };
  };

  const rawDisplayData = showMock ? mockData : filtered.map(mapItem);

  const displayData = userLocation
    ? [...rawDisplayData].sort((a, b) => {
        const distA = a.lat && a.lng ? haversineDistance(userLocation.lat, userLocation.lng, a.lat, a.lng) : Infinity;
        const distB = b.lat && b.lng ? haversineDistance(userLocation.lat, userLocation.lng, b.lat, b.lng) : Infinity;
        return distA - distB;
      })
    : rawDisplayData;

  const getDistanceLabel = (lat?: number, lng?: number) => {
    if (!userLocation || !lat || !lng) return null;
    const dist = haversineDistance(userLocation.lat, userLocation.lng, lat, lng);
    return dist < 1 ? "< 1 km" : `${Math.round(dist)} km`;
  };

  const typeCounts = {
    todos: displayData.length,
    aluguel: displayData.filter(d => d.type === "aluguel").length,
    venda: displayData.filter(d => d.type === "venda").length,
    ingresso: displayData.filter(d => d.type === "ingresso").length,
  };

  const filterTabs = [
    { key: "todos", label: "Todos", icon: LayoutGrid },
    { key: "aluguel", label: "Hospedagem", icon: Hotel },
    { key: "venda", label: "Venda", icon: Tag },
    { key: "ingresso", label: "Ingressos", icon: Ticket },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Sticky search + filters bar — inspired by Airbnb */}
      <div className="pt-16 sticky top-0 z-30 bg-background border-b border-border">
        <div className="container py-4">
          {/* Search */}
          <div className="max-w-xl mx-auto mb-4">
            <h1 className="font-display text-2xl font-bold text-foreground text-center mb-4">Explorar oportunidades</h1>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Buscar destino, resort ou cidade"
                placeholder="Buscar destino, resort ou cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-11 h-12 rounded-full bg-secondary border-border/50 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30 focus:border-accent/50 shadow-sm"
              />
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center justify-center gap-2 sm:gap-6 overflow-x-auto pb-1" aria-label="Tipo de anúncio">
            {filterTabs.map(({ key, label, icon: Icon }) => (
              <Button
                variant="ghost"
                aria-pressed={typeFilter === key}
                key={key}
                onClick={() => setTypeFilter(key)}
                className={cn(
                  "flex h-auto min-h-14 shrink-0 flex-col items-center gap-1 rounded-none px-2 py-2 text-xs font-medium transition-colors border-b-2 whitespace-nowrap hover:bg-secondary hover:text-foreground",
                  typeFilter === key
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <main className="pb-16">
        <div className="container pt-6">
          {/* Info bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
              {loading ? "Buscando oportunidades..." : <>
              <span className="font-semibold text-foreground">{displayData.length}</span> {displayData.length === 1 ? "resultado" : "resultados"} encontrados
              </>}
            </p>
            <div className="flex items-center gap-3">
              {locationStatus === "granted" && (
                <p className="text-xs text-accent flex items-center gap-1">
                  <Navigation className="h-3 w-3" />
                  Ordenado por proximidade
                </p>
              )}
            </div>
          </div>

          {/* Mock banner */}
          {showMock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6 p-4 rounded-xl bg-accent/5 border border-accent/20 text-center"
            >
              <p className="text-sm text-muted-foreground">
                ✨ Exemplos de anúncios. Anúncios reais aparecerão quando aprovados.
              </p>
            </motion.div>
          )}

          {/* Grid — 4 columns on large screens like Airbnb */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {loading && Array.from({ length: 8 }, (_, i) => (
              <div key={`loading-${i}`} className="space-y-3" aria-hidden="true">
                <Skeleton className="aspect-[4/3] rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
            {displayData.map((item, i) => {
              const distLabel = getDistanceLabel((item as any).lat, (item as any).lng);
              return (
                <div key={i} className="relative">
                  {distLabel && (
                    <div className="absolute top-3 left-3 z-30 bg-card/90 backdrop-blur-sm text-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                      <Navigation className="h-2.5 w-2.5" />
                      {distLabel}
                    </div>
                  )}
                  <PropertyCard {...(item as any)} index={i} />
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MarketplacePage;
