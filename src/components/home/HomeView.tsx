"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Fuse from "fuse.js";
import {
  ArrowRight,
  Award,
  Briefcase,
  Clock,
  CreditCard,
  FileSpreadsheet,
  FileText,
  IdCard,
  Lock,
  Palette,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { TOOLS, type ToolCategory, type ToolDefinition } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";
import { getRecentTools, type RecentToolUsage } from "@/lib/storage/recent";
import { CORPORATE_TEMPLATES } from "@/data/templates/corporate";
import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";
import { ToolIcon } from "@/components/ui/ToolIcon";

const QUICK_SEARCH_CHIPS: Record<Locale, string[]> = {
  bn: ["বিজনেস কার্ড", "ক্যাশ মেমো", "লোগো", "ফটোকার্ড", "মিম", "100kb", "বিজয়"],
  en: ["business card", "cash memo", "logo", "photocard", "meme", "100kb", "bijoy"],
};

const CORPORATE_QUICK_ITEMS = [
  {
    id: "corp-bcard-emerald",
    icon: "credit-card" as const,
    title: { bn: "বিজনেস কার্ড", en: "Business Card" },
    meta: { bn: "3.5×2 ইঞ্চি · 300 DPI", en: "3.5×2 in · 300 DPI" },
  },
  {
    id: "corp-id-card-vertical",
    icon: "id-card" as const,
    title: { bn: "অফিস আইডি কার্ড", en: "Office ID Card" },
    meta: { bn: "CR80 · কর্মী ও ইভেন্ট", en: "CR80 · Staff & Event" },
  },
  {
    id: "corp-cash-memo",
    icon: "receipt" as const,
    title: { bn: "ক্যাশ মেমো", en: "Cash Memo" },
    meta: { bn: "A5 · দোকান ও ব্যবসা", en: "A5 · Shop & Retail" },
  },
  {
    id: "corp-invoice-a4",
    icon: "spreadsheet" as const,
    title: { bn: "কর্পোরেট ইনভয়েস", en: "Corporate Invoice" },
    meta: { bn: "A4 · প্রফেশনাল বিল", en: "A4 · Pro Billing" },
  },
  {
    id: "corp-letterhead-a4",
    icon: "file-text" as const,
    title: { bn: "কোম্পানি লেটারহেড", en: "Letterhead Pad" },
    meta: { bn: "A4 · অফিসিয়াল প্যাড", en: "A4 · Official Pad" },
  },
  {
    id: "corp-logo-geometric",
    icon: "sparkles" as const,
    title: { bn: "লোগো ও মনোগ্রাম", en: "Logo & Monogram" },
    meta: { bn: "1080×1080 · ব্র্যান্ড মার্ক", en: "1080×1080 · Brand Mark" },
  },
  {
    id: "corp-certificate-landscape",
    icon: "award" as const,
    title: { bn: "সার্টিফিকেট / সনদ", en: "Certificate" },
    meta: { bn: "A4 ল্যান্ডস্কেপ · ট্রেনিং", en: "A4 Landscape · Award" },
  },
  {
    id: "corp-menu-card",
    icon: "palette" as const,
    title: { bn: "মেনু, ভাউচার ও ব্যানার", en: "Menu, Voucher & Banner" },
    meta: { bn: "ক্যাফে, শপ ও স্ট্যান্ডি", en: "Cafe, Shop & Standee" },
  },
];

function CorporateItemIcon({ name }: { name: (typeof CORPORATE_QUICK_ITEMS)[number]["icon"] }) {
  const cls = "w-4 h-4 text-[#0d5c54]";
  switch (name) {
    case "credit-card":
      return <CreditCard className={cls} />;
    case "id-card":
      return <IdCard className={cls} />;
    case "receipt":
      return <Receipt className={cls} />;
    case "spreadsheet":
      return <FileSpreadsheet className={cls} />;
    case "file-text":
      return <FileText className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "award":
      return <Award className={cls} />;
    case "palette":
      return <Palette className={cls} />;
  }
}

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const isBn = locale === "bn";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ToolCategory>("all");
  const [recent, setRecent] = useState<RecentToolUsage[]>([]);

  useEffect(() => {
    setRecent(getRecentTools());
  }, []);

  const fuse = useMemo(
    () =>
      new Fuse(TOOLS, {
        threshold: 0.4,
        ignoreLocation: true,
        keys: [
          { name: "shortTitle.bn", weight: 2 },
          { name: "shortTitle.en", weight: 2 },
          { name: "title.bn", weight: 1.5 },
          { name: "title.en", weight: 1.5 },
          { name: "searchKeywords", weight: 2.5 },
          { name: "tagline.bn", weight: 1 },
          { name: "tagline.en", weight: 1 },
        ],
      }),
    []
  );

  const filteredTools: ToolDefinition[] = useMemo(() => {
    const trimmed = query.trim();
    const baseList = trimmed ? fuse.search(trimmed).map((r) => r.item) : TOOLS;
    if (category === "all") return baseList;
    return baseList.filter((item) => item.category === category);
  }, [query, category, fuse]);

  const categories: Array<{ key: "all" | ToolCategory; label: string }> = [
    { key: "all", label: t.sections.categoryAll },
    { key: "design", label: t.sections.categoryDesign },
    { key: "image", label: t.sections.categoryImage },
    { key: "bangla", label: t.sections.categoryBangla },
    { key: "utility", label: t.sections.categoryUtility },
  ];

  const recentToolObjects = recent
    .map((r) => TOOLS.find((tool) => tool.id === r.toolId))
    .filter((tool): tool is ToolDefinition => Boolean(tool));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Executive Bespoke Studio Hero */}
      <section className="pt-8 pb-10 sm:pt-12 sm:pb-12 border-b border-[#e5e1d8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c54] mb-3">
                {isBn
                  ? "বাংলাদেশি কর্পোরেট ব্র্যান্ডিং ও ডিজাইন স্টুডিও"
                  : "Bangladesh Corporate Branding & Design Studio"}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#141817] leading-[1.18]">
                {t.hero.headline}
              </h1>
              <p className="mt-4 text-base text-[#4a524f] leading-relaxed max-w-xl">
                {t.hero.subheadline}
              </p>
            </div>

            {/* Search Bar */}
            <div className="mt-7">
              <div className="relative">
                <Search
                  className="w-5 h-5 text-[#707875] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="home-tool-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full pl-12 pr-11 py-3.5 text-sm sm:text-base bg-white border border-[#cfc9bc] rounded-lg text-[#141817] placeholder:text-[#707875] focus:border-[#0d5c54] focus:ring-2 focus:ring-[#0d5c54]/12 outline-none transition-all"
                  aria-label={t.hero.searchPlaceholder}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#707875] hover:bg-[#f2efe9]"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[#707875] font-medium mr-1">
                  {t.hero.searchTryExamples}
                </span>
                {QUICK_SEARCH_CHIPS[locale].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setCategory("all");
                      setQuery(chip);
                    }}
                    className="px-2.5 py-1 rounded bg-white border border-[#e5e1d8] text-[#4a524f] hover:border-[#0d5c54] hover:text-[#0d5c54] transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Executive Studio Summary Panel */}
          <div className="lg:col-span-5 bg-[#141817] text-[#faf8f4] rounded-xl p-6 sm:p-7 flex flex-col justify-between border border-[#272c2a]">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#99f6e4]">
                  {isBn ? "ব্র্যান্ড কিট ও প্রিন্ট স্যুট" : "Brand Kit & Print Suite"}
                </span>
                <span className="text-xs font-medium text-[#faf8f4]/75">
                  {isBn ? "০৳ · লগইন ছাড়া" : "Free · No Login"}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold leading-snug text-white">
                {isBn
                  ? "আপনার ব্যবসার সম্পূর্ণ ব্র্যান্ডিং ও প্রিন্ট এখন এক জায়গায়"
                  : "Complete corporate branding & print templates in one workspace"}
              </h2>
              <p className="mt-2 text-sm text-[#d4d4d8] leading-relaxed">
                {isBn
                  ? "লোগো, রঙ ও পছন্দের বাংলা-ইংরেজি ফন্ট একবার সেভ করুন—বিজনেস কার্ড, আইডি কার্ড, ক্যাশ মেমো, ইনভয়েস ও লেটারহেডে অটো বসে যাবে।"
                  : "Save your logo, colors, and preferred Bangla/English font once—apply automatically to Business Cards, ID Cards, Cash Memos & Invoices."}
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg bg-white/5 border border-white/10 py-2.5 px-2">
                  <div className="text-lg font-bold text-[#5eead4]">
                    {isBn ? "১৩টি" : "13"}
                  </div>
                  <div className="text-[11px] text-[#d4d4d8]">
                    {isBn ? "ফ্রি টুল" : "Free Tools"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 py-2.5 px-2">
                  <div className="text-lg font-bold text-[#5eead4]">
                    {isBn ? "১৬টি" : "16"}
                  </div>
                  <div className="text-[11px] text-[#d4d4d8]">
                    {isBn ? "প্রিন্ট কিট" : "Print Kits"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 py-2.5 px-2">
                  <div className="text-lg font-bold text-[#5eead4]">
                    {isBn ? "১৯টি" : "19"}
                  </div>
                  <div className="text-[11px] text-[#d4d4d8]">
                    {isBn ? "জনপ্রিয় ফন্ট" : "Popular Fonts"}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <Link
                href={getLocalePath("/corporate-branding", locale)}
                className="flex-1 bg-[#0d5c54] hover:bg-[#0f6d63] text-white font-semibold py-2.5 px-4 rounded-lg text-sm inline-flex items-center justify-center gap-2 transition-colors border border-[#147a70]"
              >
                <Briefcase className="w-4 h-4" />
                <span>{isBn ? "কর্পোরেট স্টুডিও খুলুন" : "Open Brand Studio"}</span>
              </Link>
              <Link
                href={getLocalePath("/templates", locale)}
                className="bg-white/10 hover:bg-white/15 text-white font-medium py-2.5 px-4 rounded-lg text-sm inline-flex items-center justify-center gap-1.5 transition-colors border border-white/15"
              >
                <span>{isBn ? "সব টেমপ্লেট" : "Templates"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Corporate Branding & Print Suite Showcase (Above Main Grid) */}
      {!query && (
        <section
          aria-labelledby="corporate-suite-heading"
          className="py-9 border-b border-[#e5e1d8]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <h2
                id="corporate-suite-heading"
                className="text-xl sm:text-2xl font-bold text-[#141817]"
              >
                {isBn
                  ? "কর্পোরেট ব্র্যান্ডিং ও প্রিন্ট স্যুট"
                  : "Corporate Branding & Print Suite"}
              </h2>
              <p className="text-sm text-[#4a524f] mt-0.5">
                {isBn
                  ? "সরাসরি যেকোনো আইটেমে ক্লিক করে ব্র্যান্ড কিটসহ এডিট ও 300 DPI ডাউনলোড করুন"
                  : "Click any item to launch straight into the editor with 1-click Brand Kit support"}
              </p>
            </div>
            <Link
              href={getLocalePath("/corporate-branding", locale)}
              className="text-sm font-semibold text-[#0d5c54] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{isBn ? "সব ১৬টি কর্পোরেট টেমপ্লেট" : "View all 16 templates"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {CORPORATE_QUICK_ITEMS.map((item) => {
              const tpl = CORPORATE_TEMPLATES.find((t) => t.id === item.id);
              return (
                <Link
                  key={item.id}
                  href={`${getLocalePath("/corporate-branding", locale)}/#tpl=${item.id}`}
                  className="studio-card studio-card-interactive rounded-xl p-3 flex flex-col justify-between group"
                >
                  <div className="h-32 sm:h-36 w-full rounded-lg overflow-hidden bg-[#faf8f4] border border-[#e5e1d8] flex items-center justify-center p-1.5">
                    {tpl ? (
                      <TemplateThumbnail doc={tpl} className="w-full h-full" />
                    ) : (
                      <CorporateItemIcon name={item.icon} />
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#141817] group-hover:text-[#0d5c54] transition-colors truncate">
                        {item.title[locale]}
                      </div>
                      <div className="text-[11px] text-[#707875] mt-0.5 truncate">
                        {item.meta[locale]}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#707875] group-hover:text-[#0d5c54] shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Activity Strip */}
      {recentToolObjects.length > 0 && !query && (
        <section className="pt-7 pb-1">
          <div className="flex items-center gap-2 mb-2.5">
            <Clock className="w-4 h-4 text-[#0d5c54]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4a524f]">
              {t.sections.recentWorks}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentToolObjects.map((tool) => (
              <Link
                key={tool.id}
                href={getLocalePath(`/${tool.slug}`, locale)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#e5e1d8] hover:border-[#0d5c54] text-xs sm:text-sm font-medium text-[#141817] transition-colors"
              >
                <ToolIcon name={tool.icon} className="w-3.5 h-3.5 text-[#0d5c54]" />
                <span>{tool.shortTitle[locale]}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Category Filter + Full Tool Directory */}
      <section aria-labelledby="all-tools-heading" className="py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2
              id="all-tools-heading"
              className="text-xl sm:text-2xl font-bold text-[#141817]"
            >
              {t.sections.allTools}
            </h2>
            <p className="text-sm text-[#4a524f] mt-0.5">
              {t.sections.allToolsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist">
            {categories.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#141817] text-white"
                      : "bg-white text-[#4a524f] border border-[#e5e1d8] hover:bg-[#f2efe9]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="studio-card rounded-xl p-8 text-center">
            <p className="text-sm text-[#4a524f]">{t.hero.searchNoResults}</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="mt-4 btn-secondary px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              {t.sections.categoryAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => {
              const isLive = tool.status === "live";
              return (
                <Link
                  key={tool.id}
                  href={getLocalePath(`/${tool.slug}`, locale)}
                  className="studio-card studio-card-interactive rounded-xl p-5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#f2efe9] group-hover:bg-[#eef7f5] text-[#141817] group-hover:text-[#0d5c54] flex items-center justify-center transition-colors">
                        <ToolIcon name={tool.icon} className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold tracking-wide text-[#094640] bg-[#eef7f5] px-2 py-0.5 rounded">
                        {isLive ? t.sections.freeBadge : t.sections.comingNext}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base sm:text-lg font-bold text-[#141817] group-hover:text-[#0d5c54] transition-colors">
                      {tool.shortTitle[locale]}
                    </h3>
                    <p className="mt-1 text-sm text-[#4a524f] leading-relaxed">
                      {tool.tagline[locale]}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#f2efe9] flex items-center justify-between text-xs font-semibold text-[#0d5c54]">
                    <span>{t.sections.openTool}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Privacy & Zero-Server Trust Strip */}
      <section className="my-6">
        <div className="studio-card rounded-xl p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-10 h-10 rounded-lg bg-[#eef7f5] text-[#0d5c54] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#141817]">
                {t.sections.privacyTitle}
              </h2>
              <p className="mt-1 text-sm text-[#4a524f] leading-relaxed">
                {t.sections.privacyDesc}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#4a524f] bg-[#faf8f4] border border-[#e5e1d8] px-3.5 py-2 rounded-lg shrink-0">
            <Lock className="w-4 h-4 text-[#0d5c54]" />
            <span>
              {isBn ? "সার্ভারে ছবি সংরক্ষণ নয়" : "Zero server file storage"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
