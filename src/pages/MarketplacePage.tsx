import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, MapPin, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import resort1 from "@/assets/resort-1.jpg";
import resort2 from "@/assets/resort-2.jpg";
import resort3 from "@/assets/resort-3.jpg";

const resortImages = [resort1, resort2, resort3];

const MarketplacePage = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      let query = supabase
        .from("listings")
        .select("*, cotas(*, resorts(*))")
        .eq("status", "aprovado")
        .eq("is_active", true);

      if (typeFilter !== "todos") {
        query = query.eq("type", typeFilter as "aluguel" | "venda");
      }

      const { data } = await query.order("created_at", { ascending: false });
      setListings(data || []);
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
    { image: resort1, title: "Suíte Premium Frente Mar", resort: "Beach Park Living", location: "Aquiraz, CE", tier: "diamante" as const, type: "aluguel" as const, price: "R$ 3.200", guests: 6, bedrooms: 2, rating: 4.9 },
    { image: resort2, title: "Chalé Montanha Encantada", resort: "Campos do Jordão Resort", location: "Campos do Jordão, SP", tier: "ouro" as const, type: "venda" as const, price: "R$ 85.000", guests: 4, bedrooms: 1, rating: 4.7 },
    { image: resort3, title: "Flat Skyline Deluxe", resort: "Wyndham São Paulo", location: "São Paulo, SP", tier: "prata" as const, type: "aluguel" as const, price: "R$ 1.800", guests: 2, bedrooms: 1, rating: 4.5 },
    { image: resort1, title: "Villa Tropical Paradise", resort: "Costão do Santinho", location: "Florianópolis, SC", tier: "diamante" as const, type: "venda" as const, price: "R$ 120.000", guests: 8, bedrooms: 3, rating: 4.8 },
    { image: resort2, title: "Loft Serrano Premium", resort: "Hot Springs Resort", location: "Caldas Novas, GO", tier: "ouro" as const, type: "aluguel" as const, price: "R$ 2.400", guests: 4, bedrooms: 2, rating: 4.6 },
    { image: resort3, title: "Penthouse Vista Mar", resort: "Salinas Maragogi", location: "Maragogi, AL", tier: "diamante" as const, type: "venda" as const, price: "R$ 150.000", guests: 6, bedrooms: 2, rating: 4.9 },
  ];

  const displayData = showMock ? mockData : filtered.map((listing, i) => ({
    image: resortImages[i % 3],
    title: listing.cotas?.unit_number || "Unidade",
    resort: listing.cotas?.resorts?.name || "Resort",
    location: `${listing.cotas?.resorts?.location || ""}, ${listing.cotas?.resorts?.state || ""}`,
    tier: listing.cotas?.tier || "prata",
    type: listing.type,
    price: `R$ ${Number(listing.price).toLocaleString("pt-BR")}`,
    guests: listing.cotas?.max_guests || 2,
    bedrooms: listing.cotas?.bedrooms || 1,
    rating: 4.5,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Premium Header */}
      <section className="relative pt-16">
        <div className="bg-gradient-navy py-16 md:py-20">
          <div className="container relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-2xl mx-auto"
            >
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 mb-5 text-xs font-semibold tracking-wider uppercase rounded-full border border-gold/30 text-gold bg-gold/10 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Oportunidades Exclusivas
              </span>
              <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground mb-4 leading-tight">
                Explorar <span className="text-gradient-gold">Cotas</span>
              </h1>
              <p className="text-primary-foreground/70 text-base md:text-lg max-w-lg mx-auto">
                Encontre a cota perfeita para suas férias ou investimento nos melhores resorts do Brasil
              </p>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-10 max-w-3xl mx-auto"
            >
              <div className="bg-card/95 backdrop-blur-md rounded-xl shadow-premium p-3 md:p-4 border border-border/30">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
                    <Input
                      placeholder="Buscar por resort ou localização..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-11 h-12 bg-secondary border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:ring-accent/30 focus:border-accent/50"
                    />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-[180px] h-12 bg-secondary border-border/50 rounded-lg">
                      <SlidersHorizontal className="h-4 w-4 mr-2 text-accent" />
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="aluguel">Aluguel</SelectItem>
                      <SelectItem value="venda">Venda</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      {/* Results info */}
      <main className="pb-16">
        <div className="container">
          <div className="flex items-center justify-between py-6 md:py-8">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <span className="font-medium text-foreground">{displayData.length}</span> cotas disponíveis
            </p>
          </div>

          {/* Listings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {displayData.map((item, i) => (
              <PropertyCard key={i} {...(item as any)} index={i} />
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MarketplacePage;
