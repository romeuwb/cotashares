import { motion } from "framer-motion";
import { Search, MapPin, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-resort.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      <img
        src={heroImage}
        alt="Resort de luxo à beira-mar com piscina de borda infinita"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-hero" />

      <div className="container relative z-10 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-sm font-medium tracking-wider uppercase rounded-full border border-gold/40 text-gold bg-navy/30 backdrop-blur-sm">
            Marketplace de Multipropriedade
          </span>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-primary-foreground leading-tight mb-6">
            Seu próximo destino começa{" "}
            <span className="text-gradient-gold">aqui</span>
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 max-w-lg leading-relaxed">
            Alugue semanas ou compre cotas de resorts premium diretamente de outros proprietários. Seguro, transparente e sem intermediários.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" variant="gold" className="text-base">
              <Search className="mr-2 h-5 w-5" />
              Explorar Oportunidades
            </Button>
            <Button size="lg" variant="outline-gold" className="text-base">
              Anunciar Minha Cota
            </Button>
          </div>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="mt-12 bg-card/95 backdrop-blur-md rounded-xl shadow-premium p-4 md:p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary">
              <MapPin className="h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Destino</p>
                <p className="text-sm font-medium text-foreground">Todos os resorts</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary">
              <Calendar className="h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Período</p>
                <p className="text-sm font-medium text-foreground">Qualquer semana</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary">
              <DollarSign className="h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Tipo</p>
                <p className="text-sm font-medium text-foreground">Aluguel ou Compra</p>
              </div>
            </div>
            <Button variant="gold" className="h-full min-h-[52px]">
              <Search className="mr-2 h-5 w-5" />
              Buscar
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
