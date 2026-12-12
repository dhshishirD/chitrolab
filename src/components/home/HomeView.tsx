"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Fuse from "fuse.js";
import { ArrowRight, Briefcase, Clock, Lock, Search, ShieldCheck, X } from "lucide-react";
import { TOOLS, type ToolCategory, type ToolDefinition } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";
import { getRecentTools, type RecentToolUsage } from "@/lib/storage/recent";
import { ToolIcon } from "@/components/ui/ToolIcon";

const QUICK_SEARCH_CHIPS: Record<Locale, string[]> = {
  bn: ["বিজনেস কার্ড", "ক্যাশ মেমো", "লোগো", "ফটোকার্ড", "মিম", "100kb", "বিজয়"],
  en: ["business card", "cash memo", "logo", "photocard", "meme", "100kb", "bijoy"],
};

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
      {/* Bespoke Editorial Studio Hero */}
      <section className="pt-8 pb-10 sm:pt-12 sm:pb-12 border-b border-[#e5e1d8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d5c54] mb-3">
              {isBn ? "বাংলাদেশি ডিজাইন ও প্রিন্ট স্টুডিও" : "Bangladesh Design & Print Studio"}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#141817] leading-[1.18]">
              {t.hero.headline}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#4a524f] leading-relaxed max-w-2xl">
              {t.hero.subheadline}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <Link
              href={getLocalePath("/corporate-branding", locale)}
              className="btn-primary px-5 py-3 rounded-lg text-sm inline-flex items-center justify-between gap-3"
            >
              <span className="inline-flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                <span>
                  {isBn ? "কর্পোরেট ব্র্যান্ডিং ও প্রিন্ট কিট" : "Corporate Branding & Print Kit"}
                </span>
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={getLocalePath("/templates", locale)}
              className="btn-secondary px-5 py-2.5 rounded-lg text-sm inline-flex items-center justify-between gap-3"
            >
              <span>{isBn ? "সব রেডিমেড টেমপ্লেট দেখুন" : "Browse All Templates"}</span>
              <ArrowRight className="w-4 h-4 text-[#0d5c54]" />
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-8">
          <div className="relative max-w-3xl">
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
              className="w-full pl-12 pr-11 py-3.5 text-base bg-white border border-[#cfc9bc] rounded-lg text-[#141817] placeholder:text-[#707875] focus:border-[#0d5c54] focus:ring-2 focus:ring-[#0d5c54]/12 outline-none transition-all"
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

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#707875] font-medium">{t.hero.searchTryExamples}</span>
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
      </section>

      {/* Recent Activity Strip */}
      {recentToolObjects.length > 0 && !query && (
        <section className="pt-6 pb-2">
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

      {/* Category Filter + Tool Directory */}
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
