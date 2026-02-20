import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, MapPin, Navigation, Ticket, Hotel, Tag } from "lucide-react";
import { motion } from "framer-motion";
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-16">
        <div className="bg-gradient-navy py-10 md:py-14">
          <div className="container relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center max-w-2xl mx-auto mb-8"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-2 leading-tight">
                Explorar <span className="text-gradient-gold">Oportunidades</span>
              </h1>
              <p className="text-primary-foreground/60 text-sm md:text-base max-w-lg mx-auto">
                Hospedagens, cotas e ingressos nos melhores resorts e parques do Brasil
              </p>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-card/95 backdrop-blur-md rounded-2xl shadow-premium p-3 border border-border/20">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
                    <Input
                      placeholder="Buscar por resort, cidade ou estado..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10 h-12 bg-secondary/50 border-border/30 rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-accent/30 focus:border-accent/50"
                    />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-[180px] h-12 bg-secondary/50 border-border/30 rounded-xl">
                      <SlidersHorizontal className="h-4 w-4 mr-2 text-accent" />
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos os tipos</SelectItem>
                      <SelectItem value="aluguel">🏨 Aluguel</SelectItem>
                      <SelectItem value="venda">🏷️ Venda</SelectItem>
                      <SelectItem value="ingresso">🎟️ Ingresso / Acesso</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Decorative */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-accent/5 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      {/* Filter pills + results */}
      <main className="pb-16">
        <div className="container">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-6 md:py-8 gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { key: "todos", label: "Todos", icon: null },
                { key: "aluguel", label: "Hospedagem", icon: Hotel },
                { key: "venda", label: "Venda", icon: Tag },
                { key: "ingresso", label: "Ingressos", icon: Ticket },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setTypeFilter(key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    typeFilter === key
                      ? "bg-accent text-accent-foreground shadow-gold"
                      : "bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {Icon && <Icon className="h-3 w-3" />}
                  {label}
                  <span className="ml-0.5 opacity-70">{typeCounts[key as keyof typeof typeCounts]}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {locationStatus === "granted" && (
                <p className="text-xs text-accent flex items-center gap-1">
                  <Navigation className="h-3 w-3" />
                  Por proximidade
                </p>
              )}
              {locationStatus === "denied" && (
                <p className="text-xs text-muted-foreground">
                  Ative localização para ordenar por distância
                </p>
              )}
            </div>
          </div>

          {/* Show mock banner */}
          {showMock && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-6 p-4 rounded-xl bg-accent/5 border border-accent/20 text-center"
            >
              <p className="text-sm text-muted-foreground">
                ✨ Estes são exemplos de como os anúncios aparecem no marketplace. Anúncios reais aparecerão aqui quando aprovados.
              </p>
            </motion.div>
          )}

          {/* Listings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayData.map((item, i) => {
              const distLabel = getDistanceLabel((item as any).lat, (item as any).lng);
              return (
                <div key={i} className="relative">
                  {distLabel && (
                    <div className="absolute top-3 left-3 z-20 bg-primary/80 backdrop-blur-sm text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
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
