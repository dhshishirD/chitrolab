import Link from "next/link";
import { AlertTriangle, ChevronRight, Flag, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { getRelatedTools, type ToolDefinition } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { formatNumber, getLocalePath, type Locale } from "@/i18n/types";
import { buildToolJsonLd } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { ToolIcon } from "@/components/ui/ToolIcon";

interface ToolPageShellProps {
  tool: ToolDefinition;
  locale: Locale;
  children: React.ReactNode;
}

export function ToolPageShell({ tool, locale, children }: ToolPageShellProps) {
  const t = getDictionary(locale);
  const related = getRelatedTools(tool);
  const { softwareApp, breadcrumbs, faqPage } = buildToolJsonLd(tool, locale);

  return (
    <SiteShell locale={locale} currentPath={`/${tool.slug}`}>
      {/* Structured Data (Schema.org JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApp) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      {faqPage && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
        />
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="no-print mb-4">
          <ol className="flex items-center gap-1.5 text-xs sm:text-sm text-[#71717a]">
            <li>
              <Link
                href={getLocalePath("/", locale)}
                className="hover:text-[#0f766e] transition-colors"
              >
                {t.toolPage.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li className="text-[#18181b] font-medium truncate">
              {tool.shortTitle[locale]}
            </li>
          </ol>
        </nav>

        {/* Page Heading */}
        <header className="no-print mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181b]">
              {tool.title[locale]}
            </h1>
            <span className="text-xs font-medium text-[#065f46] bg-[#ecfdf5] px-2.5 py-1 rounded-md">
              {t.toolPage.noLoginNoWatermark}
            </span>
          </div>
          <p className="mt-2 text-sm sm:text-base text-[#52525b]">
            {tool.tagline[locale]}
          </p>
        </header>

        {/* Optional Responsible-Use Safety Notice */}
        {tool.safetyNotice && (
          <div className="no-print mb-5 p-3.5 rounded-xl bg-[#fff7ed] border border-[#fed7aa] text-[#9a3412] text-xs sm:text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{tool.safetyNotice[locale]}</p>
          </div>
        )}

        {/* Interactive Tool Surface (Above the Fold) */}
        <section aria-label={tool.shortTitle[locale]} className="mb-8">
          {children}
        </section>

        {/* Privacy & Report Trust Bar */}
        <div className="no-print mb-10 px-4 py-3 rounded-xl bg-white border border-[#e7e5e0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#52525b]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0f766e] shrink-0" />
            <span>{t.toolPage.privacyBanner}</span>
          </div>
          <Link
            href="/report"
            className="inline-flex items-center gap-1.5 text-[#71717a] hover:text-[#9a3412] font-medium shrink-0"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{t.toolPage.reportIssue}</span>
          </Link>
        </div>

        {/* Non-intrusive Ad Slot Placeholder (Strictly outside editor, hidden until enabled) */}
        {SITE_CONFIG.monetization.adsEnabled && (
          <div
            className="no-print mb-10 p-4 rounded-xl border border-dashed border-[#d6d3cb] text-center text-xs text-[#71717a]"
            aria-label="Advertisement"
          >
            Advertisement Slot
          </div>
        )}

        {/* 3-Step Usage Guide */}
        <section className="no-print mb-10" aria-labelledby="how-to-heading">
          <h2 id="how-to-heading" className="text-xl font-bold text-[#18181b] mb-4">
            {t.toolPage.howToUse}
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tool.steps.map((step, idx) => (
              <li key={idx} className="studio-card rounded-2xl p-5">
                <div className="w-7 h-7 rounded-full bg-[#ecfdf5] text-[#065f46] text-xs font-bold flex items-center justify-center mb-3">
                  {formatNumber(idx + 1, locale)}
                </div>
                <p className="text-sm text-[#3f3f46] leading-relaxed">
                  {step[locale]}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ Section */}
        {tool.faqs.length > 0 && (
          <section className="no-print mb-10" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-xl font-bold text-[#18181b] mb-4">
              {t.toolPage.faqTitle}
            </h2>
            <div className="space-y-3">
              {tool.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="studio-card rounded-xl px-5 py-4 group"
                >
                  <summary className="font-semibold text-sm sm:text-base text-[#18181b] cursor-pointer list-none flex items-center justify-between gap-4">
                    <span>{faq.q[locale]}</span>
                    <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0 transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-3 text-sm text-[#52525b] leading-relaxed">
                    {faq.a[locale]}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Related Tools Internal Linking */}
        {related.length > 0 && (
          <section className="no-print" aria-labelledby="related-heading">
            <h2
              id="related-heading"
              className="text-xl font-bold text-[#18181b] mb-4"
            >
              {t.toolPage.relatedTools}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={getLocalePath(`/${rel.slug}`, locale)}
                  className="studio-card studio-card-interactive rounded-xl p-4 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#f3f1ec] text-[#0f766e] flex items-center justify-center shrink-0">
                    <ToolIcon name={rel.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#18181b] truncate">
                      {rel.shortTitle[locale]}
                    </div>
                    <p className="text-xs text-[#52525b] mt-0.5 line-clamp-2">
                      {rel.tagline[locale]}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
