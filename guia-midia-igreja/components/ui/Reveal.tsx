"use client";
import { motion, MotionConfig, type HTMLMotionProps } from "framer-motion";

/** Desliga animações de transformação para quem pede menos movimento. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

type Props = HTMLMotionProps<"div"> & { delay?: number; y?: number; as?: "div" | "section" | "li" | "article" };

/** Entrada suave ao rolar. Respeita prefers-reduced-motion via MotionProvider. */
export function Reveal({ delay = 0, y = 28, as = "div", children, ...rest }: Props) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Título que sobe linha a linha, recortado por uma máscara. */
export function RevealLines({ lines, className, lineClassName, delay = 0 }: { lines: React.ReactNode[]; className?: string; lineClassName?: string; delay?: number }) {
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span
              className={`block ${lineClassName ?? ""}`}
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.09 }}
            >
              {l}
            </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Revela imagem/ilustração com uma cortina que se recolhe. */
export function ImageReveal({ children, className, color = "#202a1b" }: { children: React.ReactNode; className?: string; color?: string }) {
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      {children}
      {(
        <motion.div
          aria-hidden
          className="absolute inset-0 origin-top"
          style={{ background: color }}
          initial={{ scaleY: 1 }}
          whileInView={{ scaleY: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        />
      )}
    </div>
  );
}
