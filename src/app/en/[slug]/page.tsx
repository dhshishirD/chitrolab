import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS, getToolBySlug } from "@/config/tools";
import { buildToolMetadata } from "@/lib/seo/metadata";
import { ToolPageShell } from "@/components/seo/ToolPageShell";
import { ToolRenderer } from "@/components/tools/ToolRenderer";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  return buildToolMetadata(tool, "en");
}

export default async function EnglishToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  return (
    <ToolPageShell tool={tool} locale="en">
      <ToolRenderer toolId={tool.id} locale="en" />
    </ToolPageShell>
  );
}
