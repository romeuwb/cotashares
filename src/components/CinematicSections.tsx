import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MessageSquare, FileCheck, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card3D } from "@/components/fx/Card3D";
import { CountUp } from "@/components/fx/CountUp";
import { ParallaxGallery } from "@/components/fx/ParallaxGallery";
import { ContainerScroll } from "@/components/fx/ContainerScroll";
import hero from "@/assets/hero-resort.jpg";
import r1 from "@/assets/resort-1.jpg";
import r2 from "@/assets/resort-2.jpg";
import r3 from "@/assets/resort-3.jpg";

const reveal = {
  initial: { opacity: 0, y: 40, filter: "blur(10px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: false, margin: "-80px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
};

export const StatsBand = () => {
  const stats = [
    { to: 4, suffix: "", label: "Formas de locação", text: "diária, semana, quinzena ou mês." },
    { to: 100, suffix: "%", label: "Contrato digital", text: "gerado com base na Lei 13.777/2018." },
    { to: 15, suffix: "%", label: "Taxa única", text: "só cobrada quando o negócio é fechado." },
  ];
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="container">
        <motion.p {...reveal} className="mx-auto mb-14 max-w-4xl text-center font-display text-2xl font-semibold leading-snug text-foreground md:text-4xl">
          Conectamos quem tem uma semana no paraíso a quem <span className="text-accent">sonha em vivê-la</span>, com segurança do primeiro contato ao check-in.
        </motion.p>
        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((s, i) => (
            <Card3D key={s.label}><motion.div {...reveal} transition={{ ...reveal.transition, delay: i * 0.12 }}
              className="h-full rounded-2xl border bg-card p-8 shadow-surface">
              <p className="font-display text-5xl font-bold text-primary md:text-6xl"><CountUp to={s.to} suffix={s.suffix} /></p>
              <p className="mt-3 font-semibold text-foreground">{s.label}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </motion.div></Card3D>
          ))}
        </div>
      </div>
    </section>
  );
};

export const DestinationsParallax = () => (
  <section className="overflow-hidden bg-secondary py-20 md:py-28">
    <div className="container grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
      <motion.div {...reveal}>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Destinos</span>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground md:text-5xl">Praia, serra ou parque aquático. Escolha o cenário.</h2>
        <p className="mt-4 max-w-md text-muted-foreground">Cotas e semanas em resorts de todo o Brasil, anunciadas por proprietários reais.</p>
      </motion.div>
      <ParallaxGallery items={[
        { src: r1, alt: "Resort à beira-mar", label: "Litoral" },
        { src: r2, alt: "Resort com piscinas", label: "Resorts" },
        { src: r3, alt: "Resort na natureza", label: "Natureza" },
        { src: hero, alt: "Piscina de borda infinita", label: "Borda infinita" },
        { src: r3, alt: "Hospedagem premium", label: "Premium" },
        { src: r1, alt: "Vista para o mar", label: "Vista mar" },
      ]} />
    </div>
  </section>
);

const steps = [
  { icon: Search, title: "Encontre", text: "Filtre por destino, período e preço." },
  { icon: MessageSquare, title: "Negocie", text: "Envie proposta e converse no chat." },
  { icon: FileCheck, title: "Assine", text: "Contrato e ofício gerados automaticamente." },
  { icon: Plane, title: "Viaje", text: "Pagamento protegido até o check-in." },
];

export const JourneyScroll = () => (
  <section className="bg-background">
    <ContainerScroll titleComponent={
      <>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Como funciona</span>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground md:text-6xl">Da busca ao check-in em <span className="text-accent">4 passos</span></h2>
      </>
    }>
      <div className="relative h-full">
        <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-overlay/90 via-overlay/40 to-transparent" />
        <div className="relative grid h-full grid-cols-2 content-end gap-3 p-4 md:grid-cols-4 md:gap-5 md:p-8">
          {steps.map((s, i) => (
            <motion.div key={s.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false }}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
              className="rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 p-4 text-primary-foreground backdrop-blur-md md:p-5">
              <s.icon className="mb-3 h-6 w-6 text-accent" />
              <p className="text-xs text-primary-foreground/70">0{i + 1}</p>
              <p className="font-display text-lg font-semibold">{s.title}</p>
              <p className="mt-1 text-xs text-primary-foreground/80 md:text-sm">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </ContainerScroll>
  </section>
);

export const FinalCta = () => {
  const navigate = useNavigate();
  return (
    <section className="relative overflow-hidden bg-gradient-navy py-24 md:py-32">
      <motion.div aria-hidden className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/25 blur-3xl"
        animate={{ x: [0, 80, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity }} />
      <div className="container relative text-center">
        <motion.h2 {...reveal} className="mx-auto max-w-3xl font-display text-3xl font-bold text-primary-foreground md:text-5xl">
          Sua cota parada pode ser a próxima viagem de alguém.
        </motion.h2>
        <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.2 }} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" variant="gold" onClick={() => navigate("/auth")}>Anunciar Minha Cota</Button>
          <Button size="lg" variant="outline-gold" onClick={() => navigate("/marketplace")}>Explorar</Button>
        </motion.div>
      </div>
    </section>
  );
};
