"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Printer, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import type { Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

type CvLayout = "classic" | "modern" | "fresher" | "minimal";

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  details: string;
}

interface EducationItem {
  id: string;
  degree: string;
  institute: string;
  year: string;
  result: string;
}

interface CvData {
  lang: "bn" | "en";
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  address: string;
  photoUrl: string;
  summary: string;
  skills: string;
  languages: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
}

const SAMPLE_CV_BN: CvData = {
  lang: "bn",
  fullName: "তানভীর আহমেদ",
  headline: "ডিজিটাল মার্কেটিং ও কনটেন্ট স্পেশালিস্ট",
  phone: "+880 1712-345678",
  email: "tanvir.ahmed@example.com",
  address: "মিরপুর-১০, ঢাকা-১২১৬, বাংলাদেশ",
  photoUrl: "",
  summary:
    "৩+ বছরের অভিজ্ঞতাসম্পন্ন ডিজিটাল মার্কেটিং পেশাজীবী। ফেসবুক অ্যাডস, বাংলা কপিরাইটিং, SEO এবং ই-কমার্স ব্র্যান্ড গ্রোথে দক্ষ।",
  skills: "ফেসবুক মার্কেটিং, বাংলা কপিরাইটিং, SEO, Canva ও চিত্রল্যাব, Google Analytics, MS Excel",
  languages: "বাংলা (মাতৃভাষা), ইংরেজি (সাবলীল)",
  experiences: [
    {
      id: "exp-1",
      role: "সিনিয়র সোশ্যাল মিডিয়া এক্সিকিউটিভ",
      company: "ঢাকা কমার্স লিমিটেড",
      period: "জানুয়ারি ২০২৪ – বর্তমান",
      details: "মাসিক অ্যাড ক্যাম্পেইন পরিচালনা, ফটোকার্ড কপিরাইটিং এবং অর্গানিক রিচ ৪০% বৃদ্ধি।",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "বিবিএ (মার্কেটিং)",
      institute: "ঢাকা বিশ্ববিদ্যালয়",
      year: "২০২২",
      result: "CGPA 3.65 / 4.00",
    },
    {
      id: "edu-2",
      degree: "এইচএসসি (ব্যবসায় শিক্ষা)",
      institute: "নটর ডেম কলেজ, ঢাকা",
      year: "২০১৮",
      result: "GPA 5.00",
    },
  ],
};

const SAMPLE_CV_EN: CvData = {
  lang: "en",
  fullName: "Tanvir Ahmed",
  headline: "Digital Marketing & Content Specialist",
  phone: "+880 1712-345678",
  email: "tanvir.ahmed@example.com",
  address: "Mirpur-10, Dhaka-1216, Bangladesh",
  photoUrl: "",
  summary:
    "Results-driven Digital Marketing Specialist with 3+ years of experience in Meta Ads, Bangla & English copywriting, SEO, and e-commerce growth.",
  skills: "Meta Ads, SEO, Content Strategy, Google Analytics, Excel, Graphic Design",
  languages: "Bengali (Native), English (Fluent)",
  experiences: [
    {
      id: "exp-1",
      role: "Senior Social Media Executive",
      company: "Dhaka Commerce Ltd.",
      period: "Jan 2024 – Present",
      details: "Managed performance campaigns, photocard copywriting, and grew organic reach by 40%.",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "BBA in Marketing",
      institute: "University of Dhaka",
      year: "2022",
      result: "CGPA 3.65 / 4.00",
    },
    {
      id: "edu-2",
      degree: "HSC (Business Studies)",
      institute: "Notre Dame College, Dhaka",
      year: "2018",
      result: "GPA 5.00",
    },
  ],
};

const CV_STORAGE_KEY = "chitrolab_cv_draft_v1";

