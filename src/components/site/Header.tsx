import { useRouterState } from "@tanstack/react-router";
import { SmartLink } from "./SmartLink";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Mail, Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { InstagramIcon, LinkedInIcon } from "./SocialIcons";
import { isAdminHref, isValidEmail } from "@/lib/validation";
import type { NavItem, SiteSettings } from "@/lib/types";

export function Header({ settings, nav }: { settings: SiteSettings; nav: NavItem[] }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const links = nav.filter((n) => n.location === "header" && !isAdminHref(n.href));
  const c = settings.contact;
  const email = isValidEmail(c.public_email) ? c.public_email : null;
  // White bar everywhere except at the very top of the home page, where it
  // floats transparently over the hero photo.
  const light = scrolled || !isHome;
  const linkTone = (href: string) =>
    light
      ? isActive(href)
        ? "text-forest"
        : "text-charcoal/70 hover:text-forest"
      : isActive(href)
        ? "text-gold"
        : "text-cream/85 hover:text-cream";
  const cta = settings.cta;

  return (
    <>
      {/* Top contact bar */}
      <div
        className={`relative z-50 hidden border-b border-border bg-ivory text-charcoal/75 ${c.show_top_bar ? "md:block" : ""}`}
      >
        <div className="container-x flex h-10 items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            {c.phone && (
              <a
                href={`tel:${c.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2 transition-colors hover:text-gold"
              >
                <Phone className="h-3.5 w-3.5 text-gold" /> {c.phone}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 transition-colors hover:text-gold"
              >
                <Mail className="h-3.5 w-3.5 text-gold" /> {email}
              </a>
            )}
            {c.address && <span className="hidden truncate lg:inline">{c.address}</span>}
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden tracking-[0.2em] uppercase text-charcoal/50 lg:inline">
              {settings.brand.tagline}
            </span>
            {c.linkedin_url && (
              <a
                href={c.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Meridexglobal on LinkedIn"
                className="hover:text-gold"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {c.show_instagram && c.instagram_url && (
              <a
                href={c.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Meridexglobal on Instagram"
                className="hover:text-gold"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ease-premium ${
          light
            ? "border-b border-border bg-ivory/95 shadow-soft backdrop-blur-md"
            : "bg-transparent"
        } ${isHome ? "-mb-[120px] md:-mb-[136px] lg:-mb-24" : ""}`}
      >
        <div className="container-x flex h-20 items-center justify-between md:h-24 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-8">
          <Logo src={settings.brand.logo_url} tone={light ? "dark" : "light"} />

          <nav aria-label="Main" className="hidden items-center justify-center gap-7 lg:flex">
            {links.map((l) => (
              <SmartLink
                key={l.id}
                href={l.href}
                data-status={isActive(l.href) ? "active" : undefined}
                className={`link-underline text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors ${linkTone(l.href)}`}
              >
                {l.label}
              </SmartLink>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-3">
            <SmartLink
              href={cta.href || "/quote"}
              className="group hidden h-11 items-center gap-2 rounded-full bg-gradient-gold px-6 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-foreground shadow-gold transition-all duration-300 hover:-translate-y-0.5 sm:inline-flex"
            >
              {cta.label || "Get a Quote"}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </SmartLink>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden ${light ? "border-forest/20 text-forest" : "border-cream/25 text-cream"}`}
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Smaller screens: keep every page link visible in a scrollable strip */}
        <nav aria-label="Main menu" className="lg:hidden">
          <div className="container-x flex h-10 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="mx-auto flex w-max items-center gap-5">
              {links.map((l) => (
                <SmartLink
                  key={l.id}
                  href={l.href}
                  data-status={isActive(l.href) ? "active" : undefined}
                  className={`link-underline shrink-0 whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors ${linkTone(l.href)}`}
                >
                  {l.label}
                </SmartLink>
              ))}
            </div>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] overflow-y-auto bg-ivory lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="container-x relative flex h-20 items-center justify-between">
              <Logo src={settings.brand.logo_url} tone="dark" compact />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest/20 text-forest"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <motion.nav
              className="container-x relative mt-6 flex flex-col"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
              }}
            >
              {links.map((l) => (
                <motion.div
                  key={l.id}
                  variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0 } }}
                  className="border-b border-border"
                >
                  <SmartLink
                    href={l.href}
                    className={`flex items-center justify-between py-4 font-display text-3xl ${isActive(l.href) ? "text-forest" : "text-charcoal/80"}`}
                  >
                    {l.label}
                    <ArrowRight
                      className={`h-5 w-5 ${isActive(l.href) ? "text-gold" : "opacity-40"}`}
                    />
                  </SmartLink>
                </motion.div>
              ))}
              <motion.div
                variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                className="mt-8 space-y-4"
              >
                <SmartLink
                  href={cta.href || "/quote"}
                  className="flex h-14 items-center justify-center rounded-full bg-gradient-gold text-xs font-bold uppercase tracking-[0.18em] text-gold-foreground"
                >
                  {cta.label || "Get a Quote"}
                </SmartLink>
                {c.phone && (
                  <a
                    href={`tel:${c.phone.replace(/\s/g, "")}`}
                    className="flex items-center justify-center gap-2 text-charcoal/80"
                  >
                    <Phone className="h-4 w-4 text-gold" /> {c.phone}
                  </a>
                )}
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
