import { Card3D } from "@/components/fx/Card3D";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import PropertyCard from "./PropertyCard";
import resort1 from "@/assets/resort-1.jpg";
import resort2 from "@/assets/resort-2.jpg";
import resort3 from "@/assets/resort-3.jpg";

const resortImages = [resort1, resort2, resort3];

const mockListings = [
  {
    image: resort1,
    title: "Suíte Premium Frente Mar",
    resort: "Beach Park Living",
    location: "Aquiraz, CE",
    tier: "diamante" as const,
    type: "aluguel" as const,
    price: "R$ 3.200",
    guests: 6,
    bedrooms: 2,
    rating: 4.9,
  },
  {
    image: resort2,
    title: "Chalé Montanha Encantada",
    resort: "Campos do Jordão Resort",
    location: "Campos do Jordão, SP",
    tier: "ouro" as const,
    type: "venda" as const,
    price: "R$ 85.000",
    guests: 4,
    bedrooms: 1,
    rating: 4.7,
  },
  {
    image: resort3,
    title: "Flat Skyline Deluxe",
    resort: "Wyndham São Paulo",
    location: "São Paulo, SP",
    tier: "prata" as const,
    type: "aluguel" as const,
    price: "R$ 1.800",
    guests: 2,
    bedrooms: 1,
    rating: 4.5,
  },
];

const FeaturedListings = () => {
  const [realListings, setRealListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      const { data } = await supabase
        .from("listings")
        .select("*, cotas(*, resorts(*), cota_images(*)), listing_plans(*)")
        .eq("status", "aprovado")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(6);

      if (data && data.length > 0) {
        const mapped = data.map((listing: any, i: number) => {
          const images = listing.cotas?.cota_images || [];
          const primaryImage = images.find((img: any) => img.is_primary)?.image_url || images[0]?.image_url || resortImages[i % 3];
          return {
            id: listing.id,
            image: primaryImage,
            images: [...images].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary)).map((img: any) => img.image_url).filter(Boolean),
            title: listing.cotas?.cota_type === "ingresso"
              ? listing.cotas?.unit_number
              : `Unidade ${listing.cotas?.unit_number}`,
            resort: listing.cotas?.resorts?.name || "Resort",
            location: `${listing.cotas?.resorts?.location || ""}, ${listing.cotas?.resorts?.state || ""}`,
            tier: listing.cotas?.tier || "prata",
            type: listing.type,
            price: `R$ ${Number(listing.price).toLocaleString("pt-BR")}`,
            guests: listing.cotas?.max_guests || 2,
            bedrooms: listing.cotas?.bedrooms || 1,
            rating: 4.5,
            quantity: listing.quantity,
            rentalPeriod: listing.rental_period || "semana",
          };
        });
        setRealListings(mapped);
      }
      setLoading(false);
    };
    fetchListings();
  }, []);

  const displayData = realListings.length > 0 ? realListings : mockListings;
  const isShowingMock = realListings.length === 0 && !loading;

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          className="text-center mb-12"
        >
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase text-accent bg-accent/10 rounded-full mb-4">
            Destaques
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Oportunidades em Destaque
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            As melhores cotas e semanas disponíveis nos resorts mais desejados do Brasil
          </p>
        </motion.div>

        {isShowingMock && (
          <div className="mb-6 p-3 rounded-xl bg-accent/5 border border-accent/20 text-center">
            <p className="text-xs text-muted-foreground">
              ✨ Exemplos ilustrativos — anúncios reais aparecerão aqui quando aprovados
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayData.map((listing, i) => (
            <Card3D key={i} intensity={8}><PropertyCard {...listing} index={i} /></Card3D>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;
