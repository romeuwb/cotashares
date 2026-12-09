import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

export const ContainerScroll = ({ titleComponent, children }: { titleComponent: ReactNode; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 0.5], reduce ? [0, 0] : [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], reduce ? [1, 1] : isMobile ? [0.8, 0.95] : [1.05, 1]);
  const translate = useTransform(scrollYProgress, [0, 0.5], reduce ? [0, 0] : [60, -40]);

  return (
    <div ref={ref} className="relative flex items-center justify-center px-3 py-16 md:px-16 md:py-28">
      <div className="w-full" style={{ perspective: "1000px" }}>
        <motion.div style={{ translateY: translate }} className="mx-auto max-w-4xl text-center">
          {titleComponent}
        </motion.div>
        <motion.div
          style={{ rotateX: rotate, scale }}
          className="mx-auto mt-8 h-[26rem] w-full max-w-5xl rounded-[28px] border-4 border-foreground/20 bg-foreground/90 p-2 shadow-2xl md:h-[38rem] md:p-5"
        >
          <div className="h-full w-full overflow-hidden rounded-2xl bg-background">{children}</div>
        </motion.div>
      </div>
    </div>
  );
};
