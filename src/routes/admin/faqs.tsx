import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";

export const Route = createFileRoute("/admin/faqs")({ component: FaqsAdmin });

function FaqsAdmin() {
  return (
    <CrudManager
      table="faqs"
      title="FAQs"
      singular="question"
      description="The first six published questions appear on the homepage; all appear on the FAQ page."
      visibilityKey="is_published"
      rowTitle={(r) => String(r.question)}
      rowSubtitle={(r) => String(r.answer ?? "")}
      defaults={{ is_published: true }}
      fields={[
        { key: "question", label: "Question", required: true, full: true },
        { key: "answer", label: "Answer", type: "textarea", required: true },
        { key: "is_published", label: "Published", type: "switch" },
      ]}
    />
  );
}
