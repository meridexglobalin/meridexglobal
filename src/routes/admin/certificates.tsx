import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/certificates")({ component: CertificatesAdmin });

function CertificatesAdmin() {
  return (
    <CrudManager
      table="certifications"
      title="Certificates"
      singular="certificate"
      description="Certificates only appear on the website after you deliberately mark them as verified AND published. Templates below are unpublished."
      rowTitle={(r) => String(r.title)}
      rowSubtitle={(r) => String(r.issuing_authority ?? "")}
      rowImage={(r) => (r.logo_url as string) ?? null}
      badges={(r) => [
        r.is_verified
          ? { label: "Verified", tone: "ok" }
          : { label: "Not verified", tone: "muted" },
        r.is_published ? { label: "Published", tone: "ok" } : { label: "Draft", tone: "muted" },
      ]}
      beforeSave={(v) =>
        v["is_published"] && !v["is_verified"] ? "Verify the certificate before publishing it." : v
      }
      fields={[
        { key: "title", label: "Certificate name", required: true },
        { key: "issuing_authority", label: "Issuing authority" },
        { key: "certificate_number", label: "Certificate / registration number" },
        { key: "expiry_date", label: "Expiry date", type: "date" },
        { key: "description", label: "Short description", type: "textarea" },
        { key: "logo_url", label: "Logo", type: "image", folder: "certificates" },
        {
          key: "document_url",
          label: "Certificate document (PDF or image)",
          type: "file",
          folder: "certificates",
        },
        { key: "verification_url", label: "Official verification link", type: "url", full: true },
        {
          key: "is_verified",
          label: "I have verified this certificate is genuine and current",
          type: "switch",
          help: "Required before publishing.",
        },
        { key: "is_published", label: "Published on website", type: "switch" },
      ]}
    />
  );
}
