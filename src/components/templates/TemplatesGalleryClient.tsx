"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, List, Search, X } from "lucide-react";
import { PHOTOCARD_TEMPLATES } from "@/data/templates/photocards";
import { MEME_TEMPLATES } from "@/data/templates/memes";
import { CORPORATE_TEMPLATES } from "@/data/templates/corporate";
import { TEMPLATE_CATEGORIES } from "@/data/templates/categories";
import { formatNumber, getLocalePath, type Locale } from "@/i18n/types";
import type { TemplateDocument } from "@/lib/editor/types";
import { TemplateThumbnail } from "@/components/editor/TemplateThumbnail";

interface GalleryEntry {
  doc: TemplateDocument;
  filterKey: string;
  categoryLabel: { bn: string; en: string };
  targetHref: string;
}

const FILTER_PILLS = [
  { key: "all", label: { bn: "সব টেমপ্লেট", en: "All Templates" } },
  { key: "news", label: { bn: "নিউজ ও ফটোকার্ড", en: "News Photocards" } },
  { key: "quote", label: { bn: "মতামত ও উক্তি", en: "Quotes & Podcast" } },
  { key: "frame", label: { bn: "ফটো ও টেক্সট ফ্রেম", en: "DP & Text Frames" } },
  { key: "corporate", label: { bn: "কর্পোরেট ও প্রিন্ট", en: "Corporate & Print" } },
  { key: "meme", label: { bn: "ভাইরাল মিম", en: "Viral Memes" } },
  { key: "islamic", label: { bn: "ঈদ ও ইসলামিক", en: "Eid & Islamic" } },
  { key: "greeting", label: { bn: "শুভেচ্ছা ও দিবস", en: "Greetings & Days" } },
  { key: "election", label: { bn: "নির্বাচনী পোস্টার", en: "Election Posters" } },
  { key: "offer", label: { bn: "শপ ও কোচিং অফার", en: "Shop & Offers" } },
];

