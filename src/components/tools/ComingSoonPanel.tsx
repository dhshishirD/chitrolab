import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { getDictionary } from "@/i18n/dictionaries";
import { getLocalePath, type Locale } from "@/i18n/types";

export function ComingSoonPanel({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <div className="studio-card rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#ecfdf5] text-[#0f766e] flex items-center justify-center mx-auto">
        <Wrench className="w-6 h-6" />
      </div>
      <h2 className="text-xl font-bold text-[#18181b]">
        {t.toolPage.comingSoonTitle}
      </h2>
      <p className="text-sm text-[#52525b] leading-relaxed">
        {t.toolPage.comingSoonDesc}
      </p>
      <div className="pt-2">
        <Link
          href={getLocalePath("/", locale)}
          className="inline-flex items-center gap-2 btn-primary px-5 py-2.5 rounded-xl text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.toolPage.backToHome}</span>
        </Link>
      </div>
    </div>
  );
}
