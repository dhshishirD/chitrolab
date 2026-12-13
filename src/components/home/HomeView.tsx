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
  Layers,
  Lock,
  Palette,
  Receipt,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { TOOLS, type ToolCategory, type ToolDefinition } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";
import { getRecentTools, type RecentToolUsage } from "@/lib/storage/recent";
import { CORPORATE_TEMPLATES } from "@/data/templates/corporate";
import { PHOTOCARD_TEMPLATES } from "@/data/templates/photocards";
import { MEME_TEMPLATES } from "@/data/templates/memes";
import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";
import { ToolIcon } from "@/components/ui/ToolIcon";

const QUICK_SEARCH_CHIPS: Record<Locale, string[]> = {
  bn: ["আইডি কার্ড", "বিজনেস কার্ড", "ফটোকার্ড", "লেটারহেড", "সার্টিফিকেট", "300x300", "বিজয়"],
  en: ["id card", "visiting card", "photocard", "letterhead", "certificate", "300x300", "bijoy"],
};

const HERO_SHOWCASE_ITEMS: Array<{
  id: string;
  source: "photocard" | "corporate" | "meme";
  href: string;
  badge: { bn: string; en: string };
  title: { bn: string; en: string };
}> = [
  {
    id: "pc-curated-quote-knowledge-and-humility",
    source: "photocard",
    href: "/bangla-photocard-maker/#tpl=pc-curated-quote-knowledge-and-humility",
    badge: { bn: "বাংলা উক্তি", en: "Quote Card" },
    title: { bn: "জ্ঞানের প্রকৃত আলো", en: "Light of True Knowledge" },
  },
  {
    id: "meme-curated-chai-stall-philosopher",
    source: "meme",
    href: "/bangla-meme-generator/#tpl=meme-curated-chai-stall-philosopher",
    badge: { bn: "বাংলা মিম", en: "Bangla Meme" },
    title: { bn: "টং দোকানের দার্শনিক", en: "Chai Stall Philosopher" },
  },
  {
    id: "tpl-svg-news-1",
    source: "photocard",
    href: "/bangla-photocard-maker/#tpl=tpl-svg-news-1",
    badge: { bn: "ব্রেকিং নিউজ", en: "News Card" },
    title: { bn: "ব্রেকিং নিউজ ফটোকার্ড", en: "Breaking News Red" },
  },
  {
    id: "corp-bcard-svg-7-front",
    source: "corporate",
    href: "/visiting-card-maker/#tpl=corp-bcard-svg-7-front",
    badge: { bn: "ভিজিটিং কার্ড", en: "Business Card" },
    title: { bn: "মোজাইক বিজনেস কার্ড", en: "Mosaic Visiting Card" },
  },
];

interface CategoryShelf {
  id: string;
  title: { bn: string; en: string };
  subtitle: { bn: string; en: string };
  seeMoreHref: string;
  seeMoreLabel: { bn: string; en: string };
  aspectClass: string;
  gridClass: string;
  items: Array<{
    id: string;
    source: "photocard" | "corporate" | "meme";
    href: string;
    label: { bn: string; en: string };
  }>;
}

