import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Reveal, SectionHeading } from "./Reveal";
import { EnquiryForm } from "./EnquiryForm";
import { InstagramIcon, LinkedInIcon } from "./SocialIcons";
import { isValidEmail } from "@/lib/validation";
import type { HomeSection, ProductWithCategory, SiteSettings } from "@/lib/types";

export function ContactBlock({
  settings,
  products,
  section,
  defaultProduct,
  sourcePage,
  showHeading = true,
}: {
  settings: SiteSettings;
  products: ProductWithCategory[];
  section?: HomeSection | undefined;
  defaultProduct?: string | undefined;
  sourcePage: string;
  showHeading?: boolean;
}) {
  const c = settings.contact;
  const email = isValidEmail(c.public_email) ? c.public_email : null;
  const wa = c.whatsapp?.replace(/[^\d]/g, "");
  return (
    <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
      <div>
        {showHeading && (
          <SectionHeading
            align="left"
            eyebrow={section?.eyebrow ?? "Contact"}
            title={section?.title ?? "Start a trade conversation"}
            description={section?.description}
          />
        )}
        <Reveal delay={0.1}>
          <div className="mt-10 space-y-4">
            <p className="font-display text-2xl font-semibold tracking-[0.12em] text-forest">
              {c.company_name}
            </p>
            {c.phone && (
              <ContactRow icon={<Phone className="h-5 w-5" />} label="Phone">
                <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-forest">
                  {c.phone}
                </a>
              </ContactRow>
            )}
            {wa && (
              <ContactRow icon={<MessageCircle className="h-5 w-5" />} label="WhatsApp">
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-forest"
                >
                  {c.whatsapp}
                </a>
              </ContactRow>
            )}
            {email && (
              <ContactRow icon={<Mail className="h-5 w-5" />} label="Email">
                <a href={`mailto:${email}`} className="hover:text-forest">
                  {email}
                </a>
              </ContactRow>
            )}
            {c.address && (
              <ContactRow icon={<MapPin className="h-5 w-5" />} label="Office">
                <span className="whitespace-pre-line">{c.address}</span>
              </ContactRow>
            )}
            {c.business_hours && (
              <ContactRow icon={<Clock className="h-5 w-5" />} label="Hours">
                {c.business_hours}
              </ContactRow>
            )}
          </div>
          <div className="mt-8 flex gap-3">
            {c.linkedin_url && (
              <a
                href={c.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-forest transition-all hover:border-forest hover:bg-forest hover:text-cream"
              >
                <LinkedInIcon className="h-4 w-4" /> LinkedIn
              </a>
            )}
            {c.show_instagram && c.instagram_url && (
              <a
                href={c.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-forest transition-all hover:border-forest hover:bg-forest hover:text-cream"
              >
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            )}
          </div>
        </Reveal>
      </div>
      <Reveal delay={0.15}>
        <EnquiryForm products={products} defaultProduct={defaultProduct} sourcePage={sourcePage} />
      </Reveal>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-gold">
        {icon}
      </span>
      <div>
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
        <div className="mt-0.5 text-base font-medium text-charcoal">{children}</div>
      </div>
    </div>
  );
}
