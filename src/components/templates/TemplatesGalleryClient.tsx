"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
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
  { key: "offer", label: { bn: "শপ ও কোচিং অফার", en: "Shop & Offers" } },
];

export function TemplatesGalleryClient({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");

  const allEntries: GalleryEntry[] = useMemo(() => {
    const pcEntries: GalleryEntry[] = PHOTOCARD_TEMPLATES.map((doc) => ({
      doc,
      filterKey: doc.subcategory,
      categoryLabel:
        doc.subcategory === "news"
          ? { bn: "নিউজ কার্ড", en: "News Card" }
          : doc.subcategory === "quote"
          ? { bn: "মতামত ও উক্তি", en: "Quotes" }
          : doc.subcategory === "frame"
          ? { bn: "ফটো ও টেক্সট ফ্রেম", en: "DP & Text Frame" }
          : doc.subcategory === "islamic"
          ? { bn: "ইসলামিক ও ঈদ", en: "Islamic & Eid" }
          : doc.subcategory === "greeting"
          ? { bn: "শুভেচ্ছা কার্ড", en: "Greetings" }
          : { bn: "শপ ও অফার", en: "Shop & Offer" },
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
      categoryLabel: { bn: "কর্পোরেট প্রিন্ট", en: "Corporate Print" },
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e5e1d8] pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d5c54] mb-2">
            {isBn ? "ভিজ্যুয়াল টেমপ্লেট গ্যালারি" : "Visual Template Gallery"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141817]">
            {isBn
              ? `${formatNumber(allEntries.length, locale)}টি রেডিমেড বাংলা ডিজাইন টেমপ্লেট`
              : `${allEntries.length} Ready-Made Bangla Design Templates`}
          </h1>
          <p className="mt-2 text-sm text-[#4a524f]">
            {isBn
              ? "নিউজ ফটোকার্ড, উক্তি, ফটো ফ্রেম, কর্পোরেট বিজনেস কার্ড, ক্যাশ মেমো, লোগো ও ভাইরাল মিম — যেকোনো টেমপ্লেটে ক্লিক করে সরাসরি এডিট করুন।"
              : "News photocards, quotes, DP frames, business cards, cash memos, logos & viral memes — click any card to customize free."}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#707875] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="template-gallery-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? "টেমপ্লেট খুঁজুন..." : "Search templates..."}
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white border border-[#cfc9bc] text-sm text-[#141817] placeholder:text-[#707875] focus:border-[#0d5c54] outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#707875]"
              aria-label="Clear template search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Category Filter Pills */}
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
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? "bg-[#0d5c54] text-white"
                  : "bg-white text-[#4a524f] border border-[#e5e1d8] hover:bg-[#f2efe9]"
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

      {/* 4-Column Visual Template Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="studio-card rounded-xl p-10 text-center space-y-3">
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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map(({ doc, categoryLabel, targetHref }) => (
            <div
              key={doc.id}
              className="studio-card studio-card-interactive rounded-xl p-3 flex flex-col justify-between group"
            >
              <div>
                <Link
                  href={targetHref}
                  className="block aspect-square w-full rounded-lg overflow-hidden bg-[#faf8f4] border border-[#e5e1d8] p-2 flex items-center justify-center"
                >
                  <TemplateThumbnail doc={doc} className="w-full h-full" />
                </Link>

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#707875]">
                  <span className="font-semibold text-[#0d5c54]">
                    {categoryLabel[locale]}
                  </span>
                  <span className="font-mono">
                    {formatNumber(doc.canvas.width, locale)} ×{" "}
                    {formatNumber(doc.canvas.height, locale)}
                  </span>
                </div>

                <h2 className="mt-1 text-sm sm:text-base font-bold text-[#141817] line-clamp-1">
                  {doc.name[locale]}
                </h2>
              </div>

              <Link
                href={targetHref}
                className="mt-3.5 w-full btn-secondary group-hover:bg-[#0d5c54] group-hover:text-white group-hover:border-[#0d5c54] py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>{isBn ? "এই টেমপ্লেট ব্যবহার করুন" : "Use This Template"}</span>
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
