import { motion } from "framer-motion";
import PropertyCard from "./PropertyCard";
import resort1 from "@/assets/resort-1.jpg";
import resort2 from "@/assets/resort-2.jpg";
import resort3 from "@/assets/resort-3.jpg";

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
  {
    image: resort1,
    title: "Villa Tropical Paradise",
    resort: "Costão do Santinho",
    location: "Florianópolis, SC",
    tier: "diamante" as const,
    type: "venda" as const,
    price: "R$ 120.000",
    guests: 8,
    bedrooms: 3,
    rating: 4.8,
  },
  {
    image: resort2,
    title: "Loft Serrano Premium",
    resort: "Hot Springs Resort",
    location: "Caldas Novas, GO",
    tier: "ouro" as const,
    type: "aluguel" as const,
    price: "R$ 2.400",
    guests: 4,
    bedrooms: 2,
    rating: 4.6,
  },
  {
    image: resort3,
    title: "Penthouse Vista Mar",
    resort: "Salinas Maragogi",
    location: "Maragogi, AL",
    tier: "diamante" as const,
    type: "venda" as const,
    price: "R$ 150.000",
    guests: 6,
    bedrooms: 2,
    rating: 4.9,
  },
];

const FeaturedListings = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockListings.map((listing, i) => (
            <PropertyCard key={i} {...listing} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;