const LAYOUTS: Array<{ id: CvLayout; label: { bn: string; en: string } }> = [
  { id: "classic", label: { bn: "ক্লিন কর্পোরেট", en: "Classic Corporate" } },
  { id: "modern", label: { bn: "মডার্ন টিল সাইডবার", en: "Modern Teal Sidebar" } },
  { id: "fresher", label: { bn: "ফ্রেশার / গ্র্যাজুয়েট", en: "Fresher / Graduate" } },
  { id: "minimal", label: { bn: "মিনিমাল এডিটোরিয়াল", en: "Minimal Editorial" } },
];

export function CvMakerTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [layout, setLayout] = useState<CvLayout>("classic");
  const [cv, setCv] = useState<CvData>(() => (isBn ? SAMPLE_CV_BN : SAMPLE_CV_EN));

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CV_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CvData;
        if (parsed && typeof parsed.fullName === "string") {
          setCv(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(cv));
    } catch {
      // Ignore quota errors
    }
  }, [cv]);

  function handlePhotoUpload(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCv((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handlePrintPdf() {
    recordToolUsage("cv-maker", "cv-maker");
    window.print();
  }

  const labels =
    cv.lang === "bn"
      ? {
          summary: "ক্যারিয়ার সারসংক্ষেপ",
          experience: "কর্মঅভিজ্ঞতা",
          education: "শিক্ষাগত যোগ্যতা",
          skills: "দক্ষতা",
          languages: "ভাষা",
        }
      : {
          summary: "Career Summary",
          experience: "Work Experience",
          education: "Education",
          skills: "Skills",
          languages: "Languages",
        };

  const skillList = cv.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Layout Switcher & Print CTA (Hidden during print) */}
      <div className="no-print studio-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLayout(l.id)}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer ${
                layout === l.id
                  ? "bg-[#18181b] text-white"
                  : "bg-[#faf9f6] text-[#52525b] border border-[#e7e5e0] hover:bg-[#f3f1ec]"
              }`}
            >
              {l.label[locale]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCv(cv.lang === "bn" ? SAMPLE_CV_EN : SAMPLE_CV_BN)}
            className="btn-secondary px-3 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0f766e]" />
            <span>{cv.lang === "bn" ? "English Sample" : "বাংলা নমুনা"}</span>
          </button>

          <button
            type="button"
            id="btn-print-cv-pdf"
            onClick={handlePrintPdf}
            className="btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isBn ? "A4 PDF ডাউনলোড / প্রিন্ট" : "Download / Print A4 PDF"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form Editor (hidden on print) */}
        <div className="no-print lg:col-span-5 studio-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181b]">
              {isBn ? "আপনার তথ্য লিখুন (অটো-সেভ)" : "Fill Your Details (Auto-Saved)"}
            </h2>
            <button
              type="button"
              onClick={() => setCv(isBn ? SAMPLE_CV_BN : SAMPLE_CV_EN)}
              className="text-xs text-[#71717a] hover:text-[#18181b] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isBn ? "নমুনা রিসেট" : "Reset"}</span>
            </button>
          </div>

          {/* Photo + Basic Info */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="w-16 h-16 rounded-xl border border-dashed border-[#d6d3cb] bg-[#faf9f6] flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
              title={isBn ? "ছবি যোগ করুন" : "Upload Photo"}
            >
              {cv.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cv.photoUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <ImagePlus className="w-5 h-5 text-[#0f766e]" />
              )}
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
            />
            <div className="flex-1 space-y-2">
              <input
                id="cv-fullname"
                type="text"
                value={cv.fullName}
                onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
                placeholder={isBn ? "পূর্ণ নাম" : "Full Name"}
                className="w-full px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-sm font-semibold"
              />
              <input
                type="text"
                value={cv.headline}
                onChange={(e) => setCv({ ...cv, headline: e.target.value })}
                placeholder={isBn ? "পদবি / শিরোনাম" : "Job Title / Headline"}
                className="w-full px-3 py-1.5 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={cv.phone}
              onChange={(e) => setCv({ ...cv, phone: e.target.value })}
              placeholder={isBn ? "মোবাইল নম্বর" : "Phone"}
              className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
            />
            <input
              type="email"
              value={cv.email}
              onChange={(e) => setCv({ ...cv, email: e.target.value })}
              placeholder={isBn ? "ইমেইল" : "Email"}
              className="px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
            />
            <input
              type="text"
              value={cv.address}
              onChange={(e) => setCv({ ...cv, address: e.target.value })}
              placeholder={isBn ? "ঠিকানা" : "Address"}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52525b] mb-1">
              {labels.summary}
            </label>
            <textarea
              rows={3}
              value={cv.summary}
              onChange={(e) => setCv({ ...cv, summary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs leading-relaxed"
            />
          </div>

          {/* Experience List */}
          <div className="space-y-2.5 pt-2 border-t border-[#f3f1ec]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#18181b]">{labels.experience}</span>
              <button
                type="button"
                onClick={() =>
                  setCv({
                    ...cv,
                    experiences: [
                      ...cv.experiences,
                      {
                        id: `exp-${Date.now()}`,
                        role: "",
                        company: "",
                        period: "",
                        details: "",
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-[#0f766e] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBn ? "যোগ করুন" : "Add"}</span>
              </button>
            </div>
            {cv.experiences.map((exp, idx) => (
              <div key={exp.id} className="p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] space-y-2">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...cv.experiences];
                      next[idx] = { ...exp, role: e.target.value };
                      setCv({ ...cv, experiences: next });
                    }}
                    placeholder={isBn ? "পদবি" : "Role"}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCv({
                        ...cv,
                        experiences: cv.experiences.filter((x) => x.id !== exp.id),
                      })
                    }
                    className="text-[#9a3412] p-1 cursor-pointer"
                    aria-label="Remove experience"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...cv.experiences];
                      next[idx] = { ...exp, company: e.target.value };
                      setCv({ ...cv, experiences: next });
                    }}
                    placeholder={isBn ? "প্রতিষ্ঠান" : "Company"}
                    className="px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...cv.experiences];
                      next[idx] = { ...exp, period: e.target.value };
                      setCv({ ...cv, experiences: next });
                    }}
                    placeholder={isBn ? "সময়কাল" : "Period"}
                    className="px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.details}
                  onChange={(e) => {
                    const next = [...cv.experiences];
                    next[idx] = { ...exp, details: e.target.value };
                    setCv({ ...cv, experiences: next });
                  }}
                  placeholder={isBn ? "কাজের বিবরণ" : "Key responsibilities"}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                />
              </div>
            ))}
          </div>

          {/* Education List */}
          <div className="space-y-2.5 pt-2 border-t border-[#f3f1ec]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#18181b]">{labels.education}</span>
              <button
                type="button"
                onClick={() =>
                  setCv({
                    ...cv,
                    education: [
                      ...cv.education,
                      {
                        id: `edu-${Date.now()}`,
                        degree: "",
                        institute: "",
                        year: "",
                        result: "",
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-[#0f766e] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBn ? "যোগ করুন" : "Add"}</span>
              </button>
            </div>
            {cv.education.map((edu, idx) => (
              <div key={edu.id} className="p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] space-y-2">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    placeholder={isBn ? "ডিগ্রি / পরীক্ষা" : "Degree"}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCv({
                        ...cv,
                        education: cv.education.filter((x) => x.id !== edu.id),
                      })
                    }
                    className="text-[#9a3412] p-1 cursor-pointer"
                    aria-label="Remove education"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={edu.institute}
                  onChange={(e) => {
                    const next = [...cv.education];
                    next[idx] = { ...edu, institute: e.target.value };
                    setCv({ ...cv, education: next });
                  }}
                  placeholder={isBn ? "প্রতিষ্ঠানের নাম" : "Institute"}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.year}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, year: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    placeholder={isBn ? "পাসের সন" : "Year"}
                    className="px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={edu.result}
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, result: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                    placeholder={isBn ? "ফলাফল (GPA/CGPA)" : "Result (GPA/CGPA)"}
                    className="px-2.5 py-1.5 rounded-lg border border-[#d6d3cb] bg-white text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#f3f1ec]">
            <div>
              <label className="block text-xs font-semibold text-[#52525b] mb-1">
                {labels.skills} ({isBn ? "কমা দিয়ে আলাদা করুন" : "comma separated"})
              </label>
              <input
                type="text"
                value={cv.skills}
                onChange={(e) => setCv({ ...cv, skills: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52525b] mb-1">
                {labels.languages}
              </label>
              <input
                type="text"
                value={cv.languages}
                onChange={(e) => setCv({ ...cv, languages: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#d6d3cb] bg-[#faf9f6] text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right: Live A4 Vector Preview */}
        <div className="lg:col-span-7">
          <div className="no-print mb-2 text-xs text-[#71717a] flex items-center justify-between">
            <span>{isBn ? "লাইভ A4 প্রিভিউ (ভেক্টর PDF)" : "Live A4 Preview (Vector PDF)"}</span>
            <span>
              {isBn
                ? "টিপস: প্রিন্ট ডায়ালগে “Save as PDF” দিন"
                : "Tip: Choose “Save as PDF” in print dialog"}
            </span>
          </div>

          <div
            id="cv-print-sheet"
            className="bg-white border border-[#e7e5e0] shadow-sm rounded-xl overflow-hidden text-[#18181b]"
          >
            {layout === "modern" ? (
              <div className="grid grid-cols-12 min-h-[780px]">
                {/* Teal Sidebar */}
                <aside className="col-span-4 bg-[#0f766e] text-white p-6 space-y-6">
                  {cv.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cv.photoUrl}
                      alt={cv.fullName}
                      className="w-24 h-24 rounded-full object-cover border-2 border-white/80 mx-auto"
                    />
                  )}
                  <div>
                    <h2 className="text-xl font-bold leading-snug">{cv.fullName}</h2>
                    <p className="text-xs text-[#ccfbf1] mt-1">{cv.headline}</p>
                  </div>
                  <div className="space-y-1.5 text-xs text-[#ecfdf5]">
                    {cv.phone && <p>{cv.phone}</p>}
                    {cv.email && <p className="break-all">{cv.email}</p>}
                    {cv.address && <p>{cv.address}</p>}
                  </div>
                  {skillList.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#99f6e4] mb-2">
                        {labels.skills}
                      </h3>
                      <ul className="space-y-1 text-xs">
                        {skillList.map((sk, i) => (
                          <li key={i}>• {sk}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {cv.languages && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#99f6e4] mb-1">
                        {labels.languages}
                      </h3>
                      <p className="text-xs">{cv.languages}</p>
                    </div>
                  )}
                </aside>

                {/* Main Content */}
                <div className="col-span-8 p-7 space-y-5">
                  {cv.summary && (
                    <section>
                      <h3 className="text-sm font-bold text-[#0f766e] uppercase tracking-wider border-b border-[#e7e5e0] pb-1 mb-2">
                        {labels.summary}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#3f3f46]">{cv.summary}</p>
                    </section>
                  )}

                  {cv.experiences.length > 0 && (
                    <section>
                      <h3 className="text-sm font-bold text-[#0f766e] uppercase tracking-wider border-b border-[#e7e5e0] pb-1 mb-2.5">
                        {labels.experience}
                      </h3>
                      <div className="space-y-3">
                        {cv.experiences.map((exp) => (
                          <div key={exp.id}>
                            <div className="flex justify-between gap-2 text-xs font-bold">
                              <span>{exp.role}</span>
                              <span className="text-[#71717a] font-normal">{exp.period}</span>
                            </div>
                            <div className="text-xs font-medium text-[#0f766e]">{exp.company}</div>
                            {exp.details && (
                              <p className="text-xs text-[#52525b] mt-1 leading-relaxed">
                                {exp.details}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {cv.education.length > 0 && (
                    <section>
                      <h3 className="text-sm font-bold text-[#0f766e] uppercase tracking-wider border-b border-[#e7e5e0] pb-1 mb-2.5">
                        {labels.education}
                      </h3>
                      <div className="space-y-2.5">
                        {cv.education.map((edu) => (
                          <div key={edu.id} className="flex justify-between gap-2 text-xs">
                            <div>
                              <div className="font-bold">{edu.degree}</div>
                              <div className="text-[#52525b]">{edu.institute}</div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-semibold">{edu.year}</div>
                              <div className="text-[#71717a]">{edu.result}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            ) : (
              /* Classic, Fresher & Minimal Single-Column ATS Layouts */
              <div className="p-8 sm:p-10 space-y-5 min-h-[780px]">
                <div
                  className={`flex items-start justify-between gap-4 pb-4 ${
                    layout === "minimal"
                      ? "border-b border-[#e7e5e0]"
                      : "border-b-2 border-[#0f766e]"
                  }`}
                >
                  <div>
                    <h2 className="text-2xl font-bold text-[#18181b]">{cv.fullName}</h2>
                    <p className="text-sm font-medium text-[#0f766e] mt-0.5">{cv.headline}</p>
                    <p className="text-xs text-[#52525b] mt-2">
                      {[cv.phone, cv.email, cv.address].filter(Boolean).join("  ·  ")}
                    </p>
                  </div>
                  {cv.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cv.photoUrl}
                      alt={cv.fullName}
                      className="w-20 h-24 object-cover rounded-lg border border-[#d6d3cb] shrink-0"
                    />
                  )}
                </div>

                {cv.summary && (
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f766e] mb-1.5">
                      {labels.summary}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#3f3f46]">{cv.summary}</p>
                  </section>
                )}

                {/* Fresher places Education before Experience */}
                {layout === "fresher" && cv.education.length > 0 && (
                  <EducationBlock title={labels.education} items={cv.education} />
                )}

                {cv.experiences.length > 0 && (
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f766e] border-b border-[#f3f1ec] pb-1 mb-2">
                      {labels.experience}
                    </h3>
                    <div className="space-y-3">
                      {cv.experiences.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between gap-2 text-xs font-bold">
                            <span>
                              {exp.role} {exp.company ? `— ${exp.company}` : ""}
                            </span>
                            <span className="text-[#71717a] font-normal">{exp.period}</span>
                          </div>
                          {exp.details && (
                            <p className="text-xs text-[#52525b] mt-1 leading-relaxed">
                              {exp.details}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {layout !== "fresher" && cv.education.length > 0 && (
                  <EducationBlock title={labels.education} items={cv.education} />
                )}

                {skillList.length > 0 && (
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f766e] border-b border-[#f3f1ec] pb-1 mb-2">
                      {labels.skills}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {skillList.map((sk, i) => (
                        <span
                          key={i}
                          className="text-xs px-2.5 py-0.5 rounded-md bg-[#f3f1ec] text-[#18181b]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {cv.languages && (
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f766e] border-b border-[#f3f1ec] pb-1 mb-1.5">
                      {labels.languages}
                    </h3>
                    <p className="text-xs text-[#3f3f46]">{cv.languages}</p>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EducationBlock({
  title,
  items,
}: {
  title: string;
  items: EducationItem[];
}) {
  return (
    <section>
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f766e] border-b border-[#f3f1ec] pb-1 mb-2">
        {title}
      </h3>
      <div className="space-y-2">
        {items.map((edu) => (
          <div key={edu.id} className="flex justify-between gap-2 text-xs">
            <div>
              <span className="font-bold">{edu.degree}</span>
              {edu.institute && <span className="text-[#52525b]"> · {edu.institute}</span>}
            </div>
            <div className="text-right shrink-0 text-[#52525b]">
              {[edu.year, edu.result].filter(Boolean).join(" · ")}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
