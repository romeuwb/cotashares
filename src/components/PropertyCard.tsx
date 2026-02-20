import { motion } from "framer-motion";
import { MapPin, Star, BedDouble, Users, ArrowRight, Heart, Crown, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
  boostPlan?: "basico" | "destaque" | "premium" | null;
}

const tierConfig = {
  diamante: {
    label: "Diamante",
    bg: "bg-gradient-to-r from-accent/20 to-accent/10",
    text: "text-accent",
    border: "border-accent/30",
    dot: "bg-accent",
  },
  ouro: {
    label: "Ouro",
    bg: "bg-gradient-to-r from-gold/20 to-gold/10",
    text: "text-gold",
    border: "border-gold/30",
    dot: "bg-gold",
  },
  prata: {
    label: "Prata",
    bg: "bg-gradient-to-r from-muted-foreground/15 to-muted-foreground/10",
    text: "text-muted-foreground",
    border: "border-muted-foreground/30",
    dot: "bg-muted-foreground",
  },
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
  boostPlan,
}: PropertyCardProps) => {
  const [liked, setLiked] = useState(false);
  const tierInfo = tierConfig[tier];
  const isPremium = boostPlan === "premium";
  const isDestaque = boostPlan === "destaque";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={cn(
        "group relative bg-card rounded-2xl overflow-hidden border shadow-md hover:shadow-xl transition-all duration-500",
        isPremium
          ? "border-accent/50 ring-1 ring-accent/20 shadow-accent/10"
          : isDestaque
          ? "border-gold/40 ring-1 ring-gold/15"
          : "border-border/40 hover:border-accent/30"
      )}
    >
      {/* Boost badge */}
      {isPremium && (
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-[10px] font-bold uppercase tracking-widest text-center py-1 flex items-center justify-center gap-1">
          <Crown className="h-3 w-3" />
          Premium
        </div>
      )}
      {isDestaque && (
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-r from-gold to-gold/80 text-primary text-[10px] font-bold uppercase tracking-widest text-center py-1 flex items-center justify-center gap-1">
          <Sparkles className="h-3 w-3" />
          Destaque
        </div>
      )}
      {/* Image Section */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

        {/* Top badges */}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <Badge
            className={cn(
              "px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur-md border shadow-sm",
              type === "aluguel"
                ? "bg-primary/80 text-primary-foreground border-primary-foreground/20"
                : "bg-accent/80 text-accent-foreground border-accent/20"
            )}
          >
            {type === "aluguel" ? "Aluguel" : "Venda"}
          </Badge>
          <Badge
            className={cn(
              "px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur-md border shadow-sm",
              tierInfo.bg, tierInfo.text, tierInfo.border
            )}
          >
            {tierInfo.label}
          </Badge>
        </div>

        {/* Rating */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card/95 backdrop-blur-md shadow-lg border border-border/30">
          <Star className="h-3.5 w-3.5 fill-accent text-accent" />
          <span className="text-sm font-bold text-foreground">{rating}</span>
        </div>

        {/* Favorite */}
        <button
          onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
          className="absolute bottom-4 right-4 w-9 h-9 rounded-full bg-card/90 backdrop-blur-md flex items-center justify-center shadow-lg border border-border/30 hover:scale-110 transition-transform"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              liked ? "fill-destructive text-destructive" : "text-muted-foreground"
            )}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display text-lg font-bold text-foreground mb-1 group-hover:text-accent transition-colors duration-300 line-clamp-1">
          {title}
        </h3>
        <p className="text-sm font-medium text-muted-foreground/80 mb-1">{resort}</p>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
          <MapPin className="h-3.5 w-3.5 text-accent/70" />
          <span>{location}</span>
        </div>

        {/* Amenities */}
        <div className="flex items-center gap-5 mb-5">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
              <BedDouble className="h-3.5 w-3.5 text-foreground" />
            </div>
            <span>{bedrooms} quartos</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
              <Users className="h-3.5 w-3.5 text-foreground" />
            </div>
            <span>{guests} hósp.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-end justify-between pt-4 border-t border-border/50">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              {type === "aluguel" ? "por semana" : "cota integral"}
            </p>
            <p className="text-2xl font-bold text-foreground mt-0.5">{price}</p>
          </div>
          <Button
            variant="gold"
            size="sm"
            className="group/btn gap-1.5 px-5 shadow-md"
          >
            <span>Reservar</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
