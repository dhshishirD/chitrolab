import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { TemplatesGalleryClient } from "@/components/templates/TemplatesGalleryClient";

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/templates",
  title: "রেডিমেড বাংলা টেমপ্লেট গ্যালারি — ফটোকার্ড, মিম, বিজনেস কার্ড ও প্রিন্ট",
  description:
    "৪৯+ রেডিমেড বাংলা ফটোকার্ড, উক্তি, পডকাস্ট, ভাইরাল মিম, বিজনেস কার্ড, ক্যাশ মেমো, লোগো ও নির্বাচনী পোস্টার টেমপ্লেট ফ্রি এডিট করুন।",
});

export default function BanglaTemplatesPage() {
  return (
    <SiteShell locale="bn" currentPath="/templates">
      <TemplatesGalleryClient locale="bn" />
    </SiteShell>
  );
}
