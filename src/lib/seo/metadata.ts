import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import type { ToolDefinition } from "@/config/tools";
import { getLocalePath, type Locale } from "@/i18n/types";

export function buildBaseMetadata(params: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const { locale, path, title, description } = params;
  const bnPath = getLocalePath(path, "bn");
  const enPath = getLocalePath(path, "en");
  const canonicalPath = locale === "bn" ? bnPath : enPath;
  const brand = SITE_CONFIG.brand[locale];
  const fullTitle = title.includes(brand) ? title : `${title} | ${brand}`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(SITE_CONFIG.url),
    alternates: {
      canonical: canonicalPath,
      languages: {
        "bn-BD": bnPath,
        en: enPath,
        "x-default": bnPath,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "bn" ? "bn_BD" : "en_US",
      url: `${SITE_CONFIG.url}${canonicalPath}`,
      siteName: brand,
      title: fullTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

export function buildToolMetadata(tool: ToolDefinition, locale: Locale): Metadata {
  return buildBaseMetadata({
    locale,
    path: `/${tool.slug}`,
    title: tool.seoTitle[locale],
    description: tool.metaDescription[locale],
  });
}

export function buildWebsiteJsonLd(locale: Locale) {
  const url = `${SITE_CONFIG.url}${getLocalePath("/", locale)}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brand[locale],
    url,
    description: SITE_CONFIG.description[locale],
    inLanguage: locale === "bn" ? "bn-BD" : "en",
  };
}

export function buildToolJsonLd(tool: ToolDefinition, locale: Locale) {
  const homeUrl = `${SITE_CONFIG.url}${getLocalePath("/", locale)}`;
  const toolUrl = `${SITE_CONFIG.url}${getLocalePath(`/${tool.slug}`, locale)}`;

  const softwareApp = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title[locale],
    description: tool.metaDescription[locale],
    url: toolUrl,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    inLanguage: locale === "bn" ? "bn-BD" : "en",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BDT",
    },
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "bn" ? "হোম" : "Home",
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: tool.shortTitle[locale],
        item: toolUrl,
      },
    ],
  };

  const faqPage =
    tool.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: tool.faqs.map((item) => ({
            "@type": "Question",
            name: item.q[locale],
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a[locale],
            },
          })),
        }
      : null;

  return { softwareApp, breadcrumbs, faqPage };
}
