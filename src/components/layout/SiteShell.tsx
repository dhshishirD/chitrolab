"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, Globe, Heart, Menu, ShieldCheck, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { TOOLS } from "@/config/tools";
import { getDictionary } from "@/i18n/dictionaries";
import { formatNumber, getLocalePath, type Locale } from "@/i18n/types";
import { listDrafts } from "@/lib/storage/drafts";

interface SiteShellProps {
  locale: Locale;
  currentPath?: string;
  children: React.ReactNode;
}

export function SiteShell({ locale, currentPath = "/", children }: SiteShellProps) {
  const t = getDictionary(locale);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [draftCount, setDraftCount] = useState(0);

  useEffect(() => {
    listDrafts().then((d) => setDraftCount(d.length));
  }, [currentPath]);

  useEffect(() => {
    if (!supportOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSupportOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [supportOpen]);

  const otherLocale: Locale = locale === "bn" ? "en" : "bn";
  const switchHref = getLocalePath(currentPath, otherLocale);

  const quickNav = [
    { label: locale === "bn" ? "কর্পোরেট কিট" : "Brand Kit", href: getLocalePath("/corporate-branding", locale) },
    { label: locale === "bn" ? "টেমপ্লেট" : "Templates", href: getLocalePath("/templates", locale) },
    { label: t.nav.photocard, href: getLocalePath("/bangla-photocard-maker", locale) },
    { label: t.nav.meme, href: getLocalePath("/bangla-meme-generator", locale) },
    { label: t.nav.compressor, href: getLocalePath("/image-compressor", locale) },
  ];

  async function copyNumber(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-[#faf9f6]/92 backdrop-blur-md border-b border-[#e7e5e0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href={getLocalePath("/", locale)}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0f766e] flex items-center justify-center shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="7" height="7" rx="1.5" fill="#FAF9F6" />
                <rect x="13" y="4" width="7" height="7" rx="3.5" fill="#5EEAD4" />
                <rect x="4" y="13" width="16" height="7" rx="1.5" fill="#FAF9F6" fillOpacity="0.92" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-[#18181b]">
                {SITE_CONFIG.brand[locale]}
              </span>
              <span className="text-[11px] text-[#71717a] hidden sm:block">
                {locale === "bn" ? "ফ্রি ডিজাইন ও টুলস" : "Free Design & Tools"}
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 min-w-0" aria-label="Main navigation">
            {quickNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-2.5 py-1.5 text-[13px] font-medium text-[#52525b] hover:text-[#18181b] hover:bg-[#f3f1ec] rounded-lg transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
            {draftCount > 0 && (
              <Link
                href={getLocalePath("/bangla-photocard-maker", locale)}
                className="px-2.5 py-1.5 text-[13px] font-medium text-[#0d5c54] hover:bg-[#eef7f5] rounded-lg transition-colors whitespace-nowrap"
              >
                {locale === "bn"
                  ? `আমার কাজ (${formatNumber(draftCount, locale)})`
                  : `My Works (${draftCount})`}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={switchHref}
              id="lang-switcher"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-[13px] font-medium text-[#18181b] bg-white border border-[#d6d3cb] rounded-lg hover:bg-[#f3f1ec] transition-colors whitespace-nowrap"
              title={t.nav.switchLang}
            >
              <Globe className="w-4 h-4 text-[#0f766e]" />
              <span>{t.nav.switchLang}</span>
            </Link>

            <button
              type="button"
              id="open-support-btn"
              onClick={() => setSupportOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-[#065f46] bg-[#eef7f5] border border-[#cde8e2] rounded-lg hover:bg-[#dcf0ec] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-4 h-4" />
              <span>{t.nav.support}</span>
            </button>

            <Link
              href={getLocalePath("/bangla-photocard-maker", locale)}
              className="hidden md:inline-flex items-center gap-1.5 btn-primary px-3 py-1.5 rounded-lg text-[13px] whitespace-nowrap"
            >
              <span>{locale === "bn" ? "এডিটরে যান" : "Open Editor"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-[#e7e5e0] bg-white text-[#18181b]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#e7e5e0] bg-white px-4 py-3 space-y-1">
            {quickNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#18181b] hover:bg-[#f3f1ec]"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSupportOpen(true);
              }}
              className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#065f46] bg-[#ecfdf5]"
            >
              <Heart className="w-4 h-4" />
              <span>{t.nav.support}</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-[#e7e5e0] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-md bg-[#0f766e] inline-flex items-center justify-center text-white font-bold text-xs">
                  CL
                </span>
                <span className="text-base font-bold text-[#18181b]">
                  {SITE_CONFIG.brand[locale]}
                </span>
              </div>
              <p className="text-sm text-[#52525b] max-w-sm leading-relaxed">
                {t.footer.tagline}
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#065f46] bg-[#ecfdf5] px-2.5 py-1 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.footer.madeForBd}</span>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
                {t.footer.toolsHeading}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
                {TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={getLocalePath(`/${tool.slug}`, locale)}
                      className="text-[#52525b] hover:text-[#0f766e] transition-colors"
                    >
                      {tool.shortTitle[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
                {t.footer.legalHeading}
              </h2>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <Link href="/terms" className="text-[#52525b] hover:text-[#0f766e]">
                    {t.footer.terms}
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-[#52525b] hover:text-[#0f766e]">
                    {t.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link href="/licenses" className="text-[#52525b] hover:text-[#0f766e]">
                    {t.footer.licenses}
                  </Link>
                </li>
                <li>
                  <Link href="/report" className="text-[#52525b] hover:text-[#0f766e]">
                    {t.footer.report}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#e7e5e0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717a]">
            <p>
              {`© ${new Date().getFullYear()} ${SITE_CONFIG.brand[locale]}. ${t.footer.copyright}`}
            </p>
            <p>{SITE_CONFIG.tagline[locale]}</p>
          </div>
        </div>
      </footer>

      {supportOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
        >
          <div className="bg-white border border-[#e7e5e0] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="support-modal-title"
                  className="text-lg font-bold text-[#18181b]"
                >
                  {t.support.title}
                </h3>
                <p className="text-sm text-[#52525b] mt-1">{t.support.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                className="p-1.5 rounded-lg text-[#71717a] hover:bg-[#f3f1ec]"
                aria-label={t.support.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#71717a]">
                    {t.support.bkashLabel}
                  </div>
                  <div className="text-sm font-mono font-medium text-[#18181b] mt-0.5">
                    {SITE_CONFIG.support.bkashNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyNumber("bkash", SITE_CONFIG.support.bkashNumber)}
                  className="btn-secondary px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedKey === "bkash" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                      <span>{t.support.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.support.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#71717a]">
                    {t.support.nagadLabel}
                  </div>
                  <div className="text-sm font-mono font-medium text-[#18181b] mt-0.5">
                    {SITE_CONFIG.support.nagadNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyNumber("nagad", SITE_CONFIG.support.nagadNumber)}
                  className="btn-secondary px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedKey === "nagad" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#0f766e]" />
                      <span>{t.support.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.support.copy}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-[#71717a]">{t.support.note}</p>

            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="w-full btn-primary py-2.5 rounded-xl text-sm cursor-pointer"
            >
              {t.support.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
