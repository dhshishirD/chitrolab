import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { TEMPLATE_CATEGORIES } from "@/data/templates/categories";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { formatNumber, getLocalePath, type Locale } from "@/i18n/types";
import { SiteShell } from "@/components/layout/SiteShell";

export function TemplatesHubView({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#065f46] bg-[#ecfdf5] px-3 py-1 rounded-full mb-3">
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{isBn ? "রেডিমেড বাংলা টেমপ্লেট হাব" : "Ready-Made Bangla Templates"}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18181b]">
          {isBn
            ? "ফ্রি বাংলা টেমপ্লেট ক্যাটাগরি — এডিট ও ডাউনলোড করুন"
            : "Free Bangla Design Templates — Edit & Export"}
        </h1>
        <p className="mt-3 text-base text-[#52525b]">
          {isBn
            ? "নিউজ ফটোকার্ড, ভাইরাল মিম, ঈদ কার্ড, নির্বাচনী পোস্টার, শুভেচ্ছা কার্ড ও শপ অফার — লগইন ও ওয়াটারমার্ক ছাড়াই।"
            : "News photocards, viral memes, Eid cards, election posters, greetings & shop offers — no login or watermark."}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATE_CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={getLocalePath(`/templates/${cat.slug}`, locale)}
            className="studio-card studio-card-interactive rounded-2xl p-5 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46]">
                  {formatNumber(cat.templates.length, locale)}{" "}
                  {isBn ? "টি টেমপ্লেট" : "templates"}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#18181b] group-hover:text-[#0f766e]">
                {cat.title[locale]}
              </h2>
              <p className="mt-1.5 text-sm text-[#52525b] leading-relaxed">
                {cat.intro[locale]}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[#f3f1ec] flex items-center justify-between text-xs font-semibold text-[#0f766e]">
              <span>{isBn ? "টেমপ্লেট দেখুন ও এডিট করুন" : "Browse & Edit"}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/templates",
  title: "ফ্রি বাংলা টেমপ্লেট ক্যাটাগরি — নিউজ, মিম, ঈদ ও পোস্টার",
  description:
    "বাংলা ফটোকার্ড, ভাইরাল মিম, ঈদ শুভেচ্ছা, নির্বাচনী পোস্টার ও অনলাইন শপ অফারের ফ্রি টেমপ্লেট।",
});

export default function BanglaTemplatesPage() {
  return (
    <SiteShell locale="bn" currentPath="/templates">
      <TemplatesHubView locale="bn" />
    </SiteShell>
  );
}
