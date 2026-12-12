import { SITE_CONFIG } from "@/config/site";
import { buildBaseMetadata, buildWebsiteJsonLd } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { HomeView } from "@/components/home/HomeView";

export const metadata = buildBaseMetadata({
  locale: "en",
  path: "/",
  title: `${SITE_CONFIG.brand.en} — Free Bangla Online Design & Utility Tools`,
  description: SITE_CONFIG.description.en,
});

export default function EnglishHomePage() {
  const websiteJsonLd = buildWebsiteJsonLd("en");

  return (
    <SiteShell locale="en" currentPath="/">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <HomeView locale="en" />
    </SiteShell>
  );
}
