import { SITE_CONFIG } from "@/config/site";
import { buildBaseMetadata, buildWebsiteJsonLd } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { HomeView } from "@/components/home/HomeView";

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/",
  title: `${SITE_CONFIG.brand.bn} — ফ্রি বাংলা ডিজাইন ও অনলাইন টুলস`,
  description: SITE_CONFIG.description.bn,
});

export default function BanglaHomePage() {
  const websiteJsonLd = buildWebsiteJsonLd("bn");

  return (
    <SiteShell locale="bn" currentPath="/">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <HomeView locale="bn" />
    </SiteShell>
  );
}
