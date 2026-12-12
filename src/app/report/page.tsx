"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flag } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteShell } from "@/components/layout/SiteShell";

export default function ReportPage() {
  const [category, setCategory] = useState("misuse");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = "অপব্যবহার ও বাগ রিপোর্ট | চিত্রল্যাব (ChitroLab)";
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!details.trim()) return;
    setSubmitted(true);
  }

  return (
    <SiteShell locale="bn" currentPath="/report">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <header>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9a3412] bg-[#fff7ed] border border-[#fed7aa] px-3 py-1 rounded-full mb-3">
            <Flag className="w-3.5 h-3.5" />
            <span>নিরাপত্তা ও অপব্যবহার প্রতিরোধ</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181b]">
            অপব্যবহার, কপিরাইট বা বাগ রিপোর্ট করুন
          </h1>
          <p className="mt-2 text-sm text-[#52525b]">
            কোনো টেমপ্লেটে কপিরাইট সমস্যা, অপব্যবহারের ঝুঁকি বা কারিগরি ত্রুটি নজরে এলে আমাদের জানান।
          </p>
        </header>

        {submitted ? (
          <div className="studio-card rounded-2xl p-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#0f766e] mx-auto" />
            <h2 className="text-lg font-bold text-[#18181b]">
              আপনার রিপোর্ট নথিভুক্ত হয়েছে
            </h2>
            <p className="text-sm text-[#52525b]">
              জরুরি অপব্যবহার বা কপিরাইট অপসারণের জন্য সরাসরি ইমেইল করতে পারেন:{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}?subject=ChitroLab%20Report`}
                className="text-[#0f766e] font-medium underline"
              >
                {SITE_CONFIG.email}
              </a>
            </p>
            <button
              type="button"
              onClick={() => {
                setDetails("");
                setSubmitted(false);
              }}
              className="btn-secondary px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              আরেকটি রিপোর্ট পাঠান
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="studio-card rounded-2xl p-6 space-y-4">
            <div>
              <label htmlFor="report-category" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                রিপোর্টের ধরন
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6d3cb] bg-white text-sm"
              >
                <option value="misuse">ভুয়া খবর / অপব্যবহার ঝুঁকি</option>
                <option value="copyright">ফন্ট / টেমপ্লেট কপিরাইট</option>
                <option value="bug">কারিগরি ত্রুটি (বাগ)</option>
                <option value="feature">নতুন টুল বা ফন্ট অনুরোধ</option>
              </select>
            </div>

            <div>
              <label htmlFor="report-details" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                বিস্তারিত বিবরণ
              </label>
              <textarea
                id="report-details"
                rows={4}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="কোন পেজ বা টেমপ্লেটে সমস্যা দেখেছেন তা সংক্ষেপে লিখুন..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6d3cb] bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              className="btn-primary px-5 py-2.5 rounded-xl text-sm cursor-pointer"
            >
              রিপোর্ট জমা দিন
            </button>
          </form>
        )}
      </div>
    </SiteShell>
  );
}
