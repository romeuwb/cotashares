import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Search, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CloudShader } from "@/components/fx/CloudShader";
import heroImage from "@/assets/hero-resort.jpg";
import resort1 from "@/assets/resort-1.jpg";


import apto from "@/assets/destino-apto.jpg.asset.json";
import suite from "@/assets/destino-suite.jpg.asset.json";
import serra from "@/assets/destino-serra.jpg.asset.json";
import nordeste from "@/assets/destino-nordeste.jpg.asset.json";

const slides = [
  { src: heroImage, label: "Resort com borda infinita · Litoral" },
  { src: apto.url, label: "Apartamento frente mar · Balneário Camboriú" },
  { src: suite.url, label: "Suíte de resort · Conforto premium" },
  { src: serra.url, label: "Resort na serra · Gramado" },
  { src: nordeste.url, label: "Resort à beira-mar · Porto de Galinhas" },
  { src: resort1, label: "Resort com piscinas · Lazer em família" },
];


const words = ["Seu", "próximo", "destino", "começa"];

const HeroSection = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "35%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -120]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setSlide((i) => (i + 1) % slides.length), 9000);
    return () => clearInterval(id);
  }, [reduce, slide]);
  const go = (d: number) => setSlide((i) => (i + d + slides.length) % slides.length);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (destination) params.set("q", destination);
    navigate(`/marketplace?${params.toString()}`);
  };

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden">
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.img key={slide} src={slides[slide].src} alt={slides[slide].label}
            className="absolute inset-0 h-full w-full object-cover"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.12, filter: "blur(8px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: [1.12, 1.08, 1.01], filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.25, filter: "blur(10px)" }}
            transition={{ opacity: { duration: 2.4, ease: [0.16, 1, 0.3, 1] }, filter: { duration: 2.4, ease: [0.16, 1, 0.3, 1] }, scale: { duration: 11, times: [0, 0.22, 1], ease: [0.16, 1, 0.3, 1] }, default: { duration: 2.4 } }} />
        </AnimatePresence>
      </motion.div>
      <CloudShader count={4} className="pointer-events-none absolute inset-x-0 top-0 h-[38%] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" speed={0.6} skyTopColor="#14505a" skyBottomColor="#9fb9b6" cloudColor="#fdf6ee" />
      <div className="absolute inset-0 bg-gradient-to-b from-overlay/30 via-transparent to-overlay/50" />

      <motion.div style={{ y: textY, opacity: fade }} className="container relative z-10 flex min-h-[100svh] flex-col items-center justify-center pt-20 pb-24 text-center">
        <motion.span
          initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8 }}
          className="mb-6 inline-block rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em] text-primary-foreground backdrop-blur-md"
        >
          Marketplace de Multipropriedade
        </motion.span>
        <h1 className="mb-6 max-w-4xl font-display text-4xl font-bold leading-[1.05] text-primary-foreground drop-shadow-lg sm:text-6xl md:text-7xl">
          {words.map((w, i) => (
            <motion.span key={w} className="mr-[0.25em] inline-block"
              initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            >{w}</motion.span>
          ))}
          <motion.span className="inline-block text-gradient-gold"
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.75, type: "spring" }}
          >aqui</motion.span>
        </h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.9 }}
          className="mb-8 max-w-xl text-base leading-relaxed text-primary-foreground/90 drop-shadow md:text-lg">
          Alugue semanas ou compre cotas de resorts premium diretamente de outros proprietários. Seguro, transparente e sem intermediários.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.05 }}
          className="w-full max-w-2xl rounded-2xl border border-primary-foreground/20 bg-card/90 p-3 shadow-premium backdrop-blur-xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
              <Input aria-label="Destino" placeholder="Resort, cidade ou estado..." value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="h-12 rounded-lg border-border/50 bg-secondary pl-9 text-foreground placeholder:text-muted-foreground" />
            </div>
            <Button type="submit" variant="gold" className="h-12 px-8"><Search className="mr-2 h-4 w-4" />Buscar</Button>
          </form>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.25 }} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" variant="gold" onClick={() => navigate("/marketplace")}>Explorar Oportunidades</Button>
          <Button size="lg" variant="outline-gold" className="border-primary-foreground/60 bg-overlay/30 text-primary-foreground backdrop-blur-sm hover:bg-primary-foreground/15 hover:text-primary-foreground" onClick={() => navigate("/auth")}>Anunciar Minha Cota</Button>
        </motion.div>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.p key={slide} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.6 }}
          className="absolute bottom-20 left-6 z-10 hidden rounded-full bg-overlay/40 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground backdrop-blur-md sm:block md:bottom-7">
          {slides[slide].label}
        </motion.p>
      </AnimatePresence>
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
        <Button size="icon" variant="ghost" aria-label="Foto anterior" onClick={() => go(-1)} className="rounded-full bg-overlay/30 text-primary-foreground backdrop-blur hover:bg-overlay/50 hover:text-primary-foreground"><ChevronLeft /></Button>
        {slides.map((_, i) => (
          <button key={i} aria-label={`Foto ${i + 1}`} aria-current={i === slide} onClick={() => setSlide(i)}
            className={`h-2 rounded-full transition-all ${i === slide ? "w-6 bg-accent" : "w-2 bg-primary-foreground/60"}`} />
        ))}
        <Button size="icon" variant="ghost" aria-label="Próxima foto" onClick={() => go(1)} className="rounded-full bg-overlay/30 text-primary-foreground backdrop-blur hover:bg-overlay/50 hover:text-primary-foreground"><ChevronRight /></Button>
      </div>
      <motion.div aria-hidden className="absolute bottom-6 left-1/2 z-10 h-10 w-6 -translate-x-1/2 rounded-full border-2 border-primary-foreground/60"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        <motion.span className="mx-auto mt-2 block h-2 w-1 rounded-full bg-primary-foreground"
          animate={reduce ? {} : { y: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} />
      </motion.div>
    </section>
  );
};

export default HeroSection;
