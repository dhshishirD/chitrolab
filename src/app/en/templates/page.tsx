import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { TemplatesGalleryClient } from "@/components/templates/TemplatesGalleryClient";

export const metadata = buildBaseMetadata({
  locale: "en",
  path: "/templates",
  title: "Bangla Design Template Gallery — Photocards, Memes & Corporate Print",
  description:
    "Browse 49+ ready-made Bangla photocard, quote, podcast, viral meme, business card, cash memo, and logo templates free.",
});

export default function EnglishTemplatesPage() {
  return (
    <SiteShell locale="en" currentPath="/templates">
      <TemplatesGalleryClient locale="en" />
    </SiteShell>
  );
}
