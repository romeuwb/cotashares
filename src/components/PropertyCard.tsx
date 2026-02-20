import { motion } from "framer-motion";
import { MapPin, Star, BedDouble, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PropertyCardProps {
  image: string;
  title: string;
  resort: string;
  location: string;
  tier: "diamante" | "ouro" | "prata";
  type: "aluguel" | "venda";
  price: string;
  guests: number;
  bedrooms: number;
  rating: number;
  index?: number;
}

const tierStyles = {
  diamante: "bg-accent/15 text-accent border-accent/30",
  ouro: "bg-gold/15 text-gold border-gold/30",
  prata: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30",
};

const tierLabels = {
  diamante: "Diamante",
  ouro: "Ouro",
  prata: "Prata",
};

const PropertyCard = ({
  image,
  title,
  resort,
  location,
  tier,
  type,
  price,
  guests,
  bedrooms,
  rating,
  index = 0,
}: PropertyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group bg-card rounded-xl overflow-hidden shadow-premium hover:shadow-gold transition-all duration-300 border border-border/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={type === "aluguel" ? "rental" : "sale"}>
            {type === "aluguel" ? "Aluguel" : "Venda"}
          </Badge>
          <Badge className={tierStyles[tier]}>{tierLabels[tier]}</Badge>
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-card/90 backdrop-blur-sm text-sm font-medium">
          <Star className="h-3.5 w-3.5 fill-accent text-accent" />
          {rating}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-foreground mb-1 group-hover:text-accent transition-colors">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mb-1">{resort}</p>
        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
          <MapPin className="h-3.5 w-3.5" />
          {location}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <span className="flex items-center gap-1">
            <BedDouble className="h-4 w-4" />
            {bedrooms} quartos
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {guests} hósp.
          </span>
        </div>

        <div className="flex items-end justify-between pt-3 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">
              {type === "aluguel" ? "por semana" : "cota integral"}
            </p>
            <p className="text-xl font-bold text-foreground">{price}</p>
          </div>
          <button className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-navy-light transition-colors">
            Ver Detalhes
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
