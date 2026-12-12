import { SITE_CONFIG } from "@/config/site";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/terms",
  title: "ব্যবহারের শর্তাবলি ও অপব্যবহার প্রতিরোধ নীতিমালা",
  description: "চিত্রল্যাব ব্যবহারের শর্তাবলি, জাল নথি নিষেধাজ্ঞা ও দায়িত্বশীল কনটেন্ট নীতিমালা।",
});

export default function TermsPage() {
  return (
    <SiteShell locale="bn" currentPath="/terms">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <header>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181b]">
            ব্যবহারের শর্তাবলি ও দায়িত্বশীল ব্যবহার নীতিমালা
          </h1>
          <p className="mt-2 text-sm text-[#52525b]">
            {SITE_CONFIG.brand.bn} সবার জন্য সম্পূর্ণ ফ্রি। প্ল্যাটফর্মটি নিরাপদ ও বিশ্বস্ত রাখতে নিচের শর্তাবলি প্রযোজ্য:
          </p>
        </header>

        <section className="studio-card rounded-2xl p-6 space-y-4 text-sm text-[#3f3f46] leading-relaxed">
          <h2 className="text-lg font-bold text-[#18181b]">১. নিষিদ্ধ ব্যবহার (Zero Tolerance)</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>জাতীয় পরিচয়পত্র (NID), জন্মনিবন্ধন, পাসপোর্ট, ড্রাইভিং লাইসেন্স, ব্যাংক স্টেটমেন্ট বা যেকোনো সরকারি/বেসরকারি জাল নথি তৈরি সম্পূর্ণ নিষিদ্ধ।</li>
            <li>সরকারি লোগো, সিল বা কোনো প্রতিষ্ঠানের পরিচয় নকল করে প্রতারণামূলক ডিজাইন তৈরি করা যাবে না।</li>
            <li>ভুয়া সংবাদ (fake news), বানোয়াট উদ্ধৃতি, সাম্প্রদায়িক উসকানি, ঘৃণাত্মক বক্তব্য বা ব্যক্তিগত হয়রানির উদ্দেশ্যে ফটোকার্ড বা মিম তৈরি করা যাবে না।</li>
          </ul>

          <h2 className="text-lg font-bold text-[#18181b] pt-2">২. ব্যবহারকারীর দায়বদ্ধতা</h2>
          <p>
            ব্যবহারকারী নিজে যে ছবি, টেক্সট বা লোগো আপলোড করে ডিজাইন তৈরি করবেন, তার কপিরাইট ও আইনি দায়বদ্ধতা সম্পূর্ণভাবে ব্যবহারকারীর নিজের। ব্যঙ্গাত্মক বা কাল্পনিক কনটেন্টের ক্ষেত্রে “ব্যঙ্গ / নমুনা” লেবেল ব্যবহার করার জন্য অনুরোধ করা হচ্ছে।
          </p>

          <h2 className="text-lg font-bold text-[#18181b] pt-2">৩. লাইসেন্স-নিরাপদ সম্পদ</h2>
          <p>
            প্ল্যাটফর্মে প্রদত্ত ফন্ট, আইকন ও টেমপ্লেটসমূহ ওপেন-সোর্স (OFL/MIT/ISC) অথবা আমাদের নিজস্ব মৌলিক ডিজাইন। আপনি ব্যক্তিগত ও বাণিজ্যিক কাজে ওয়াটারমার্ক ছাড়াই ব্যবহার করতে পারবেন।
          </p>
        </section>
      </article>
    </SiteShell>
  );
}
