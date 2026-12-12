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
import { PHOTOCARD_TEMPLATES } from "@/data/templates/photocards";
import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";
import { ToolIcon } from "@/components/ui/ToolIcon";

const QUICK_SEARCH_CHIPS: Record<Locale, string[]> = {
  bn: ["আইডি কার্ড", "বিজনেস কার্ড", "ফটোকার্ড", "বিয়ের কার্ড", "মিম", "300x300", "বিজয়"],
  en: ["id card", "visiting card", "photocard", "wedding", "meme", "300x300", "bijoy"],
};

const HERO_SHOWCASE_ITEMS = [
  {
    id: "pc-news-tv-breaking",
    source: "photocard" as const,
    href: "/bangla-photocard-maker/#tpl=pc-news-tv-breaking",
    badge: { bn: "নিউজ কার্ড", en: "TV News" },
    title: { bn: "ব্রেকিং নিউজ ফটোকার্ড", en: "TV Breaking News" },
  },
  {
    id: "pc-quote-circle-cutout",
    source: "photocard" as const,
    href: "/bangla-photocard-maker/#tpl=pc-quote-circle-cutout",
    badge: { bn: "উক্তি ও কাটআউট", en: "Quote Cutout" },
    title: { bn: "সার্কেল পোর্ট্রেট উক্তি", en: "Circle Quote Card" },
  },
  {
    id: "corp-id-student-academic",
    source: "corporate" as const,
    href: "/id-card-maker/#tpl=corp-id-student-academic",
    badge: { bn: "আইডি কার্ড", en: "ID Card" },
    title: { bn: "শিক্ষার্থী আইডি কার্ড", en: "Student ID Card" },
  },
  {
    id: "corp-bcard-doctor-luxury",
    source: "corporate" as const,
    href: "/visiting-card-maker/#tpl=corp-bcard-doctor-luxury",
    badge: { bn: "ভিজিটিং কার্ড", en: "Visiting Card" },
    title: { bn: "ডাক্তার ও ব্যবসা কার্ড", en: "Doctor Visiting Card" },
  },
];

