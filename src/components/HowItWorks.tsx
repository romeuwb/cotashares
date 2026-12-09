import { Card3D } from "@/components/fx/Card3D";
import { motion } from "framer-motion";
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

const HowItWorks = () => {
  return (
    <section className="py-16 md:py-24 bg-primary">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase text-accent bg-accent/15 rounded-full mb-4">
            Por que escolher
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
            Segurança e Transparência
          </h2>
          <p className="text-primary-foreground/70 max-w-xl mx-auto">
            Uma plataforma pensada para proteger compradores e vendedores em cada etapa
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <Card3D key={feature.title}><motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="h-full transition-colors hover:border-accent/50 p-6 rounded-xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm"
            >
              <div className="w-12 h-12 rounded-lg bg-accent/15 flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-display text-lg font-semibold text-primary-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-primary-foreground/60 leading-relaxed">
                {feature.description}
              </p>
            </motion.div></Card3D>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