const CATEGORY_SHELVES: CategoryShelf[] = [
  {
    id: "bangla-quotes",
    title: { bn: "নতুন বাংলা উক্তি ও কোট ফটোকার্ড", en: "Latest Bangla Quote Photocards" },
    subtitle: {
      bn: "মননশীলতা, প্রজ্ঞা, অনুপ্রেরণা ও জীবনের সুন্দর উক্তি — বাংলা ও ইংরেজি ফন্টে এডিটেবল",
      en: "Mindfulness, wisdom, resilience & life quotes — fully editable in Bangla",
    },
    seeMoreHref: "/bangla-photocard-maker/",
    seeMoreLabel: { bn: "সব উক্তি ফটোকার্ড দেখুন", en: "See More Quote Cards" },
    aspectClass: "aspect-square",
    gridClass: "grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "pc-curated-quote-riverbank-stillness", source: "photocard", href: "/bangla-photocard-maker/#tpl=pc-curated-quote-riverbank-stillness", label: { bn: "নদীর পাড়ে নীরব সময়", en: "Stillness by the River" } },
      { id: "pc-curated-quote-knowledge-and-humility", source: "photocard", href: "/bangla-photocard-maker/#tpl=pc-curated-quote-knowledge-and-humility", label: { bn: "জ্ঞানের প্রকৃত আলো", en: "Light of True Knowledge" } },
      { id: "pc-curated-quote-trust-in-the-almighty", source: "photocard", href: "/bangla-photocard-maker/#tpl=pc-curated-quote-trust-in-the-almighty", label: { bn: "তাওয়াক্কুল ও ভরসা", en: "Sufficient Is Reliance" } },
      { id: "pc-curated-quote-beauty-of-the-journey", source: "photocard", href: "/bangla-photocard-maker/#tpl=pc-curated-quote-beauty-of-the-journey", label: { bn: "সুন্দর পথচলা", en: "Joy of the Open Road" } },
    ],
  },
  {
    id: "bangla-memes",
    title: { bn: "নতুন বাংলা ও দেশি মিম টেমপ্লেট", en: "Latest Bangla & Desi Meme Templates" },
    subtitle: {
      bn: "টং দোকানের আড্ডা, অফিস, বন্ধুত্ব ও ভাইরাল রিঅ্যাকশন মিম — ১ ক্লিকে এডিট করুন",
      en: "Tong adda, office, friendship & viral reaction memes — edit in one click",
    },
    seeMoreHref: "/bangla-meme-generator/",
    seeMoreLabel: { bn: "সব মিম টেমপ্লেট দেখুন", en: "See More Meme Templates" },
    aspectClass: "aspect-square",
    gridClass: "grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "meme-curated-chai-stall-philosopher", source: "meme", href: "/bangla-meme-generator/#tpl=meme-curated-chai-stall-philosopher", label: { bn: "টং দোকানের দার্শনিক", en: "Chai Stall Philosopher" } },
      { id: "meme-curated-desi-math-brain", source: "meme", href: "/bangla-meme-generator/#tpl=meme-curated-desi-math-brain", label: { bn: "হিসাব মেলে না ভাই", en: "Desi Math Brain" } },
      { id: "meme-curated-midnight-phone-with-cat", source: "meme", href: "/bangla-meme-generator/#tpl=meme-curated-midnight-phone-with-cat", label: { bn: "রাত ৩টায় ফোনের স্ক্রিন", en: "Midnight Phone Check" } },
      { id: "meme-curated-desi-sains-stonks", source: "meme", href: "/bangla-meme-generator/#tpl=meme-curated-desi-sains-stonks", label: { bn: "সায়েন্স (দেশি স্টংকস)", en: "Sains (Desi Stonks)" } },
    ],
  },
  {
    id: "news-infographics",
    title: { bn: "নিউজ ও ইনফোগ্রাফিক ফটোকার্ড", en: "News & Infographic Photocards" },
    subtitle: {
      bn: "ব্রেকিং নিউজ, টাইমলাইন, ডেটা টেবিল ও স্পোর্টস স্কোরকার্ড — সব বাংলা ফন্টে এডিটেবল",
      en: "Breaking news, timelines, data tables & sports scorecards — fully editable",
    },
    seeMoreHref: "/bangla-photocard-maker/",
    seeMoreLabel: { bn: "সব নিউজ ফটোকার্ড দেখুন", en: "See More News Cards" },
    aspectClass: "aspect-[4/5]",
    gridClass: "grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "tpl-svg-news-1", source: "photocard", href: "/bangla-photocard-maker/#tpl=tpl-svg-news-1", label: { bn: "ব্রেকিং নিউজ রেড", en: "Breaking News Red" } },
      { id: "tpl-svg-news-2", source: "photocard", href: "/bangla-photocard-maker/#tpl=tpl-svg-news-2", label: { bn: "টাইমলাইন ইনফোগ্রাফিক", en: "Timeline Infographic" } },
      { id: "tpl-svg-news-17", source: "photocard", href: "/bangla-photocard-maker/#tpl=tpl-svg-news-17", label: { bn: "ক্রিকেট স্কোরকার্ড", en: "Cricket Scorecard" } },
      { id: "tpl-svg-news-18", source: "photocard", href: "/bangla-photocard-maker/#tpl=tpl-svg-news-18", label: { bn: "তুলনামূলক তথ্যচিত্র", en: "Comparison Table" } },
    ],
  },
  {
    id: "business-cards",
    title: { bn: "বিজনেস ও ভিজিটিং কার্ড (300 DPI)", en: "Business & Visiting Cards (300 DPI)" },
    subtitle: {
      bn: "কর্পোরেট ও আধুনিক ভিজিটিং কার্ড — ফ্রন্ট ও ব্যাক সাইডসহ প্রিন্ট-রেডি ডাউনলোড",
      en: "Modern corporate visiting cards — Front & Back print-ready templates",
    },
    seeMoreHref: "/visiting-card-maker/",
    seeMoreLabel: { bn: "সব বিজনেস কার্ড দেখুন", en: "See More Visiting Cards" },
    aspectClass: "aspect-[7/4]",
    gridClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "corp-bcard-svg-1-front", source: "corporate", href: "/visiting-card-maker/#tpl=corp-bcard-svg-1-front", label: { bn: "নেভি ও রেড স্প্লিট", en: "Navy & Red Split" } },
      { id: "corp-bcard-svg-7-front", source: "corporate", href: "/visiting-card-maker/#tpl=corp-bcard-svg-7-front", label: { bn: "সায়ান ট্রায়াঙ্গেল মোজাইক", en: "Cyan Triangle Mosaic" } },
      { id: "corp-bcard-svg-8-front", source: "corporate", href: "/visiting-card-maker/#tpl=corp-bcard-svg-8-front", label: { bn: "ক্রিমসন রিবন ও ওয়েভ", en: "Crimson Ribbon Wave" } },
      { id: "corp-bcard-svg-2-front", source: "corporate", href: "/visiting-card-maker/#tpl=corp-bcard-svg-2-front", label: { bn: "লাইম গ্রিন কর্পোরেট", en: "Lime Green Corporate" } },
    ],
  },
  {
    id: "id-cards",
    title: { bn: "আইডি কার্ড — স্কুল, প্রেস ও অফিস", en: "ID Cards — School, Press & Office" },
    subtitle: {
      bn: "শিক্ষার্থী, সাংবাদিক, কর্পোরেট ও স্টাফ আইডি কার্ড (ছবি ও QR কোডসহ)",
      en: "Student, Press, Corporate & Staff ID cards with photo upload & QR code",
    },
    seeMoreHref: "/id-card-maker/",
    seeMoreLabel: { bn: "সব আইডি কার্ড দেখুন", en: "See More ID Cards" },
    aspectClass: "aspect-[5/8]",
    gridClass: "grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "corp-id-svg-10-front", source: "corporate", href: "/id-card-maker/#tpl=corp-id-svg-10-front", label: { bn: "বাংলা মাদ্রাসা ও স্কুল আইডি", en: "Bangla Student ID" } },
      { id: "corp-id-svg-7", source: "corporate", href: "/id-card-maker/#tpl=corp-id-svg-7", label: { bn: "ক্লাসিক প্রেস আইডি কার্ড", en: "Classic Press ID" } },
      { id: "corp-id-svg-1-front", source: "corporate", href: "/id-card-maker/#tpl=corp-id-svg-1-front", label: { bn: "ইউনিভার্সিটি আইডি কার্ড", en: "University ID Card" } },
      { id: "corp-id-svg-2-front", source: "corporate", href: "/id-card-maker/#tpl=corp-id-svg-2-front", label: { bn: "কর্পোরেট নেভি ও লাইম", en: "Corporate Navy & Lime" } },
    ],
  },
  {
    id: "letterheads",
    title: { bn: "কর্পোরেট লেটারহেড ও বাংলা অফিসিয়াল প্যাড", en: "Corporate Letterheads & Bangla Pads" },
    subtitle: {
      bn: "A4 সাইজের বাংলা ও ইংরেজি কোম্পানি প্যাড, স্কুল নোটিশ প্যাড ও ইনভয়েস হেড",
      en: "A4 Bangla & English official letterheads, academy pads & corporate headers",
    },
    seeMoreHref: "/corporate-branding/",
    seeMoreLabel: { bn: "সব লেটারহেড দেখুন", en: "See More Letterheads" },
    aspectClass: "aspect-[3/4]",
    gridClass: "grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "corp-lh-svg-8", source: "corporate", href: "/corporate-branding/#tpl=corp-lh-svg-8", label: { bn: "বাংলা কর্পোরেট প্যাড", en: "Bangla Corporate Pad" } },
      { id: "corp-lh-svg-11", source: "corporate", href: "/corporate-branding/#tpl=corp-lh-svg-11", label: { bn: "বাংলা একাডেমি প্যাড", en: "Bangla Academy Pad" } },
      { id: "corp-lh-svg-4", source: "corporate", href: "/corporate-branding/#tpl=corp-lh-svg-4", label: { bn: "নেভি ও ক্রিমসন হেডার", en: "Navy & Crimson Pad" } },
      { id: "corp-lh-svg-3", source: "corporate", href: "/corporate-branding/#tpl=corp-lh-svg-3", label: { bn: "টিল-নেভি ডায়মন্ড প্যাড", en: "Teal-Navy Diamond" } },
    ],
  },
  {
    id: "certificates",
    title: { bn: "সার্টিফিকেট ও বাংলা সনদপত্র", en: "Certificates & Bangla Awards" },
    subtitle: {
      bn: "প্রশিক্ষণ সনদ, স্কুল প্রতিযোগিতা, মাদ্রাসা ও কর্পোরেট অ্যাওয়ার্ড সার্টিফিকেট",
      en: "Training certificates, school competitions, awards & bilingual diplomas",
    },
    seeMoreHref: "/corporate-branding/",
    seeMoreLabel: { bn: "সব সার্টিফিকেট দেখুন", en: "See More Certificates" },
    aspectClass: "aspect-[4/3]",
    gridClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    items: [
      { id: "corp-cert-svg-3", source: "corporate", href: "/corporate-branding/#tpl=corp-cert-svg-3", label: { bn: "শৈল্পিক শ্রেষ্ঠত্ব সনদ", en: "Bangla Excellence Award" } },
      { id: "corp-cert-svg-7", source: "corporate", href: "/corporate-branding/#tpl=corp-cert-svg-7", label: { bn: "অ্যাম্বার ও টিল সার্টিফিকেট", en: "Amber & Teal Certificate" } },
      { id: "corp-cert-svg-2", source: "corporate", href: "/corporate-branding/#tpl=corp-cert-svg-2", label: { bn: "এমারেল্ড ওয়েভ ও মেডেল", en: "Emerald Wave & Medal" } },
      { id: "corp-cert-svg-9", source: "corporate", href: "/corporate-branding/#tpl=corp-cert-svg-9", label: { bn: "ঐতিহ্যবাহী গোল্ড সনদপত্র", en: "Traditional Gold Sonod" } },
    ],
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
      return <Layers className={cls} />;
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
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d5c54]">
              {isBn
                ? "বাংলা ডিজাইন ও প্রিন্ট স্টুডিও · ওয়াটারমার্কমুক্ত"
                : "Bangla Design & Print Studio · Browser-Based"}
            </p>

            <div>
              <h1 className="text-2xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-[#141817] leading-[1.18]">
                {isBn
                  ? "বাংলা ফটোকার্ড, আইডি ও ভিজিটিং কার্ড স্টুডিও"
                  : "Bangla Photocard, ID & Business Card Studio"}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#4a524f] leading-relaxed max-w-xl">
                {isBn
                  ? "সরাসরি ব্রাউজারে নিউজ ফটোকার্ড, কর্পোরেট আইডি, ভিজিটিং কার্ড, লেটারহেড ও সনদপত্র তৈরি করে 300 DPI PNG বা প্রিন্ট PDF ডাউনলোড করুন।"
                  : "Create news photocards, corporate IDs, visiting cards, letterheads and certificates directly in your browser with 300 DPI PNG & print PDF export."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={getLocalePath("/templates", locale)}
                className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>
                  {isBn
                    ? `সব টেমপ্লেট দেখুন (${PHOTOCARD_TEMPLATES.length + CORPORATE_TEMPLATES.length + MEME_TEMPLATES.length}টি)`
                    : `Explore All ${PHOTOCARD_TEMPLATES.length + CORPORATE_TEMPLATES.length + MEME_TEMPLATES.length} Templates`}
                </span>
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
                    className="px-2.5 py-1 rounded-md bg-white border border-[#e5e1d8] text-[#4a524f] hover:border-[#0d5c54] hover:text-[#0d5c54] transition-colors cursor-pointer"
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
                    : item.source === "meme"
                    ? MEME_TEMPLATES.find((m) => m.id === item.id)
                    : CORPORATE_TEMPLATES.find((c) => c.id === item.id);
                return (
                  <Link
                    key={item.id}
                    href={getLocalePath(item.href, locale)}
                    className="bg-white rounded-2xl border border-[#e5e1d8] p-2.5 shadow-xs hover:shadow-md transition-all group"
                  >
                    <div className="aspect-square w-full rounded-lg overflow-hidden bg-[#f8fafc] border border-[#e5e1d8] p-1.5">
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

      {/* Categorical Visual Template Shelves (Each with See More) */}
      {!query &&
        CATEGORY_SHELVES.map((shelf) => (
          <section
            key={shelf.id}
            aria-labelledby={`shelf-${shelf.id}`}
            className="py-8 border-b border-[#e5e1d8]"
            style={{ contentVisibility: "auto", containIntrinsicSize: "420px" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-4">
              <div>
                <h2 id={`shelf-${shelf.id}`} className="text-lg sm:text-xl font-bold text-[#141817]">
                  {shelf.title[locale]}
                </h2>
                <p className="text-xs sm:text-sm text-[#4a524f] mt-0.5">{shelf.subtitle[locale]}</p>
              </div>
              <Link
                href={getLocalePath(shelf.seeMoreHref, locale)}
                className="text-xs sm:text-sm font-semibold text-[#0d5c54] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{shelf.seeMoreLabel[locale]}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className={`grid ${shelf.gridClass} gap-3.5`}>
              {shelf.items.map((item) => {
                const tpl =
                  item.source === "photocard"
                    ? PHOTOCARD_TEMPLATES.find((p) => p.id === item.id)
                    : item.source === "meme"
                    ? MEME_TEMPLATES.find((m) => m.id === item.id)
                    : CORPORATE_TEMPLATES.find((c) => c.id === item.id);
                if (!tpl) return null;
                return (
                  <Link
                    key={item.id}
                    href={getLocalePath(item.href, locale)}
                    className="bg-white rounded-xl border border-[#e2dfd7] p-2 hover:border-[#0d5c54] hover:shadow-sm transition-all group"
                  >
                    <div
                      className={`${shelf.aspectClass} w-full rounded-lg overflow-hidden bg-[#f8fafc] border border-[#e5e1d8]`}
                    >
                      <TemplateThumbnail doc={tpl} className="w-full h-full" />
                    </div>
                    <div className="mt-2 px-1">
                      <span className="block text-xs sm:text-sm font-semibold text-[#141817] truncate group-hover:text-[#0d5c54]">
                        {item.label[locale]}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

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
              <span>
                {isBn
                  ? `সব ${CORPORATE_TEMPLATES.length}টি কর্পোরেট টেমপ্লেট`
                  : `View all ${CORPORATE_TEMPLATES.length} templates`}
              </span>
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
