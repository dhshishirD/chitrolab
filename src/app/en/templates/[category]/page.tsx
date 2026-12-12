import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TEMPLATE_CATEGORIES, getTemplateCategory } from "@/data/templates/categories";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";
import { TemplateCategoryView } from "@/app/templates/[category]/page";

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
    locale: "en",
    path: `/templates/${cat.slug}`,
    title: cat.seoTitle.en,
    description: cat.metaDescription.en,
  });
}

export default async function EnglishTemplateCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getTemplateCategory(category);
  if (!cat) notFound();

  return (
    <SiteShell locale="en" currentPath={`/templates/${cat.slug}`}>
      <TemplateCategoryView cat={cat} locale="en" />
    </SiteShell>
  );
}
