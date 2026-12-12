import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";

export default function NotFoundPage() {
  return (
    <SiteShell locale="bn" currentPath="/">
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c54]">
          ৪০৪ · পেজটি পাওয়া যায়নি
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#141817]">
          দুঃখিত, এই লিংকটি খুঁজে পাওয়া যায়নি
        </h1>
        <p className="text-sm text-[#4a524f]">
          হয়তো লিংকের শেষে অতিরিক্ত কোনো অক্ষর বা হাইফেন যুক্ত হয়েছে। নিচের বাটনে ক্লিক করে মূল স্টুডিওতে ফিরে যান।
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="btn-primary px-5 py-2.5 rounded-lg text-sm inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোমপেজে ফিরে যান</span>
          </Link>
          <Link
            href="/corporate-branding"
            className="btn-secondary px-5 py-2.5 rounded-lg text-sm inline-flex items-center gap-2"
          >
            <Briefcase className="w-4 h-4 text-[#0d5c54]" />
            <span>কর্পোরেট ব্র্যান্ডিং কিট</span>
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
