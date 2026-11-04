import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { submitEnquiry } from "@/lib/content.functions";
import { enquirySchema } from "@/lib/validation";
import type { ProductWithCategory } from "@/lib/types";

const fieldCls =
  "peer w-full rounded-xl border border-input bg-ivory px-4 pb-2.5 pt-6 text-sm text-charcoal outline-none transition-all duration-300 placeholder:text-transparent focus:border-gold focus:ring-4 focus:ring-gold/15 aria-[invalid=true]:border-chilli";
const labelCls =
  "pointer-events-none absolute left-4 top-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

function Field({
  name,
  label,
  required,
  type = "text",
  error,
  autoComplete,
  defaultValue,
}: {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  error?: string | undefined;
  autoComplete?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <div className="relative">
        <input
          id={`f-${name}`}
          name={name}
          type={type}
          placeholder={label}
          required={required}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          aria-invalid={!!error}
          aria-describedby={error ? `e-${name}` : undefined}
          className={fieldCls}
        />
        <label htmlFor={`f-${name}`} className={labelCls}>
          {label}
          {required && <span className="text-chilli"> *</span>}
        </label>
      </div>
      {error && (
        <p id={`e-${name}`} className="mt-1.5 text-xs text-chilli">
          {error}
        </p>
      )}
    </div>
  );
}

export function EnquiryForm({
  products,
  defaultProduct,
  sourcePage,
}: {
  products: ProductWithCategory[];
  defaultProduct?: string | undefined;
  sourcePage: string;
}) {
  const submit = useServerFn(submitEnquiry);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const fd = new FormData(e.currentTarget);
    const raw = {
      ...Object.fromEntries(fd.entries()),
      consent: fd.get("consent") === "on",
      source_page: sourcePage,
    };
    const parsed = enquirySchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    setErrors({});
    setServerError(null);
    setState("sending");
    try {
      const res = await submit({ data: parsed.data });
      if (res.ok) {
        setState("done");
        formRef.current?.reset();
      } else {
        setState("error");
        setServerError(res.error);
      }
    } catch {
      setState("error");
      setServerError("Something went wrong. Please check your details and try again.");
    }
  }

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center rounded-3xl border border-gold/40 bg-card px-8 py-16 text-center shadow-soft"
            role="status"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-gold">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h3 className="mt-6 font-display text-3xl font-semibold text-forest">
              Thank you — enquiry received.
            </h3>
            <p className="mt-3 max-w-md text-muted-foreground">
              Our team will review your requirements and get back to you. For anything urgent,
              please call us.
            </p>
            <button
              type="button"
              onClick={() => setState("idle")}
              className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-forest underline-offset-4 hover:underline"
            >
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-border bg-card p-6 shadow-soft md:p-10"
            aria-label="Trade enquiry form"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                name="full_name"
                label="Full name"
                required
                autoComplete="name"
                error={errors["full_name"]}
              />
              <Field
                name="company_name"
                label="Company name"
                autoComplete="organization"
                error={errors["company_name"]}
              />
              <Field
                name="email"
                label="Email address"
                type="email"
                required
                autoComplete="email"
                error={errors["email"]}
              />
              <Field
                name="phone"
                label="Mobile / WhatsApp"
                type="tel"
                autoComplete="tel"
                error={errors["phone"]}
              />
              <Field
                name="country"
                label="Country"
                required
                autoComplete="country-name"
                error={errors["country"]}
              />
              <div className="relative">
                <select
                  id="f-product_slug"
                  name="product_slug"
                  defaultValue={defaultProduct ?? ""}
                  className={`${fieldCls} appearance-none`}
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                  <option value="other">Other / not listed</option>
                </select>
                <label htmlFor="f-product_slug" className={labelCls}>
                  Product interested in
                </label>
              </div>
              <Field name="quantity" label="Required quantity" error={errors["quantity"]} />
              <Field name="packaging" label="Preferred packaging" error={errors["packaging"]} />
              <div className="md:col-span-2">
                <Field
                  name="destination"
                  label="Destination country / port"
                  error={errors["destination"]}
                />
              </div>
              <div className="relative md:col-span-2">
                <textarea
                  id="f-message"
                  name="message"
                  rows={4}
                  placeholder="Message"
                  className={`${fieldCls} resize-y`}
                />
                <label htmlFor="f-message" className={labelCls}>
                  Message / additional requirements
                </label>
              </div>
            </div>

            {/* Honeypot */}
            <div className="hidden" aria-hidden>
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <label className="mt-6 flex items-start gap-3 text-sm text-muted-foreground">
              <input
                type="checkbox"
                name="consent"
                className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest"
                aria-invalid={!!errors["consent"]}
              />
              <span>
                I agree that Meridexglobal may store my details and contact me about this enquiry.
                See our{" "}
                <Link
                  to="/privacy-policy"
                  className="font-semibold text-forest underline underline-offset-4"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors["consent"] && <p className="mt-1.5 text-xs text-chilli">{errors["consent"]}</p>}

            {serverError && (
              <p
                className="mt-5 rounded-xl border border-chilli/30 bg-chilli/5 px-4 py-3 text-sm text-chilli"
                role="alert"
              >
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={state === "sending"}
              className="group mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-forest px-8 text-xs font-bold uppercase tracking-[0.18em] text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-soft disabled:opacity-70 md:w-auto"
            >
              {state === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                <>
                  Submit enquiry{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
