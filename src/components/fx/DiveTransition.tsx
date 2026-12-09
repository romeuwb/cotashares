import { AnimatePresence, motion } from "framer-motion";

/** Efeito "mergulho": a água sobe cobrindo a tela, bolhas sobem e a água desce revelando a próxima foto. */
export const DiveTransition = ({ trigger }: { trigger: number }) => (
  <AnimatePresence>
    <motion.div key={trigger} aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
      initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.4, duration: 0.6 }}>
      <motion.div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b3d4a] via-[#1d7f8c]/90 to-[#7fd3d8]/70 backdrop-blur-md"
        initial={{ height: "0%" }} animate={{ height: ["0%", "110%", "110%", "0%"] }}
        transition={{ duration: 1.8, times: [0, 0.35, 0.55, 1], ease: "easeInOut" }}
        style={{ borderTopLeftRadius: "50% 40px", borderTopRightRadius: "50% 40px" }} />
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span key={i} className="absolute rounded-full border border-white/70 bg-white/20"
          style={{ left: `${(i * 53) % 100}%`, width: 6 + (i % 4) * 5, height: 6 + (i % 4) * 5, bottom: -20 }}
          initial={{ y: 0, opacity: 0 }} animate={{ y: -900, opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, delay: 0.3 + (i % 6) * 0.08, ease: "easeOut" }} />
      ))}
    </motion.div>
  </AnimatePresence>
);
