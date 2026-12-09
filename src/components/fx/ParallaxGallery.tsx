import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";

type Item = { src: string; alt: string; label: string };

const Column = ({ items, y }: { items: Item[]; y: MotionValue<number> }) => (
  <motion.div style={{ y }} className="flex flex-col gap-4 md:gap-6">
    {items.map((it) => (
      <figure key={it.label} className="group relative overflow-hidden rounded-2xl shadow-surface">
        <img src={it.src} alt={it.alt} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-overlay/80 to-transparent p-4 text-sm font-medium text-primary-foreground">
          {it.label}
        </figcaption>
      </figure>
    ))}
  </motion.div>
);

export const ParallaxGallery = ({ items }: { items: Item[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const r = (a: number, b: number) => (reduce ? [0, 0] : [a, b]);
  const y1 = useTransform(scrollYProgress, [0, 1], r(80, -120));
  const y2 = useTransform(scrollYProgress, [0, 1], r(-60, 140));
  const y3 = useTransform(scrollYProgress, [0, 1], r(120, -80));
  const cols = [0, 1, 2].map((c) => items.filter((_, i) => i % 3 === c));

  return (
    <div ref={ref} className="grid grid-cols-2 gap-4 overflow-hidden py-10 md:grid-cols-3 md:gap-6">
      <Column items={cols[0]} y={y1} />
      <Column items={cols[1]} y={y2} />
      <div className="hidden md:block"><Column items={cols[2]} y={y3} /></div>
    </div>
  );
};
