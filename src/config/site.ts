export const SITE_CONFIG = {
  brand: {
    en: "ChitroLab",
    bn: "চিত্রল্যাব",
  },
  tagline: {
    bn: "সবার জন্য, সব ফ্রি — ওয়াটারমার্ক নেই, প্রো লক নেই",
    en: "Free for everyone — no watermark, no pro lock",
  },
  description: {
    bn: "বাংলাদেশের প্রথম সম্পূর্ণ ফ্রি বাংলা অনলাইন ডিজাইন ও ইউটিলিটি প্ল্যাটফর্ম। ফটোকার্ড, ভাইরাল মিম, ব্যাকগ্রাউন্ড রিমুভ, পাসপোর্ট সাইজ ছবি, KB কম্প্রেসর, CV, ইউনিকোড-বিজয় ও QR কোড — লগইন ছাড়াই।",
    en: "Bangladesh's free, Bangla-first online design & utility platform. Photocard maker, viral meme generator, background remover, passport photo, KB image compressor, CV maker, Unicode-Bijoy & QR code — no login required.",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://chitrolab.pages.dev",
  email: "support@chitrolab.com",
  support: {
    // Update with your real bKash / Nagad personal or merchant numbers before launch
    bkashNumber: "01XXXXXXXXX (বিকাশ পার্সোনাল — লঞ্চের আগে আপডেট করুন)",
    nagadNumber: "01XXXXXXXXX (নগদ পার্সোনাল — লঞ্চের আগে আপডেট করুন)",
  },
  monetization: {
    // Keep ads disabled until traffic & AdSense approval; never rendered inside editor canvases
    adsEnabled: false,
  },
} as const;
