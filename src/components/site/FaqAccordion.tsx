import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { Faq } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  const baseId = useId();
  const items = faqs.filter((f) => f.is_published);
  return (
    <div className="divide-y divide-border rounded-3xl border border-border bg-card shadow-soft">
      {items.map((f) => {
        const isOpen = open === f.id;
        const panelId = `${baseId}-${f.id}`;
        return (
          <div key={f.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-6 px-6 py-6 text-left md:px-8"
              >
                <span
                  className={`font-display text-xl font-semibold transition-colors md:text-2xl ${isOpen ? "text-forest" : "text-charcoal"}`}
                >
                  {f.question}
                </span>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-premium ${
                    isOpen
                      ? "rotate-45 border-gold bg-gold text-gold-foreground"
                      : "border-border text-forest"
                  }`}
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-7 text-base leading-relaxed text-muted-foreground md:px-8 md:pr-24">
                    {f.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
