import { useRef } from "react";
import { Card3D } from "@/components/fx/Card3D";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Shield, Handshake, Wallet, FileCheck } from "lucide-react";
const features = [
  {
    icon: Shield,
    title: "Transações Seguras",
    description: "Sistema de custódia (escrow) garante que o pagamento só é liberado após confirmação do serviço.",
  },
  {
    icon: Handshake,
    title: "Negociação Direta",
    description: "Converse e negocie diretamente com proprietários sem intermediários escondidos.",
  },
  {
    icon: Wallet,
    title: "Pagamento via Pix",
    description: "Checkout rápido e seguro com Pix, o método de pagamento mais usado no Brasil.",
  },
  {
    icon: FileCheck,
    title: "Contrato Automático",
    description: "Contratos gerados automaticamente com dados validados e carimbo de data/hora.",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const HowItWorks = () => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const glowX = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-20%", "40%"]);
  const titleY = useTransform(scrollYProgress, [0, 0.5], reduce ? [0, 0] : [60, 0]);

  return (
    <section ref={ref} className="relative overflow-clip bg-gradient-navy py-24 md:py-32">
      <motion.div aria-hidden style={{ x: glowX }} className="pointer-events-none absolute -top-32 left-0 h-[28rem] w-[28rem] rounded-full bg-accent/20 blur-3xl" />
      <div className="container relative grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <motion.div style={{ y: titleY }} className="lg:sticky lg:top-28 lg:self-start">
          <motion.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-80px" }} transition={{ duration: 0.7, ease }}
            className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Por que escolher</motion.span>
          <motion.h2 initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: false, margin: "-80px" }} transition={{ duration: 0.9, ease }}
            className="mt-3 font-display text-4xl font-bold leading-tight text-primary-foreground md:text-6xl">
            Segurança e <span className="text-gradient-gold">Transparência</span>
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-80px" }} transition={{ duration: 0.8, delay: 0.15, ease }}
            className="mt-5 max-w-md text-lg text-primary-foreground/75">
            Uma plataforma pensada para proteger compradores e vendedores em cada etapa, com base na Lei 13.777/2018.
          </motion.p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 md:gap-6">
          {features.map((feature, i) => (
            <Card3D key={feature.title}><motion.div
              initial={{ opacity: 0, y: 60, scale: 0.94, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              viewport={{ once: false, margin: "-60px" }}
              transition={{ duration: 0.8, delay: (i % 2) * 0.12, ease }}
              className={`group relative h-full overflow-hidden rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.06] p-7 backdrop-blur-md transition-colors hover:border-accent/60 ${i % 2 ? "sm:translate-y-10" : ""}`}
            >
              <span aria-hidden className="absolute right-5 top-4 font-display text-6xl font-bold text-primary-foreground/[0.07]">0{i + 1}</span>
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-accent/15 ring-1 ring-accent/30 transition-transform duration-500 group-hover:scale-110">
                <feature.icon className="h-7 w-7 text-accent" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold text-primary-foreground">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-primary-foreground/70">{feature.description}</p>
            </motion.div></Card3D>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
