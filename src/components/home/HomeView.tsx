"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Fuse from "fuse.js";
import { ArrowRight, Clock, Lock, Search, ShieldCheck, X } from "lucide-react";
import { TOOLS, type ToolCategory, type ToolDefinition } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";
import { getRecentTools, type RecentToolUsage } from "@/lib/storage/recent";
import { ToolIcon } from "@/components/ui/ToolIcon";

const QUICK_SEARCH_CHIPS: Record<Locale, string[]> = {
  bn: ["ফটোকার্ড", "মিম", "100kb", "পাসপোর্ট", "বিজয়", "QR"],
  en: ["photocard", "meme", "100kb", "passport", "bijoy", "qr"],
};

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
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
      {/* Editorial Hero & Fuzzy Bangla/Banglish Search */}
      <section className="pt-10 pb-8 sm:pt-14 sm:pb-12 max-w-3xl mx-auto text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#18181b] leading-[1.2]">
          {t.hero.headline}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#52525b] leading-relaxed">
          {t.hero.subheadline}
        </p>

        <div className="mt-7 max-w-2xl mx-auto">
          <div className="relative">
            <Search
              className="w-5 h-5 text-[#71717a] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="home-tool-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full pl-12 pr-11 py-3.5 text-base bg-white border border-[#d6d3cb] rounded-2xl shadow-xs text-[#18181b] placeholder:text-[#71717a] focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/15 outline-none transition-all"
              aria-label={t.hero.searchPlaceholder}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#71717a] hover:bg-[#f3f1ec]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[#71717a]">{t.hero.searchTryExamples}</span>
            {QUICK_SEARCH_CHIPS[locale].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setCategory("all");
                  setQuery(chip);
                }}
                className="px-2.5 py-1 rounded-full bg-white border border-[#e7e5e0] text-[#52525b] hover:border-[#0f766e] hover:text-[#0f766e] transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-xs sm:text-sm font-medium text-[#065f46]">
          {t.hero.promiseLine}
        </p>
      </section>

      {/* Recent Activity Strip (only shown once user has used a tool) */}
      {recentToolObjects.length > 0 && !query && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-[#0f766e]" />
            <h2 className="text-sm font-semibold text-[#18181b]">
              {t.sections.recentWorks}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {recentToolObjects.map((tool) => (
              <Link
                key={tool.id}
                href={getLocalePath(`/${tool.slug}`, locale)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#e7e5e0] hover:border-[#0f766e] text-sm font-medium text-[#18181b] transition-colors"
              >
                <ToolIcon name={tool.icon} className="w-4 h-4 text-[#0f766e]" />
                <span>{tool.shortTitle[locale]}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Category Filter + Tool Directory */}
      <section aria-labelledby="all-tools-heading" className="pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2
              id="all-tools-heading"
              className="text-xl sm:text-2xl font-bold text-[#18181b]"
            >
              {t.sections.allTools}
            </h2>
            <p className="text-sm text-[#52525b] mt-0.5">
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
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#18181b] text-white"
                      : "bg-white text-[#52525b] border border-[#e7e5e0] hover:bg-[#f3f1ec]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="studio-card rounded-2xl p-8 text-center">
            <p className="text-sm text-[#52525b]">{t.hero.searchNoResults}</p>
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
              const badgeText = isLive
                ? t.sections.freeBadge
                : tool.status === "step2"
                ? t.sections.day2Badge
                : t.sections.day3Badge;

              return (
                <Link
                  key={tool.id}
                  href={getLocalePath(`/${tool.slug}`, locale)}
                  className="studio-card studio-card-interactive rounded-2xl p-5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#f3f1ec] group-hover:bg-[#ecfdf5] text-[#18181b] group-hover:text-[#0f766e] flex items-center justify-center transition-colors">
                        <ToolIcon name={tool.icon} className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          isLive
                            ? "bg-[#ecfdf5] text-[#065f46]"
                            : "bg-[#f3f1ec] text-[#52525b]"
                        }`}
                      >
                        {badgeText}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#18181b] group-hover:text-[#0f766e] transition-colors">
                      {tool.shortTitle[locale]}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#52525b] leading-relaxed">
                      {tool.tagline[locale]}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#f3f1ec] flex items-center justify-between text-xs font-semibold text-[#0f766e]">
                    <span>{isLive ? t.sections.openTool : t.sections.comingNext}</span>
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
        <div className="studio-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-11 h-11 rounded-xl bg-[#ecfdf5] text-[#0f766e] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#18181b]">
                {t.sections.privacyTitle}
              </h2>
              <p className="mt-1 text-sm text-[#52525b] leading-relaxed">
                {t.sections.privacyDesc}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#52525b] bg-[#faf9f6] border border-[#e7e5e0] px-3.5 py-2 rounded-xl shrink-0">
            <Lock className="w-4 h-4 text-[#0f766e]" />
            <span>
              {locale === "bn" ? "সার্ভারে ছবি সংরক্ষণ নয়" : "Zero server file storage"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
