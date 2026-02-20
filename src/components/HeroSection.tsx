import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MapPin, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import heroImage from "@/assets/hero-resort.jpg";

const HeroSection = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [type, setType] = useState("todos");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (destination) params.set("q", destination);
    if (type !== "todos") params.set("tipo", type);
    navigate(`/marketplace?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[70vh] flex items-center overflow-hidden">
      <img
        src={heroImage}
        alt="Resort de luxo à beira-mar com piscina de borda infinita"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-hero" />

      <div className="container relative z-10 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-block px-3 py-1 mb-4 text-xs font-medium tracking-wider uppercase rounded-full border border-gold/40 text-gold bg-navy/30 backdrop-blur-sm">
            Marketplace de Multipropriedade
          </span>
          <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground leading-tight mb-4">
            Seu próximo destino começa{" "}
            <span className="text-gradient-gold">aqui</span>
          </h1>
          <p className="text-base md:text-lg text-primary-foreground/80 mb-8 max-w-lg leading-relaxed">
            Alugue semanas ou compre cotas de resorts premium diretamente de outros proprietários. Seguro, transparente e sem intermediários.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" variant="gold" className="text-base" onClick={() => navigate("/marketplace")}>
              <Search className="mr-2 h-5 w-5" />
              Explorar Oportunidades
            </Button>
            <Button size="lg" variant="outline-gold" className="text-base" onClick={() => navigate("/auth")}>
              Anunciar Minha Cota
            </Button>
          </div>
        </motion.div>

        {/* Functional Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-8 bg-card/95 backdrop-blur-md rounded-xl shadow-premium p-3 md:p-4"
        >
          <form
            onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
            className="grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
              <Input
                placeholder="Resort ou cidade..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="pl-9 h-12 bg-secondary border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="md:col-span-2">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="h-12 bg-secondary border-border/50 rounded-lg">
                  <DollarSign className="h-4 w-4 mr-2 text-accent" />
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Aluguel ou Compra</SelectItem>
                  <SelectItem value="aluguel">Aluguel</SelectItem>
                  <SelectItem value="venda">Compra</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" variant="gold" className="h-12">
              <Search className="mr-2 h-4 w-4" />
              Buscar
            </Button>
          </form>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
