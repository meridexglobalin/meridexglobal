import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string | undefined;
  as?: "div" | "section" | "li" | "article";
}) {
  const reduce = useReducedMotion();
  const Cmp = motion[as];
  return (
    <Cmp
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.85, ease: EASE, delay }}
    >
      {children}
    </Cmp>
  );
}

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
}: {
  eyebrow?: string | null | undefined;
  title?: string | null | undefined;
  description?: string | null | undefined;
  align?: "center" | "left";
  tone?: "light" | "dark";
}) {
  const center = align === "center";
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p
          className={`eyebrow ${center ? "justify-center" : ""} ${tone === "light" ? "eyebrow-forest" : ""}`}
        >
          {eyebrow}
        </p>
      )}
      {title && (
        <h2
          className={`mt-5 font-display text-4xl font-semibold leading-[1.05] md:text-5xl lg:text-[3.6rem] ${
            tone === "dark" ? "text-cream" : "text-forest"
          }`}
        >
          {title}
        </h2>
      )}
      {description && (
        <p
          className={`mt-5 text-base leading-relaxed md:text-lg ${tone === "dark" ? "text-cream/75" : "text-muted-foreground"}`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
