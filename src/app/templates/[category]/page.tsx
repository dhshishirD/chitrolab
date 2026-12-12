import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronRight, ShieldCheck } from "lucide-react";
import {
  TEMPLATE_CATEGORIES,
  getTemplateCategory,
  type TemplateCategoryPage,
} from "@/data/templates/categories";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";
import { SiteShell } from "@/components/layout/SiteShell";
import { StudioWorkspace } from "@/components/editor/StudioWorkspace";

export function TemplateCategoryView({
  cat,
  locale,
}: {
  cat: TemplateCategoryPage;
  locale: Locale;
}) {
  const t = getDictionary(locale);
  const isBn = locale === "bn";

  const faqSchema =
    cat.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: cat.faqs.map((f) => ({
            "@type": "Question",
            name: f.q[locale],
            acceptedAnswer: { "@type": "Answer", text: f.a[locale] },
          })),
        }
      : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-10">
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-1.5 text-xs sm:text-sm text-[#71717a]">
          <li>
            <Link href={getLocalePath("/", locale)} className="hover:text-[#0f766e]">
              {t.toolPage.home}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li>
            <Link
              href={getLocalePath("/templates", locale)}
              className="hover:text-[#0f766e]"
            >
              {isBn ? "টেমপ্লেট" : "Templates"}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li className="text-[#18181b] font-medium truncate">{cat.title[locale]}</li>
        </ol>
      </nav>

      <header className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#18181b]">
          {cat.title[locale]}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#52525b]">{cat.intro[locale]}</p>
      </header>

      {cat.safetyNotice && (
        <div className="mb-5 p-3.5 rounded-xl bg-[#fff7ed] border border-[#fed7aa] text-[#9a3412] text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{cat.safetyNotice[locale]}</p>
        </div>
      )}

      <section className="mb-8">
        <StudioWorkspace
          toolId={cat.toolId}
          toolSlug={`templates/${cat.slug}`}
          locale={locale}
          templates={cat.templates}
          subcategories={[]}
        />
      </section>

      <div className="mb-8 px-4 py-3 rounded-xl bg-white border border-[#e7e5e0] flex items-center gap-2 text-xs text-[#52525b]">
        <ShieldCheck className="w-4 h-4 text-[#0f766e] shrink-0" />
        <span>{t.toolPage.privacyBanner}</span>
      </div>

      {cat.faqs.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[#18181b] mb-3">
            {t.toolPage.faqTitle}
          </h2>
          <div className="space-y-3">
            {cat.faqs.map((faq, i) => (
              <details key={i} open={i === 0} className="studio-card rounded-xl px-5 py-4">
                <summary className="font-semibold text-sm sm:text-base text-[#18181b] cursor-pointer">
                  {faq.q[locale]}
                </summary>
                <p className="mt-2 text-sm text-[#52525b]">{faq.a[locale]}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPLATE_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = getTemplateCategory(category);
  if (!cat) return {};
  return buildBaseMetadata({
    locale: "bn",
    path: `/templates/${cat.slug}`,
    title: cat.seoTitle.bn,
    description: cat.metaDescription.bn,
  });
}

export default async function BanglaTemplateCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getTemplateCategory(category);
  if (!cat) notFound();

  return (
    <SiteShell locale="bn" currentPath={`/templates/${cat.slug}`}>
      <TemplateCategoryView cat={cat} locale="bn" />
    </SiteShell>
  );
}
