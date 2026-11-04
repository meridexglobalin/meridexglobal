import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LegalPage } from "@/components/site/LegalPage";
import { pageQuery, siteChromeQuery } from "@/lib/content.queries";
import { buildMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/privacy-policy")({
  loader: async ({ context }) => {
    const [chrome, page] = await Promise.all([
      context.queryClient.ensureQueryData(siteChromeQuery()),
      context.queryClient.ensureQueryData(pageQuery("privacy-policy")),
    ]);
    return { chrome, published: !!page };
  },
  head: ({ loaderData }) =>
    buildMeta({
      path: "/privacy-policy",
      title: "Privacy Policy | MERIDEX GLOBAL",
      description: "How Meridexglobal handles information submitted through this website.",
      chrome: loaderData?.chrome,
      noindex: !loaderData?.published,
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { data } = useSuspenseQuery(pageQuery("privacy-policy"));
  return <LegalPage page={data} fallbackTitle="Privacy Policy" />;
}
