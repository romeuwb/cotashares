import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";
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

  // Show mock data if no listings
  const showMock = !loading && filtered.length === 0;
  const mockData = [
    { image: resort1, title: "Suíte Premium Frente Mar", resort: "Beach Park Living", location: "Aquiraz, CE", tier: "diamante" as const, type: "aluguel" as const, price: "R$ 3.200", guests: 6, bedrooms: 2, rating: 4.9 },
    { image: resort2, title: "Chalé Montanha Encantada", resort: "Campos do Jordão Resort", location: "Campos do Jordão, SP", tier: "ouro" as const, type: "venda" as const, price: "R$ 85.000", guests: 4, bedrooms: 1, rating: 4.7 },
    { image: resort3, title: "Flat Skyline Deluxe", resort: "Wyndham São Paulo", location: "São Paulo, SP", tier: "prata" as const, type: "aluguel" as const, price: "R$ 1.800", guests: 2, bedrooms: 1, rating: 4.5 },
    { image: resort1, title: "Villa Tropical Paradise", resort: "Costão do Santinho", location: "Florianópolis, SC", tier: "diamante" as const, type: "venda" as const, price: "R$ 120.000", guests: 8, bedrooms: 3, rating: 4.8 },
    { image: resort2, title: "Loft Serrano Premium", resort: "Hot Springs Resort", location: "Caldas Novas, GO", tier: "ouro" as const, type: "aluguel" as const, price: "R$ 2.400", guests: 4, bedrooms: 2, rating: 4.6 },
    { image: resort3, title: "Penthouse Vista Mar", resort: "Salinas Maragogi", location: "Maragogi, AL", tier: "diamante" as const, type: "venda" as const, price: "R$ 150.000", guests: 6, bedrooms: 2, rating: 4.9 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-20 pb-16">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">Explorar Cotas</h1>
            <p className="text-muted-foreground">Encontre a cota perfeita para suas férias ou investimento</p>
          </motion.div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por resort ou localização..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="aluguel">Aluguel</SelectItem>
                <SelectItem value="venda">Venda</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Listings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {showMock
              ? mockData.map((item, i) => <PropertyCard key={i} {...item} index={i} />)
              : filtered.map((listing, i) => (
                  <PropertyCard
                    key={listing.id}
                    image={resortImages[i % 3]}
                    title={listing.cotas?.unit_number || "Unidade"}
                    resort={listing.cotas?.resorts?.name || "Resort"}
                    location={`${listing.cotas?.resorts?.location || ""}, ${listing.cotas?.resorts?.state || ""}`}
                    tier={listing.cotas?.tier || "prata"}
                    type={listing.type}
                    price={`R$ ${Number(listing.price).toLocaleString("pt-BR")}`}
                    guests={listing.cotas?.max_guests || 2}
                    bedrooms={listing.cotas?.bedrooms || 1}
                    rating={4.5}
                    index={i}
                  />
                ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MarketplacePage;
