import { motion } from "framer-motion";
import { MapPin, Star, BedDouble, Users, ArrowRight, Heart, Crown, Sparkles, Ticket } from "lucide-react";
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
  type: "aluguel" | "venda" | "ingresso";
  price: string;
  guests: number;
  bedrooms: number;
  rating: number;
  index?: number;
  boostPlan?: "basico" | "destaque" | "premium" | null;
  quantity?: number;
}

const tierConfig = {
  diamante: {
    label: "Diamante",
    bg: "bg-gradient-to-r from-accent/20 to-accent/10",
    text: "text-accent",
    border: "border-accent/30",
  },
  ouro: {
    label: "Ouro",
    bg: "bg-gradient-to-r from-gold/20 to-gold/10",
    text: "text-gold",
    border: "border-gold/30",
  },
  prata: {
    label: "Prata",
    bg: "bg-gradient-to-r from-muted-foreground/15 to-muted-foreground/10",
    text: "text-muted-foreground",
    border: "border-muted-foreground/30",
  },
};

const typeConfig = {
  aluguel: { label: "Aluguel", bg: "bg-primary/80 text-primary-foreground border-primary-foreground/20" },
  venda: { label: "Venda", bg: "bg-accent/80 text-accent-foreground border-accent/20" },
  ingresso: { label: "Ingresso", bg: "bg-gold/80 text-primary border-gold/20" },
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
  quantity,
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
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={cn(
        "group relative bg-card rounded-2xl overflow-hidden border shadow-md hover:shadow-2xl transition-all duration-500",
        isPremium
          ? "border-accent/50 ring-1 ring-accent/20 shadow-accent/10"
          : isDestaque
          ? "border-gold/40 ring-1 ring-gold/15"
          : "border-border/40 hover:border-accent/30"
      )}
    >
      {/* Boost badge - inside image area, not overlapping top badges */}

      {/* Image Section */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Boost badge inside image */}
        {isPremium && (
          <div className="absolute bottom-3 left-3 z-20 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
            <Crown className="h-3 w-3" />
            Premium
          </div>
        )}
        {isDestaque && (
          <div className="absolute bottom-3 left-3 z-20 bg-gradient-to-r from-gold to-gold/80 text-primary text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
            <Sparkles className="h-3 w-3" />
            Destaque
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <Badge className={cn("px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border shadow-sm", typeConfig[type].bg)}>
            {type === "ingresso" && <Ticket className="h-3 w-3 mr-1" />}
            {typeConfig[type].label}
          </Badge>
          <Badge className={cn("px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border shadow-sm", tierInfo.bg, tierInfo.text, tierInfo.border)}>
            {tierInfo.label}
          </Badge>
        </div>

        {/* Rating */}
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-md shadow-lg border border-border/20">
          <Star className="h-3 w-3 fill-accent text-accent" />
          <span className="text-xs font-bold text-foreground">{rating}</span>
        </div>

        {/* Favorite + quantity */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {type === "ingresso" && quantity && (
            <div className="px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-md text-[10px] font-bold text-foreground border border-border/20">
              {quantity} disponíveis
            </div>
          )}
          <button
            onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
            className="w-8 h-8 rounded-full bg-card/90 backdrop-blur-md flex items-center justify-center shadow-lg border border-border/20 hover:scale-110 transition-transform"
          >
            <Heart className={cn("h-3.5 w-3.5 transition-colors", liked ? "fill-destructive text-destructive" : "text-muted-foreground")} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display text-base font-bold text-foreground mb-0.5 group-hover:text-accent transition-colors duration-300 line-clamp-1">
          {title}
        </h3>
        <p className="text-sm font-medium text-muted-foreground/80 mb-1">{resort}</p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
          <MapPin className="h-3 w-3 text-accent/70" />
          <span>{location}</span>
        </div>

        {/* Amenities */}
        {type !== "ingresso" ? (
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center">
                <BedDouble className="h-3 w-3 text-foreground" />
              </div>
              <span>{bedrooms} quartos</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center">
                <Users className="h-3 w-3 text-foreground" />
              </div>
              <span>{guests} hósp.</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center">
                <Ticket className="h-3 w-3 text-accent" />
              </div>
              <span>Acesso</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center">
                <Users className="h-3 w-3 text-foreground" />
              </div>
              <span>{guests} pessoas</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-end justify-between pt-4 border-t border-border/50">
          <div>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
              {type === "aluguel" ? "por semana" : type === "ingresso" ? "por acesso" : "cota integral"}
            </p>
            <p className="text-xl font-bold text-foreground mt-0.5">{price}</p>
          </div>
          <Button variant="gold" size="sm" className="group/btn gap-1.5 px-4 shadow-md text-xs">
            <span>{type === "ingresso" ? "Comprar" : "Reservar"}</span>
            <ArrowRight className="h-3 w-3 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
