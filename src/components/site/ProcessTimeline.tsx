import { motion, useInView, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { Icon } from "@/lib/icons";
import type { ProcessStep } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

function Step({ step, index }: { step: ProcessStep; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const active = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const seen = useInView(ref, { once: true, margin: "-10% 0px -10% 0px" });
  const reduce = useReducedMotion();
  const left = index % 2 === 0;
  const num = String(index + 1).padStart(2, "0");

  return (
    <li
      ref={ref}
      className="relative grid grid-cols-[3.5rem_1fr] gap-5 md:grid-cols-[1fr_5rem_1fr] md:gap-0"
    >
      {/* Icon node */}
      <div className="relative z-10 row-start-1 flex justify-center md:col-start-2">
        <motion.span
          initial={reduce ? false : { scale: 0.4, opacity: 0 }}
          animate={seen ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.7, ease: EASE }}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-700 md:h-16 md:w-16 ${
            active
              ? "border-gold bg-gold text-gold-foreground shadow-gold"
              : seen
                ? "border-forest bg-forest text-cream"
                : "border-border bg-card text-forest"
          }`}
        >
          <Icon name={step.icon} className="h-6 w-6" />
        </motion.span>
      </div>

      {/* Card */}
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, x: left ? -40 : 40, y: 20 }}
        animate={seen ? { opacity: 1, x: 0, y: 0 } : {}}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        className={`row-start-1 pb-10 md:pb-16 ${left ? "md:col-start-1 md:pr-10 md:text-right" : "md:col-start-3 md:pl-10"}`}
      >
        <div
          className={`rounded-2xl border bg-card p-6 transition-all duration-700 md:p-8 ${
            active ? "border-gold/60 shadow-lift md:-translate-y-1" : "border-border shadow-soft"
          }`}
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={seen ? { opacity: 1 } : {}}
            transition={{ delay: 0.35, duration: 0.6 }}
            className={`font-display text-5xl font-semibold leading-none ${active ? "text-gold" : "text-forest/15"} transition-colors duration-700`}
          >
            {num}
          </motion.span>
          <h3 className="mt-3 font-display text-2xl font-semibold text-forest md:text-3xl">
            {step.title}
          </h3>
          {step.description && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              {step.description}
            </p>
          )}
        </div>
      </motion.div>
    </li>
  );
}

export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const visible = steps.filter((s) => s.is_enabled);
  if (!visible.length) return null;

  return (
    <ol ref={ref} className="relative mx-auto max-w-5xl">
      {/* Track + progress fill */}
      <span
        aria-hidden
        className="absolute bottom-16 left-7 top-7 w-px bg-border md:left-1/2 md:-translate-x-1/2"
      />
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute bottom-16 left-7 top-7 w-[3px] origin-top -translate-x-px rounded-full bg-gradient-gold md:left-1/2 md:-translate-x-1/2"
      />
      {visible.map((s, i) => (
        <Step key={s.id} step={s} index={i} />
      ))}
    </ol>
  );
}
