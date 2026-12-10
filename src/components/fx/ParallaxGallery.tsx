import { motion, useReducedMotion } from "framer-motion";

type Item = { src: string; alt: string; label: string };

const Column = ({ items, up, duration }: { items: Item[]; up: boolean; duration: number }) => {
  const reduce = useReducedMotion();
  const list = reduce ? items : [...items, ...items];
  return (
    <div className="h-[560px] overflow-hidden md:h-[680px]">
      <motion.div className="flex flex-col gap-4 md:gap-6"
        animate={reduce ? undefined : { y: up ? ["0%", "-50%"] : ["-50%", "0%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}>
        {list.map((it, i) => (
          <figure key={i} className="group relative overflow-hidden rounded-2xl shadow-surface">
            <img src={it.src} alt={i < items.length ? it.alt : ""} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-overlay/80 to-transparent p-4 text-sm font-medium text-primary-foreground">{it.label}</figcaption>
          </figure>
        ))}
      </motion.div>
    </div>
  );
};

export const ParallaxGallery = ({ items }: { items: Item[] }) => {
  const cols = [0, 1, 2].map((c) => items.filter((_, i) => i % 3 === c));
  return (
    <div className="grid grid-cols-2 gap-4 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)] md:grid-cols-3 md:gap-6">
      <Column items={cols[0]} up duration={28} />
      <Column items={cols[1]} up={false} duration={32} />
      <div className="hidden md:block"><Column items={cols[2]} up duration={30} /></div>
    </div>
  );
};