export function TemplatesGalleryClient({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const allEntries: GalleryEntry[] = useMemo(() => {
    const pcEntries: GalleryEntry[] = PHOTOCARD_TEMPLATES.map((doc) => ({
      doc,
      filterKey: doc.subcategory,
      categoryLabel:
        doc.subcategory === "news"
          ? { bn: "নিউজ কার্ড", en: "News & Media" }
          : doc.subcategory === "quote"
          ? { bn: "মতামত ও উক্তি", en: "Quotes" }
          : doc.subcategory === "frame"
          ? { bn: "ফটো ও টেক্সট ফ্রেম", en: "DP & Frames" }
          : doc.subcategory === "islamic"
          ? { bn: "ইসলামিক ও ঈদ", en: "Islamic & Eid" }
          : doc.subcategory === "greeting"
          ? { bn: "শুভেচ্ছা কার্ড", en: "Greetings" }
          : doc.subcategory === "election"
          ? { bn: "নির্বাচনী পোস্টার", en: "Election Posters" }
          : { bn: "শপ ও অফার", en: "Product & Offer" },
      targetHref: `${getLocalePath("/bangla-photocard-maker", locale)}/#tpl=${doc.id}`,
    }));

    const memeEntries: GalleryEntry[] = MEME_TEMPLATES.map((doc) => ({
      doc,
      filterKey: "meme",
      categoryLabel: { bn: "ভাইরাল মিম", en: "Viral Meme" },
      targetHref: `${getLocalePath("/bangla-meme-generator", locale)}/#tpl=${doc.id}`,
    }));

    const corpEntries: GalleryEntry[] = CORPORATE_TEMPLATES.map((doc) => ({
      doc,
      filterKey: "corporate",
      categoryLabel: { bn: "কর্পোরেট প্রিন্ট", en: "Business" },
      targetHref: `${getLocalePath("/corporate-branding", locale)}/#tpl=${doc.id}`,
    }));

    return [...pcEntries, ...corpEntries, ...memeEntries];
  }, [locale]);

  const countsByFilter = useMemo(() => {
    const counts: Record<string, number> = { all: allEntries.length };
    for (const entry of allEntries) {
      counts[entry.filterKey] = (counts[entry.filterKey] ?? 0) + 1;
    }
    return counts;
  }, [allEntries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (activeFilter !== "all" && entry.filterKey !== activeFilter) {
        return false;
      }
      if (!q) return true;
      const hay = [
        entry.doc.name.bn,
        entry.doc.name.en,
        entry.categoryLabel.bn,
        entry.categoryLabel.en,
        ...entry.doc.tags,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allEntries, activeFilter, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Breadcrumb & Header */}
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs text-[#71717a] flex items-center gap-1.5">
          <Link href={getLocalePath("/", locale)} className="hover:text-[#18181b]">
            {isBn ? "হোম" : "Home"}
          </Link>
          <span>/</span>
          <span className="text-[#18181b] font-medium">
            {isBn ? "টেমপ্লেট" : "Templates"}
          </span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141817]">
          {isBn
            ? `টেমপ্লেট এক্সপ্লোর করুন (${formatNumber(allEntries.length, locale)}টি)`
            : `Explore Templates (${allEntries.length})`}
        </h1>
        <p className="text-sm text-[#52525b] max-w-2xl">
          {isBn
            ? "বাংলাদেশি নিউজ, উক্তি, ফটো ফ্রেম, কর্পোরেট ও সোশ্যাল মিডিয়ার জন্য শতভাগ ফ্রি ও ওয়াটারমার্কহীন ডিজাইন।"
            : "Create crisp visuals with Bangladeshi-focused designs and layouts — 100% free, zero watermarks."}
        </p>
      </header>

      {/* Filter Pills + Search + Grid/List Toggle Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist">
          {FILTER_PILLS.map((pill) => {
            const active = activeFilter === pill.key;
            const count = countsByFilter[pill.key] ?? 0;
            return (
              <button
                key={pill.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(pill.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-[#0d5c54] text-white shadow-xs"
                    : "bg-white text-[#52525b] border border-[#e5e1d8] hover:bg-[#f2efe9]"
                }`}
              >
                <span>{pill.label[locale]}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-[#f2efe9] text-[#57534e]"
                  }`}
                >
                  {formatNumber(count, locale)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-[#707875] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="template-gallery-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isBn ? "খুঁজুন..." : "Search..."}
              className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-white border border-[#d6d3cb] text-sm text-[#141817] placeholder:text-[#707875] focus:border-[#0d5c54] outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#707875]"
                aria-label="Clear template search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="hidden sm:inline-flex items-center rounded-lg border border-[#d6d3cb] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === "grid" ? "bg-[#eef7f5] text-[#0d5c54]" : "text-[#71717a]"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === "list" ? "bg-[#eef7f5] text-[#0d5c54]" : "text-[#71717a]"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Template Gallery Grid / List */}
      {filtered.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-[#4a524f]">
            {isBn ? "এই নামে কোনো টেমপ্লেট পাওয়া যায়নি।" : "No matching templates found."}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter("all");
              setSearch("");
            }}
            className="btn-secondary px-4 py-2 rounded-lg text-xs cursor-pointer"
          >
            {isBn ? "সব টেমপ্লেট দেখুন" : "Show All Templates"}
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map(({ doc, categoryLabel, targetHref }) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-[#e5e1d8] shadow-xs hover:shadow-md transition-all p-3.5 flex flex-col justify-between group"
            >
              <div>
                {/* Top Card Header: Title + Category Pill */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-[#18181b] truncate">
                    {doc.name[locale]}
                  </span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f4f4f5] text-[#52525b]">
                    {categoryLabel[locale]}
                  </span>
                </div>

                {/* Full-Bleed Edge-to-Edge Preview */}
                <Link
                  href={targetHref}
                  className="block aspect-square w-full rounded-xl overflow-hidden bg-[#141817] border border-[#e5e1d8]"
                >
                  <TemplateThumbnail doc={doc} className="w-full h-full" />
                </Link>
              </div>

              {/* Bottom Metadata + Action Row */}
              <div className="mt-3 pt-1 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#141817] truncate">
                    {doc.name[locale]}
                  </h2>
                  <p className="text-[11px] font-mono text-[#71717a]">
                    {formatNumber(doc.canvas.width, locale)} × {formatNumber(doc.canvas.height, locale)} px
                  </p>
                </div>

                <Link
                  href={targetHref}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0d5c54] text-white hover:bg-[#094740] transition-colors"
                >
                  <span>{isBn ? "এডিট" : "Edit Template"}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ doc, categoryLabel, targetHref }) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-[#e5e1d8] p-3 flex items-center justify-between gap-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link
                  href={targetHref}
                  className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-[#141817] border border-[#e5e1d8]"
                >
                  <TemplateThumbnail doc={doc} className="w-full h-full" />
                </Link>
                <div className="min-w-0 space-y-1">
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f4f4f5] text-[#52525b]">
                    {categoryLabel[locale]}
                  </span>
                  <h2 className="text-sm sm:text-base font-bold text-[#141817] truncate">
                    {doc.name[locale]}
                  </h2>
                  <p className="text-xs font-mono text-[#71717a]">
                    {formatNumber(doc.canvas.width, locale)} × {formatNumber(doc.canvas.height, locale)} px · {isBn ? "সম্পূর্ণ ফ্রি" : "100% Free"}
                  </p>
                </div>
              </div>
              <Link
                href={targetHref}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0d5c54] text-white hover:bg-[#094740] transition-colors"
              >
                <span>{isBn ? "এডিট করুন" : "Edit Template"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* SEO Category Landing Page Links */}
      <section className="pt-6 border-t border-[#e5e1d8]">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#4a524f] mb-3">
          {isBn ? "বিশেষ ক্যাটাগরি পেজসমূহ" : "Dedicated Category Collections"}
        </h2>
        <div className="flex flex-wrap gap-2">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={getLocalePath(`/templates/${cat.slug}`, locale)}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#e5e1d8] hover:border-[#0d5c54] text-xs font-medium text-[#141817] transition-colors"
            >
              {cat.title[locale]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
