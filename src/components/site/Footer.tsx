import { Link } from "@tanstack/react-router";
import { SmartLink } from "./SmartLink";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { InstagramIcon, LinkedInIcon } from "./SocialIcons";
import { isAdminHref, isValidEmail } from "@/lib/validation";
import type { Category, NavItem, SiteSettings } from "@/lib/types";

export function Footer({
  settings,
  nav,
  categories,
}: {
  settings: SiteSettings;
  nav: NavItem[];
  categories: Category[];
}) {
  const c = settings.contact;
  const email = isValidEmail(c.public_email) ? c.public_email : null;
  const links = nav.filter((n) => n.location === "footer" && !isAdminHref(n.href));
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-cream/75">
      <div className="container-x relative">

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo src={settings.brand.logo_url} />
            <p className="mt-6 max-w-sm text-sm leading-relaxed">
              {settings.brand.footer_description}
            </p>
            <div className="mt-6 flex gap-3">
              {c.linkedin_url && (
                <a
                  href={c.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/15 transition-colors hover:border-gold hover:text-gold"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
              )}
              {c.show_instagram && c.instagram_url && (
                <a
                  href={c.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/15 transition-colors hover:border-gold hover:text-gold"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-gold">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {links.map((l) => (
                <li key={l.id}>
                  <SmartLink href={l.href} className="transition-colors hover:text-gold">
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-gold">
              Products
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to="/products"
                    search={{ category: cat.slug }}
                    className="transition-colors hover:text-gold"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/products" className="transition-colors hover:text-gold">
                  All products
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-gold">
              Contact
            </h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="font-display text-lg tracking-[0.1em] text-cream">{c.company_name}</li>
              {c.phone && (
                <li>
                  <a
                    href={`tel:${c.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-3 hover:text-gold"
                  >
                    <Phone className="h-4 w-4 text-gold" /> {c.phone}
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-gold">
                    <Mail className="h-4 w-4 text-gold" /> {email}
                  </a>
                </li>
              )}
              {c.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{" "}
                  <span className="whitespace-pre-line">{c.address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/10 py-6 text-xs text-cream/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {c.company_name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-gold">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-gold">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