const PILLAR_STUDIOS = [
  {
    slug: "/bangla-photocard-maker",
    icon: "palette" as const,
    title: { bn: "নিউজ ও উক্তি ফটোকার্ড", en: "News & Quote Photocards" },
    desc: { bn: "টিভি, পত্রিকা, পোল ও ডিপি ফ্রেম", en: "TV, Newspaper, Polls & DP Frames" },
  },
  {
    slug: "/id-card-maker",
    icon: "id-card" as const,
    title: { bn: "আইডি কার্ড + বাল্ক CSV", en: "ID Cards + Bulk CSV" },
    desc: { bn: "স্কুল, অফিস, প্রেস ও A4 প্রিন্ট শিট", en: "Student, Office, Press & A4 PDF" },
  },
  {
    slug: "/visiting-card-maker",
    icon: "credit-card" as const,
    title: { bn: "ভিজিটিং ও বিজনেস কার্ড", en: "Visiting & Business Cards" },
    desc: { bn: "৩০০ DPI ও ৩ মিমি ব্লিড প্রিন্ট PDF", en: "300 DPI + 3mm Bleed Print PDF" },
  },
  {
    slug: "/digital-business-card",
    icon: "sparkles" as const,
    title: { bn: "ডিজিটাল QR কার্ড (9:16)", en: "Digital QR Card (9:16)" },
    desc: { bn: "হোয়াটসঅ্যাপ ও vCard শেয়ার", en: "WhatsApp-ready mobile vCard" },
  },
  {
    slug: "/wedding-card-maker",
    icon: "award" as const,
    title: { bn: "বিয়ে ও ওয়ালিমা কার্ড", en: "Wedding & Biyer Cards" },
    desc: { bn: "নিকাহ, প্রীতিভোজ ও ক্যালিগ্রাফি", en: "Nikah, Walima & Reception invites" },
  },
  {
    slug: "/birthday-card-maker",
    icon: "file-text" as const,
    title: { bn: "জন্মদিন, দোয়া ও মিম", en: "Birthday, Doa & Memes" },
    desc: { bn: "ছবি-নামসহ শুভেচ্ছা ও ভাইরাল মিম", en: "Photo wishes, Shok & Bangla Memes" },
  },
];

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
      {/* Visual-First Executive Hero */}
      <section className="pt-7 pb-10 sm:pt-10 sm:pb-12 border-b border-[#e5e1d8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eef7f5] border border-[#cde8e2] text-xs font-semibold text-[#0d5c54]">
              <span>
                {isBn
                  ? "১০০% ফ্রি · ওয়াটারমার্ক নেই · লগইন ছাড়াই"
                  : "100% Free · Zero Watermark · No Login"}
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#141817] leading-[1.2]">
                {isBn
                  ? "ফটোকার্ড, আইডি কার্ড ও ভিজিটিং কার্ড বানান ১ মিনিটে"
                  : "Design Photocards, ID Cards & Visiting Cards in 1 Minute"}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#4a524f] leading-relaxed max-w-xl">
                {isBn
                  ? "বাংলা নিউজ ফটোকার্ড, উক্তি, ডিপি ফ্রেম, অফিস/স্কুল আইডি, বিয়ের দাওয়াত, পাসপোর্ট ছবি ও PDF টুলস — সব এক জায়গায় সরাসরি ব্রাউজারে।"
                  : "Bangla news photocards, quotes, DP frames, office & student IDs, wedding invites, passport photos & PDF tools — directly in your browser."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={getLocalePath("/templates", locale)}
                className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>{isBn ? "সব টেমপ্লেট দেখুন (৭২টি)" : "Explore Templates (72)"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={getLocalePath("/bangla-photocard-maker", locale)}
                className="btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <span>{isBn ? "ফটোকার্ড বানান" : "Open Card Studio"}</span>
              </Link>
            </div>

            {/* Search Bar */}
            <div className="pt-1">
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
                  className="w-full pl-12 pr-11 py-3 text-sm sm:text-base bg-white border border-[#cfc9bc] rounded-xl text-[#141817] placeholder:text-[#707875] focus:border-[#0d5c54] focus:ring-2 focus:ring-[#0d5c54]/12 outline-none transition-all"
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

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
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
                    className="px-2.5 py-1 rounded-full bg-white border border-[#e5e1d8] text-[#4a524f] hover:border-[#0d5c54] hover:text-[#0d5c54] transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live 2x2 Visual Poster Showcase (Immediate Understanding) */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-3.5">
              {HERO_SHOWCASE_ITEMS.map((item) => {
                const tpl =
                  item.source === "photocard"
                    ? PHOTOCARD_TEMPLATES.find((p) => p.id === item.id)
                    : CORPORATE_TEMPLATES.find((c) => c.id === item.id);
                return (
                  <Link
                    key={item.id}
                    href={getLocalePath(item.href, locale)}
                    className="bg-white rounded-2xl border border-[#e5e1d8] p-2.5 shadow-xs hover:shadow-md transition-all group"
                  >
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#141817] border border-[#e5e1d8]">
                      {tpl && <TemplateThumbnail doc={tpl} className="w-full h-full" />}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-1.5 px-0.5">
                      <span className="text-xs font-bold text-[#141817] truncate group-hover:text-[#0d5c54]">
                        {item.title[locale]}
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#eef7f5] text-[#0d5c54]">
                        {item.badge[locale]}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6 Dedicated Design Studios (What Do You Want to Create Today?) */}
      {!query && (
        <section aria-labelledby="pillars-heading" className="py-8 border-b border-[#e5e1d8]">
          <div className="flex items-end justify-between gap-3 mb-4">
            <div>
              <h2 id="pillars-heading" className="text-lg sm:text-xl font-bold text-[#141817]">
                {isBn ? "আজ কী ডিজাইন করতে চান?" : "What Do You Want to Create Today?"}
              </h2>
              <p className="text-xs sm:text-sm text-[#4a524f]">
                {isBn
                  ? "প্রতিটি স্টুডিওতে বাংলা ফন্ট, ১-ক্লিক ব্যাকগ্রাউন্ড রিমুভ ও HD ডাউনলোড ফ্রি"
                  : "Every studio includes Bangla fonts, 1-click background removal & HD export free"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PILLAR_STUDIOS.map((studio) => (
              <Link
                key={studio.slug}
                href={getLocalePath(studio.slug, locale)}
                className="bg-white rounded-xl border border-[#e5e1d8] p-4 flex items-center justify-between gap-3 hover:border-[#0d5c54] hover:shadow-xs transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#eef7f5] flex items-center justify-center shrink-0">
                    <CorporateItemIcon name={studio.icon} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#141817] group-hover:text-[#0d5c54] truncate">
                      {studio.title[locale]}
                    </div>
                    <div className="text-xs text-[#52525b] truncate">{studio.desc[locale]}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#707875] group-hover:text-[#0d5c54] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Dedicated Corporate Branding & Print Suite Showcase */}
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
              <span>{isBn ? "সব ২০টি কর্পোরেট টেমপ্লেট" : "View all 20 templates"}</span>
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
