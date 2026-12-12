import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { TemplatesHubView } from "@/app/templates/page";

export const metadata = buildBaseMetadata({
  locale: "en",
  path: "/templates",
  title: "Free Bangla Design Templates — News, Memes, Eid & Posters",
  description:
    "Browse free Bangla photocard, viral meme, Eid greeting, election poster, and shop offer templates.",
});

export default function EnglishTemplatesPage() {
  return (
    <SiteShell locale="en" currentPath="/templates">
      <TemplatesHubView locale="en" />
    </SiteShell>
  );
}
