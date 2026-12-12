import { SITE_CONFIG } from "@/config/site";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/privacy",
  title: "প্রাইভেসি নীতিমালা — ১০০% ব্রাউজার-সাইড প্রসেসিং",
  description: "চিত্রল্যাবে আপনার ছবি, স্বাক্ষর বা CV কোনো সার্ভারে সংরক্ষণ করা হয় না। বিস্তারিত প্রাইভেসি নীতিমালা জানুন।",
});

export default function PrivacyPage() {
  return (
    <SiteShell locale="bn" currentPath="/privacy">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <header>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181b]">
            প্রাইভেসি নীতিমালা (Privacy Policy)
          </h1>
          <p className="mt-2 text-sm text-[#52525b]">
            আপনার ব্যক্তিগত ডেটার নিরাপত্তা আমাদের প্রথম অগ্রাধিকার।
          </p>
        </header>

        <section className="studio-card rounded-2xl p-6 space-y-4 text-sm text-[#3f3f46] leading-relaxed">
          <h2 className="text-lg font-bold text-[#18181b]">১. ছবি ও ফাইল সার্ভারে আপলোড হয় না</h2>
          <p>
            {SITE_CONFIG.brand.bn}-এর ছবি কম্প্রেসর, পাসপোর্ট সাইজ মেকার, ফটোকার্ড, মিম জেনারেটর, ব্যাকগ্রাউন্ড রিমুভার, ইউনিকোড কনভার্টার ও CV মেকার—সবকিছু সরাসরি আপনার ব্রাউজারে (ক্লায়েন্ট-সাইডে) চলে। আপনার আপলোড করা ছবি বা টেক্সট আমাদের সার্ভারে পাঠানো বা সংরক্ষণ করা হয় না।
          </p>

          <h2 className="text-lg font-bold text-[#18181b] pt-2">২. লোকাল স্টোরেজ (আপনার ডিভাইসেই)</h2>
          <p>
            সাম্প্রতিক কাজ ও অটো-সেভ ড্রাফট কেবল আপনার নিজের ব্রাউজারের <code>localStorage</code> / <code>IndexedDB</code>-তে থাকে। আপনি যেকোনো সময় ব্রাউজার ডেটা ক্লিয়ার করে এটি মুছে ফেলতে পারেন।
          </p>

          <h2 className="text-lg font-bold text-[#18181b] pt-2">৩. যোগাযোগ</h2>
          <p>
            প্রাইভেসি সম্পর্কিত যেকোনো প্রশ্নের জন্য ইমেইল করুন: <strong>{SITE_CONFIG.email}</strong>
          </p>
        </section>
      </article>
    </SiteShell>
  );
}
