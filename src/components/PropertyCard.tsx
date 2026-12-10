import { motion } from "framer-motion";
import { MapPin, Star, BedDouble, Users, Heart, Crown, Sparkles, Ticket, Video, ChevronLeft, ChevronRight, Palmtree } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PropertyCardProps {
  id?: string;
  image: string;
  images?: string[];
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
  hasVirtualTour?: boolean;
  rentalPeriod?: string;
}

const tierLabels = { diamante: "Diamante", ouro: "Ouro", prata: "Prata" };
const typeLabels = { aluguel: "Aluguel", venda: "Venda", ingresso: "Ingresso" };
const rentalPeriodLabels: Record<string, string> = {
  diaria: "/diária",
  semana: "/semana",
  quinzena: "/quinzena",
  mes: "/mês",
};

const PropertyCard = ({
  id,
  image,
  images,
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
  hasVirtualTour,
  rentalPeriod,
}: PropertyCardProps) => {
  const [liked, setLiked] = useState(false);
  const photos = images && images.length > 0 ? images : image ? [image] : [];
  const [photo, setPhoto] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const step = (e: MouseEvent, d: number) => {
    e.preventDefault(); e.stopPropagation();
    setLoaded(false); setFailed(false);
    setPhoto((i) => (i + d + photos.length) % photos.length);
  };
  const isPremium = boostPlan === "premium";
  const isDestaque = boostPlan === "destaque";

  const Wrapper = id ? Link : "div";
  const wrapperProps = id ? { to: `/anuncio/${id}` } : {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group cursor-pointer"
    >
      <Wrapper {...(wrapperProps as any)} className="block">
      {/* Image */}
      <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-3 bg-gradient-to-br from-primary via-primary/80 to-gold/40 shadow-surface">
        {(!loaded || failed || photos.length === 0) && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Palmtree className={cn("h-10 w-10 text-primary-foreground/60", !failed && photos.length > 0 && "animate-pulse")} />
          </div>
        )}
        {photos.length > 0 && !failed && (
          <img
            key={photos[photo]}
            src={photos[photo]}
            alt={`${title} — foto ${photo + 1} de ${photos.length}`}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn("w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105", loaded ? "opacity-100" : "opacity-0")}
            loading="lazy"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-overlay/60 to-transparent" />

        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Foto anterior" onClick={(e) => step(e, -1)}
              className="absolute left-2 top-1/2 z-20 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-card/80 text-foreground shadow-control backdrop-blur-md opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Próxima foto" onClick={(e) => step(e, 1)}
              className="absolute right-2 top-1/2 z-20 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-card/80 text-foreground shadow-control backdrop-blur-md opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 right-3 z-20 flex gap-1">
              {photos.slice(0, 6).map((_, i) => (
                <span key={i} className={cn("h-1.5 rounded-full transition-all", i === photo ? "w-4 bg-primary-foreground" : "w-1.5 bg-primary-foreground/60")} />
              ))}
            </div>
          </>
        )}

        {/* Favorite */}
        <Button
          variant="ghost"
          size="icon"
          aria-label={liked ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          aria-pressed={liked}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setLiked(!liked); }}
          className="absolute top-3 right-3 z-20 rounded-full bg-card/90 backdrop-blur-sm hover:bg-card shadow-control"
        >
          <Heart className={cn("h-4 w-4", liked ? "fill-destructive text-destructive" : "text-foreground/70")} />
        </Button>

        {/* Boost badge */}
        {isPremium && (
          <div className="absolute top-3 left-3 z-20 bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
            <Crown className="h-3 w-3" />
            Premium
          </div>
        )}
        {isDestaque && !isPremium && (
          <div className="absolute top-3 left-3 z-20 bg-gold text-primary text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
            <Sparkles className="h-3 w-3" />
            Destaque
          </div>
        )}

        {/* Type pill - bottom left */}
        <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5">
          <span className="bg-card/70 backdrop-blur-md border border-primary-foreground/30 text-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
            {type === "ingresso" && <Ticket className="h-3 w-3 inline mr-1 -mt-0.5" />}
            {typeLabels[type]}
          </span>
          {type === "ingresso" && quantity && (
            <span className="bg-accent/90 text-accent-foreground text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
              {quantity} disp.
            </span>
          )}
          {hasVirtualTour && (
            <span className="bg-primary/90 text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full shadow-sm flex items-center gap-1">
              <Video className="h-3 w-3" />
              Tour 360°
            </span>
          )}
        </div>
      </div>

      {/* Content - Airbnb style: clean, minimal */}
      <div className="space-y-1">
        {/* Row 1: Resort + Rating */}
        <div className="flex items-center justify-between">
          <h3 className="font-sans font-semibold text-[15px] text-foreground leading-snug line-clamp-1 min-w-0 flex-1 mr-2">
            {resort}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
            <span className="text-sm font-medium text-foreground">{rating}</span>
          </div>
        </div>

        {/* Row 2: Unit name */}
        <p className="text-sm text-muted-foreground line-clamp-1">{title}</p>

        {/* Row 3: Location */}
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="line-clamp-1">{location}</span>
        </div>

        {/* Row 4: Details */}
        {type !== "ingresso" && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5" />
              {bedrooms} quartos
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {guests} hósp.
            </span>
            <span className={cn(
              "text-[11px] font-medium px-1.5 py-0.5 rounded",
              tier === "diamante" ? "bg-accent/10 text-accent" :
              tier === "ouro" ? "bg-gold/10 text-gold" :
              "bg-muted text-muted-foreground"
            )}>
              {tierLabels[tier]}
            </span>
          </div>
        )}

        {/* Row 5: Price */}
        <p className="pt-1">
          <span className="font-bold text-[15px] text-foreground">{price}</span>
          <span className="text-sm text-muted-foreground">
            {type === "venda" ? "" : type === "ingresso" ? "/acesso" : rentalPeriodLabels[rentalPeriod || "semana"] || "/semana"}
          </span>
        </p>
      </div>
      </Wrapper>
    </motion.div>
  );
};

export default PropertyCard;
