import type { LocalizedText } from "@/i18n/types";

export type ToolCategory = "design" | "image" | "bangla" | "utility";
export type ToolStatus = "live" | "step2" | "step3";

export interface ToolFaq {
  q: LocalizedText;
  a: LocalizedText;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  category: ToolCategory;
  status: ToolStatus;
  icon:
    | "layout-template"
    | "smile-plus"
    | "eraser"
    | "minimize-2"
    | "id-card"
    | "file-text"
    | "languages"
    | "qr-code"
    | "pen-tool"
    | "file-stack"
    | "scissors"
    | "images"
    | "briefcase";
  shortTitle: LocalizedText;
  title: LocalizedText;
  seoTitle: LocalizedText;
  metaDescription: LocalizedText;
  tagline: LocalizedText;
  searchKeywords: string[];
  steps: Array<LocalizedText>;
  faqs: ToolFaq[];
  relatedIds: string[];
  safetyNotice?: LocalizedText;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: "unicode-to-bijoy",
    slug: "unicode-to-bijoy",
    category: "bangla",
    status: "live",
    icon: "languages",
    shortTitle: {
      bn: "ইউনিকোড ↔ বিজয়",
      en: "Unicode ↔ Bijoy",
    },
    title: {
      bn: "ইউনিকোড থেকে বিজয় ও বিজয় থেকে ইউনিকোড কনভার্টার",
      en: "Unicode to Bijoy & Bijoy to Unicode Converter",
    },
    seoTitle: {
      bn: "ইউনিকোড টু বিজয় কনভার্টার (ফ্রি অনলাইন) — Unicode to Bijoy",
      en: "Unicode to Bijoy Converter Online Free — Bijoy to Unicode",
    },
    metaDescription: {
      bn: "অভ্র বা ইউনিকোড বাংলা লেখা এক ক্লিকে বিজয় (SutonnyMJ) ফন্টে এবং বিজয় লেখা ইউনিকোডে রূপান্তর করুন। নির্ভুল যুক্তাক্ষর ও কার-চিহ্ন সাপোর্ট।",
      en: "Convert Bangla Unicode (Avro) text to Bijoy (SutonnyMJ) ANSI and Bijoy to Unicode instantly with accurate conjunct and vowel-sign support.",
    },
    tagline: {
      bn: "অভ্র/ইউনিকোড ও বিজয় (SutonnyMJ) লেখার তাৎক্ষণিক দুই-মুখী রূপান্তর",
      en: "Instant two-way Bangla conversion between Unicode (Avro) and Bijoy (SutonnyMJ)",
    },
    searchKeywords: [
      "unicode to bijoy",
      "bijoy to unicode",
      "avro to bijoy",
      "sutonnymj",
      "ইউনিকোড টু বিজয়",
      "বিজয় টু ইউনিকোড",
      "অভ্র থেকে বিজয়",
      "বিজয় কনভার্টার",
      "bangla font converter",
      "bijoy convert",
    ],
    steps: [
      {
        bn: "বাম বা উপরের বক্সে আপনার ইউনিকোড (অভ্র) অথবা বিজয় টেক্সট পেস্ট করুন।",
        en: "Paste your Unicode (Avro) or Bijoy ANSI text into the input box.",
      },
      {
        bn: "“ইউনিকোড → বিজয়” অথবা “বিজয় → ইউনিকোড” বাটনে ক্লিক করুন।",
        en: "Click “Unicode → Bijoy” or “Bijoy → Unicode” to convert immediately.",
      },
      {
        bn: "এক ক্লিকে আউটপুট কপি করে MS Word, Photoshop বা Illustrator-এ পেস্ট করুন।",
        en: "Copy the converted text in one tap and paste into MS Word, Photoshop, or Illustrator.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "বিজয় টেক্সট MS Word-এ পেস্ট করলে হিজিবিজি দেখালে কী করব?",
          en: "Why does Bijoy text look garbled after pasting into MS Word?",
        },
        a: {
          bn: "পেস্ট করার পর পুরো লেখাটি সিলেক্ট করে ফন্ট হিসেবে SutonnyMJ নির্বাচন করুন, তাহলে বাংলা লেখা পরিষ্কার দেখাবে।",
          en: "Select the pasted text and change its font to SutonnyMJ (or another Bijoy ANSI font) to view it properly.",
        },
      },
      {
        q: {
          bn: "যুক্তাক্ষর, রেফ (র্), য-ফলা (্য) ও র-ফলা (্র) কি ঠিকমতো কনভার্ট হয়?",
          en: "Are Bangla conjuncts, reph, ja-phala, and ra-phala converted accurately?",
        },
        a: {
          bn: "হ্যাঁ, বাংলা যুক্তাক্ষর, কার-চিহ্নের অবস্থান পরিবর্তন এবং চন্দ্রবিন্দু-সহ স্ট্যান্ডার্ড বিজয় ম্যাপিং অনুসরণ করা হয়েছে।",
          en: "Yes, standard Bijoy ANSI reordering rules for pre-base vowel signs, reph, phalas, and common conjuncts are built in.",
        },
      },
    ],
    relatedIds: ["cv-maker", "bangla-photocard-maker", "qr-code-generator"],
  },
  {
    id: "image-compressor",
    slug: "image-compressor",
    category: "image",
    status: "live",
    icon: "minimize-2",
    shortTitle: {
      bn: "KB ছবি কম্প্রেসর",
      en: "KB Image Compressor",
    },
    title: {
      bn: "নির্দিষ্ট KB-তে ছবির সাইজ কমানো ও রিসাইজ",
      en: "Compress & Resize Photo to Exact KB Online",
    },
    seoTitle: {
      bn: "ছবির সাইজ কমানো (100KB, 50KB, 300x300) — ফ্রি অনলাইন ছবি কম্প্রেসর",
      en: "Image Compressor to Exact KB (100KB, 50KB, 300x300) Free Online",
    },
    metaDescription: {
      bn: "সরকারি চাকরি, BCS, বিশ্ববিদ্যালয় ভর্তি ও অনলাইন ফর্মের জন্য ছবি 100KB, 60KB, 50KB বা 300×300 পিক্সেল ও স্বাক্ষর 300×80 পিক্সেল করুন ফ্রি — ব্রাউজারেই।",
      en: "Reduce photo file size to exact 100KB, 60KB, or 50KB with Bangladesh job portal presets (300×300 photo, 300×80 signature). 100% browser-side.",
    },
    tagline: {
      bn: "BCS/চাকরির ফর্মের 300×300 (100KB) ও স্বাক্ষরের 300×80 (60KB) প্রিসেটসহ",
      en: "Exact KB compression with Bangladesh job application presets (300×300, 300×80)",
    },
    searchKeywords: [
      "image compressor",
      "photo size komano",
      "chobir size komano",
      "100kb",
      "50kb",
      "60kb",
      "300x300",
      "300x80",
      "bcs photo resize",
      "teletalk photo resize",
      "ছবির সাইজ কমানো",
      "ছবি ১০০ কেবি",
      "স্বাক্ষর রিসাইজ",
      "kb reducer",
    ],
    steps: [
      {
        bn: "আপনার ছবি আপলোড করুন (JPG, PNG বা WebP)। ছবিটি কোনো সার্ভারে পাঠানো হয় না।",
        en: "Upload your photo (JPG, PNG, or WebP). It stays 100% on your device.",
      },
      {
        bn: "টেলিটক/চাকরির প্রিসেট (300×300 <100KB বা স্বাক্ষর 300×80 <60KB) বেছে নিন অথবা নিজস্ব টার্গেট KB লিখুন।",
        en: "Pick a quick preset (Teletalk 300×300 <100KB or Signature 300×80 <60KB) or set a custom target KB.",
      },
      {
        bn: "কম্প্রেস করা ছবির মান ও ফাইল সাইজ দেখে সরাসরি ডাউনলোড করুন।",
        en: "Review the exact output KB and preview, then download with zero watermark.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "টেলিটক বা সরকারি চাকরির আবেদনের ছবি ও স্বাক্ষরের মাপ কত?",
          en: "What are the required photo and signature sizes for Bangladesh govt job forms?",
        },
        a: {
          bn: "সাধারণত টেলিটক/BCS আবেদনে রঙিন ছবি 300×300 পিক্সেল (সর্বোচ্চ 100KB) এবং স্বাক্ষর 300×80 পিক্সেল (সর্বোচ্চ 60KB) লাগে। আমাদের এক-ক্লিক প্রিসেটে দুটোই দেওয়া আছে।",
          en: "Most Teletalk/BCS applications require a 300×300px photo (max 100KB) and a 300×80px signature (max 60KB). Both are included as one-tap presets.",
        },
      },
      {
        q: {
          bn: "আমার ব্যক্তিগত ছবি কি সার্ভারে সেভ হয়?",
          en: "Is my personal photo uploaded or stored on any server?",
        },
        a: {
          bn: "না। পুরো কম্প্রেশন ও রিসাইজ আপনার ফোনের বা কম্পিউটারের ব্রাউজারেই হয়।",
          en: "No. Compression and resizing happen locally in your browser using HTML5 Canvas.",
        },
      },
    ],
    relatedIds: ["passport-photo-size", "background-remover", "cv-maker"],
  },
  {
    id: "passport-photo-size",
    slug: "passport-photo-size",
    category: "image",
    status: "live",
    icon: "id-card",
    shortTitle: {
      bn: "পাসপোর্ট সাইজ ছবি",
      en: "Passport Photo Maker",
    },
    title: {
      bn: "পাসপোর্ট, স্ট্যাম্প ও ভিসা সাইজ ছবি মেকার (A4 প্রিন্ট শিটসহ)",
      en: "Passport, Stamp & Visa Size Photo Maker with A4 Print Sheet",
    },
    seoTitle: {
      bn: "পাসপোর্ট সাইজ ছবি বানানো ও A4 প্রিন্ট শিট মেকার (ফ্রি) — Bangladesh",
      en: "Bangladesh Passport & Stamp Size Photo Maker + A4 Print Sheet Free",
    },
    metaDescription: {
      bn: "ঘরে বসে বাংলাদেশি পাসপোর্ট (45×55mm / 40×50mm), স্ট্যাম্প (20×25mm) ও ভিসা সাইজ ছবি বানান। এক ক্লিকে A4/4R প্রিন্ট শিট তৈরি ও 300 DPI ডাউনলোড।",
      en: "Create Bangladesh passport (45×55mm, 40×50mm), stamp (20×25mm), and visa size photos with instant 300 DPI single photo and A4/4R printable sheets.",
    },
    tagline: {
      bn: "পাসপোর্ট, স্ট্যাম্প ও ভিসা সাইজ ক্রপ + এক শিটে একাধিক কপি প্রিন্ট-রেডি",
      en: "BD passport, stamp & visa presets with printable multi-copy A4 & 4R sheets",
    },
    searchKeywords: [
      "passport size photo",
      "passport photo maker bd",
      "stamp size photo",
      "visa photo size",
      "পাসপোর্ট সাইজ ছবি",
      "পাসপোর্ট ছবি বানানো",
      "স্ট্যাম্প সাইজ ছবি",
      "a4 passport photo sheet",
      "4r photo sheet",
      "45x55mm",
      "nid photo size 300x300",
      "teletalk photo resize",
      "national id photo",
    ],
    steps: [
      {
        bn: "পরিষ্কার আলোয় তোলা সামনের দিকের ছবি আপলোড করুন।",
        en: "Upload a well-lit front-facing portrait photo.",
      },
      {
        bn: "প্রিসেট (পাসপোর্ট 45×55mm, বাংলাদেশি স্ট্যান্ডার্ড 40×50mm, স্ট্যাম্প 20×25mm, টেলিটক/NID 300×300 বা US ভিসা 51×51mm) নির্বাচন করে জুম ও পজিশন ঠিক করুন।",
        en: "Choose a preset (45×55mm, 40×50mm BD standard, 20×25mm Stamp, Teletalk/NID 300×300, or 51×51mm Visa) and adjust zoom & position.",
      },
      {
        bn: "সিঙ্গেল ছবি অথবা স্টুডিওতে প্রিন্ট করার জন্য A4 / 4R মাল্টি-কপি শিট (300 DPI) ডাউনলোড করুন।",
        en: "Download either the single 300 DPI photo or a ready-to-print A4 / 4R multi-copy sheet.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "বাংলাদেশে পাসপোর্ট ও স্ট্যাম্প সাইজ ছবির প্রচলিত মাপ কত?",
          en: "What are the standard Bangladesh passport and stamp photo dimensions?",
        },
        a: {
          bn: "বাংলাদেশে সাধারণত পাসপোর্ট সাইজ 40×50mm বা 45×55mm (প্রায় 1.5×1.9 ইঞ্চি) এবং স্ট্যাম্প সাইজ 20×25mm (প্রায় 0.8×1 ইঞ্চি) ব্যবহৃত হয়।",
          en: "In Bangladesh, passport photos are typically 40×50mm or 45×55mm, and stamp-size photos are 20×25mm.",
        },
      },
      {
        q: {
          bn: "NID সংশোধন বা সরকারি চাকরির আবেদনের ছবি ও যাচাইয়ের নিয়ম কী?",
          en: "What are the photo specs for NID correction or govt job (Teletalk) applications?",
        },
        a: {
          bn: "সরকারি চাকরি (Teletalk/BCS) ও অনলাইন আবেদনে সাধারণত 300×300 px (সর্বোচ্চ 100KB) ছবি ও 300×80 px স্বাক্ষর লাগে। স্মার্ট NID কার্ড যাচাই বা সংশোধনের জন্য সর্বদা নির্বাচন কমিশনের অফিসিয়াল পোর্টাল (services.nidw.gov.bd) ব্যবহার করুন।",
          en: "Bangladesh govt job portals (Teletalk/BCS) require 300×300 px photos (max 100KB) and 300×80 px signatures. For official NID verification or corrections, always use services.nidw.gov.bd.",
        },
      },
      {
        q: {
          bn: "4R বা A4 শিট ডাউনলোড করে কি সরাসরি দোকানে প্রিন্ট করা যাবে?",
          en: "Can I print the downloaded 4R or A4 sheet directly at a photo lab?",
        },
        a: {
          bn: "হ্যাঁ, শিটটি 300 DPI প্রিন্ট রেজোলিউশনে হালকা কাটিং বর্ডারসহ তৈরি হয়, যাতে যেকোনো স্টুডিও বা কালার প্রিন্টারে ঝকঝকে প্রিন্ট আসে।",
          en: "Yes, sheets are exported at crisp 300 DPI with subtle trim borders ready for any photo studio or color printer.",
        },
      },
    ],
    relatedIds: ["image-compressor", "signature-cleaner", "cv-maker"],
  },
  {
    id: "qr-code-generator",
    slug: "qr-code-generator",
    category: "utility",
    status: "live",
    icon: "qr-code",
    shortTitle: {
      bn: "QR কোড ও WhatsApp লিংক",
      en: "QR Code & WhatsApp Link",
    },
    title: {
      bn: "ফ্রি QR কোড, WiFi QR ও WhatsApp লিংক জেনারেটর",
      en: "Free QR Code, WiFi QR & WhatsApp Link Generator",
    },
    seoTitle: {
      bn: "ফ্রি QR কোড জেনারেটর — WiFi QR ও WhatsApp লিংক তৈরি করুন (ওয়াটারমার্ক নেই)",
      en: "Free QR Code Generator — URL, WiFi QR & WhatsApp Link (PNG & SVG)",
    },
    metaDescription: {
      bn: "ওয়েবসাইট, ফেসবুক পেজ, WiFi পাসওয়ার্ড ও WhatsApp নম্বরের জন্য হাই-রেজোলিউশন QR কোড তৈরি করুন। কাস্টম রঙ ও PNG/SVG ডাউনলোড সম্পূর্ণ ফ্রি।",
      en: "Generate high-resolution QR codes for URLs, WiFi networks, WhatsApp chat links, and phone numbers. Custom colors with free PNG & SVG download.",
    },
    tagline: {
      bn: "URL, WiFi পাসওয়ার্ড, WhatsApp (wa.me) লিংক ও ফোন নম্বরের QR কোড — PNG ও SVG",
      en: "Create QR codes for URLs, WiFi, WhatsApp (wa.me) links & phone numbers in PNG/SVG",
    },
    searchKeywords: [
      "qr code generator",
      "wifi qr code",
      "whatsapp link generator",
      "wa.me link",
      "কিউআর কোড",
      "ওয়াইফাই কিউআর কোড",
      "হোয়াটসঅ্যাপ লিংক",
      "qr banano",
      "free qr code",
    ],
    steps: [
      {
        bn: "QR কোডের ধরন বেছে নিন: ওয়েবসাইট/টেক্সট, WiFi, WhatsApp লিংক বা ফোন নম্বর।",
        en: "Select QR type: URL/Text, WiFi network, WhatsApp chat link, or Phone.",
      },
      {
        bn: "তথ্য লিখুন এবং পছন্দমতো রঙ, ব্যাকগ্রাউন্ড ও এরর-কারেকশন লেভেল ঠিক করুন।",
        en: "Enter your details and customize foreground/background colors or error correction.",
      },
      {
        bn: "হাই-রেজোলিউশন PNG অথবা প্রিন্ট-রেডি ভেক্টর SVG ফরম্যাটে ডাউনলোড করুন।",
        en: "Download in crisp PNG for digital sharing or vector SVG for print.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "এই QR কোডের মেয়াদ কি কখনো শেষ হবে?",
          en: "Do these QR codes ever expire?",
        },
        a: {
          bn: "না! এগুলো স্ট্যাটিক QR কোড, কোনো মধ্যবর্তী লিংক বা সাবস্ক্রিপশন ছাড়াই আজীবন কাজ করবে।",
          en: "Never. They are pure static QR codes with no redirect traps or expiration.",
        },
      },
      {
        q: {
          bn: "দোকান বা অফিসের WiFi-এর জন্য QR কোড কীভাবে বানাব?",
          en: "How do I create a WiFi QR code for my shop or office?",
        },
        a: {
          bn: "উপরের “WiFi” ট্যাবে গিয়ে নেটওয়ার্কের নাম (SSID) ও পাসওয়ার্ড দিন। তৈরি QR কোড প্রিন্ট করে রাখলে গ্রাহকরা স্ক্যান করেই কানেক্ট করতে পারবে।",
          en: "Switch to the “WiFi” tab, enter your SSID and password, then download and print the QR code for instant scanning.",
        },
      },
    ],
    relatedIds: ["bangla-photocard-maker", "bangla-meme-generator", "unicode-to-bijoy"],
  },
  {
    id: "bangla-photocard-maker",
    slug: "bangla-photocard-maker",
    category: "design",
    status: "live",
    icon: "layout-template",
    shortTitle: {
      bn: "বাংলা ফটোকার্ড মেকার",
      en: "Bangla Photocard Maker",
    },
    title: {
      bn: "বাংলা ফটোকার্ড ও নিউজ কার্ড মেকার (ফ্রি টেমপ্লেটসহ)",
      en: "Bangla Photocard & News Card Maker (Free Templates)",
    },
    seoTitle: {
      bn: "বাংলা ফটোকার্ড মেকার — ফ্রি নিউজ ফটোকার্ড ও উক্তি কার্ড বানান",
      en: "Bangla Photocard Maker Free Online — News & Quote Card Templates",
    },
    metaDescription: {
      bn: "ফেসবুক পেজ, নিউজ পোর্টাল ও উক্তির জন্য বাংলা ফটোকার্ড তৈরি করুন লগইন ও ওয়াটারমার্ক ছাড়াই। প্রিমিয়াম OFL বাংলা ফন্ট ও রেডিমেড টেমপ্লেট।",
      en: "Design Bangla news photocards, quote cards, and social banners with curated Bengali fonts and templates. Free with no login or watermark.",
    },
    tagline: {
      bn: "নিউজ ফটোকার্ড, উক্তি, শুভেচ্ছা ও অফার কার্ড — ড্র্যাগ-ড্রপ বাংলা এডিটর",
      en: "News photocards, quotes, wishes & offers with a Bangla-first canvas editor",
    },
    searchKeywords: [
      "bangla photocard maker",
      "photocard banano",
      "photo card",
      "news photocard",
      "quote card bangla",
      "ফটোকার্ড",
      "ফটো কার্ড",
      "নিউজ ফটোকার্ড",
      "উক্তি কার্ড",
      "ফটোকার্ড বানানো",
    ],
    steps: [
      {
        bn: "নিউজ, উক্তি বা শুভেচ্ছা ক্যাটাগরি থেকে পছন্দের টেমপ্লেট বাছাই করুন।",
        en: "Pick a news, quote, or greeting template to start immediately.",
      },
      {
        bn: "নিজের ছবি বসান, বাংলা ফন্ট ও রঙ পরিবর্তন করে শিরোনাম লিখুন।",
        en: "Drop in your photo, customize Bangla typography, and adjust colors.",
      },
      {
        bn: "ওয়াটারমার্ক ছাড়াই হাই-রেজোলিউশন PNG/JPG ডাউনলোড করুন।",
        en: "Export crisp PNG/JPG at up to 3x resolution with zero watermark.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "নিউজ ফটোকার্ড তৈরিতে কি কোনো ওয়াটারমার্ক থাকবে?",
          en: "Will there be any watermark on exported photocards?",
        },
        a: {
          bn: "না, চিত্রল্যাবে কোনো ওয়াটারমার্ক নেই। তবে ভুয়া খবর রোধে ব্যঙ্গাত্মক কন্টেন্টের জন্য ঐচ্ছিক “ব্যঙ্গ/নমুনা” ব্যাজ ব্যবহারের সুবিধা থাকবে।",
          en: "No watermark is forced. For responsible publishing, an optional “Satire/Sample” badge is available.",
        },
      },
    ],
    relatedIds: ["bangla-meme-generator", "background-remover", "unicode-to-bijoy"],
    safetyNotice: {
      bn: "দায়িত্বশীল ব্যবহার: বানোয়াট সংবাদ, মিথ্যা উদ্ধৃতি বা কোনো সংবাদমাধ্যমের লোগো অনুমতি ছাড়া ব্যবহার করা নিষিদ্ধ। ব্যঙ্গাত্মক পোস্টে “ব্যঙ্গ/নমুনা” ব্যাজ ব্যবহার করুন।",
      en: "Responsible use: Do not fabricate news, misattribute quotes, or impersonate media outlets. Use the “Satire/Sample” label for parody content.",
    },
  },
  {
    id: "bangla-meme-generator",
    slug: "bangla-meme-generator",
    category: "design",
    status: "live",
    icon: "smile-plus",
    shortTitle: {
      bn: "ভাইরাল বাংলা মিম জেনারেটর",
      en: "Viral Bangla Meme Generator",
    },
    title: {
      bn: "ভাইরাল বাংলা মিম জেনারেটর (ফ্রি ও ওয়াটারমার্ক-মুক্ত)",
      en: "Viral Bangla Meme Generator (Free & No Watermark)",
    },
    seoTitle: {
      bn: "বাংলা মিম জেনারেটর — অনলাইনে ভাইরাল বাংলা মিম বানান ফ্রি",
      en: "Bangla Meme Generator Online Free — Create Viral Memes Without Watermark",
    },
    metaDescription: {
      bn: "ক্লাসিক আউটলাইন টেক্সট, ২-প্যানেল/৪-প্যানেল তুলনা, রিঅ্যাকশন হেডার ও প্যারোডি স্টাইল দিয়ে ৩০ সেকেন্ডে ভাইরাল বাংলা মিম বানান। কোনো ওয়াটারমার্ক নেই।",
      en: "Make viral Bangla & English memes in seconds with classic outlined text, 2-panel/4-panel layouts, reaction headers & custom photo uploads. Zero watermark.",
    },
    tagline: {
      bn: "আউটলাইন বাংলা টেক্সট, ২/৪-প্যানেল তুলনা ও রিঅ্যাকশন হেডার মিম লেআউট",
      en: "Classic outlined Bangla text, 2/4-panel layouts, reaction headers & stickers",
    },
    searchKeywords: [
      "bangla meme generator",
      "meme maker",
      "meme banano",
      "viral meme",
      "funny meme bangla",
      "মিম জেনারেটর",
      "মিম বানানো",
      "ভাইরাল মিম",
      "ফানি মিম",
      "বাংলা মিম",
    ],
    steps: [
      {
        bn: "ক্লাসিক, রিঅ্যাকশন হেডার, ২-প্যানেল বা ৪-প্যানেল মিম লেআউট বেছে নিন।",
        en: "Pick a classic, reaction-header, 2-panel, or 4-panel meme layout.",
      },
      {
        bn: "আপনার ছবি দিন এবং সাদা-কালো আউটলাইন বাংলা টেক্সট ও স্টিকার বসান।",
        en: "Upload your photo and add bold outlined Bangla/English captions and stickers.",
      },
      {
        bn: "ফেসবুক, মেসেঞ্জার বা হোয়াটসঅ্যাপে শেয়ার করার জন্য সরাসরি PNG ডাউনলোড করুন।",
        en: "Export instant watermark-free PNG ready for Facebook, Messenger, or WhatsApp.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "মোবাইল দিয়ে কি সহজে বাংলা মিম বানানো যাবে?",
          en: "Does the meme generator work smoothly on mobile phones?",
        },
        a: {
          bn: "হ্যাঁ, এটি মোবাইল-ফার্স্ট টাচ এডিটর হিসেবে তৈরি হচ্ছে—লগইন ও ওয়াটারমার্ক ছাড়াই কয়েক সেকেন্ডে মিম ডাউনলোড করা যাবে।",
          en: "Yes, it is designed mobile-first with touch controls and zero watermark.",
        },
      },
    ],
    relatedIds: ["bangla-photocard-maker", "background-remover", "image-compressor"],
    safetyNotice: {
      bn: "কমিউনিটি নীতিমালা: ঘৃণাত্মক বক্তব্য, ব্যক্তিগত হয়রানি বা গুজব ছড়ানোর উদ্দেশ্যে মিম তৈরি করবেন না। প্যারোডি মিমের জন্য ঐচ্ছিক “প্যারোডি/মিম” ব্যাজ ব্যবহার করুন।",
      en: "Community guideline: Do not create harassment, hate speech, or misinformation. Use the optional “Parody/Meme” badge where helpful.",
    },
  },
  {
    id: "background-remover",
    slug: "background-remover",
    category: "image",
    status: "live",
    icon: "eraser",
    shortTitle: {
      bn: "ব্যাকগ্রাউন্ড রিমুভার",
      en: "Background Remover",
    },
    title: {
      bn: "ছবির ব্যাকগ্রাউন্ড রিমুভার (১০০% ফ্রি ও ব্রাউজার-সাইড)",
      en: "Free AI Background Remover (100% Browser-Side)",
    },
    seoTitle: {
      bn: "ছবির ব্যাকগ্রাউন্ড রিমুভ ফ্রি অনলাইন — HD PNG (ওয়াটারমার্ক নেই)",
      en: "Free Background Remover Online HD — No Login, 100% Browser-Side",
    },
    metaDescription: {
      bn: "এক ক্লিকে যেকোনো ছবির ব্যাকগ্রাউন্ড মুছে স্বচ্ছ PNG অথবা পাসপোর্টের সাদা/নীল ব্যাকগ্রাউন্ড দিন। সম্পূর্ণ ফ্রি, ছবি সার্ভারে যায় না।",
      en: "Remove image backgrounds automatically inside your browser with AI WASM. Export transparent PNG or white/blue passport backgrounds free.",
    },
    tagline: {
      bn: "ব্রাউজারেই AI দিয়ে ব্যাকগ্রাউন্ড রিমুভ — ট্রান্সপারেন্ট PNG বা সাদা/নীল ব্যাকগ্রাউন্ড",
      en: "Private browser-side AI background removal with transparent or solid backdrops",
    },
    searchKeywords: [
      "background remover",
      "remove bg free",
      "bg remove",
      "transparent png",
      "ব্যাকগ্রাউন্ড রিমুভ",
      "ছবির ব্যাকগ্রাউন্ড রিমুভ",
      "ব্যাকগ্রাউন্ড সাদা করা",
      "bg katar website",
    ],
    steps: [
      {
        bn: "যেকোনো পোর্ট্রেট, প্রোডাক্ট বা লোগো ছবি আপলোড করুন।",
        en: "Upload any portrait, product, or object photo.",
      },
      {
        bn: "ব্রাউজার-সাইড AI মডেল স্বয়ংক্রিয়ভাবে ব্যাকগ্রাউন্ড আলাদা করবে।",
        en: "The in-browser AI model automatically separates the foreground.",
      },
      {
        bn: "ট্রান্সপারেন্ট PNG অথবা সাদা/নীল/পছন্দের রঙ বসিয়ে ফ্রি ডাউনলোড করুন।",
        en: "Download transparent PNG or apply a crisp white/blue backdrop.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "HD কোয়ালিটিতে ডাউনলোড করতে কি টাকা বা প্রো অ্যাকাউন্ট লাগবে?",
          en: "Does HD download require a Pro account?",
        },
        a: {
          bn: "না, চিত্রল্যাবে ফুল রেজোলিউশন ট্রান্সপারেন্ট PNG ডাউনলোড সম্পূর্ণ ফ্রি।",
          en: "No, full-resolution transparent PNG download is completely free.",
        },
      },
    ],
    relatedIds: ["passport-photo-size", "image-compressor", "bangla-photocard-maker"],
  },
  {
    id: "cv-maker",
    slug: "cv-maker",
    category: "utility",
    status: "live",
    icon: "file-text",
    shortTitle: {
      bn: "ফ্রি CV / রেজুমে মেকার",
      en: "Free CV / Resume Maker",
    },
    title: {
      bn: "বাংলা ও ইংরেজি CV / রেজুমে মেকার (ওয়াটারমার্ক-মুক্ত PDF)",
      en: "Free CV / Resume Maker for Bangladesh (Clean A4 PDF)",
    },
    seoTitle: {
      bn: "ফ্রি সিভি মেকার অনলাইন (বাংলা ও ইংরেজি) — Free CV Maker Bangladesh",
      en: "Free CV & Resume Maker Bangladesh — Clean ATS-Friendly A4 PDF",
    },
    metaDescription: {
      bn: "বাংলাদেশের চাকরির বাজারের উপযোগী ক্লিন ও ATS-ফ্রেন্ডলি CV/রেজুমে তৈরি করুন। বাংলা ও ইংরেজি সাপোর্ট, ওয়াটারমার্ক-মুক্ত A4 PDF ডাউনলোড ফ্রি।",
      en: "Build clean, ATS-friendly CVs tailored for Bangladesh jobs in Bengali or English. Download crisp A4 PDF completely free without watermarks.",
    },
    tagline: {
      bn: "ফ্রেশার ও অভিজ্ঞদের জন্য বাংলা/ইংরেজি CV — ক্লিন ভেক্টর A4 PDF ডাউনলোড",
      en: "Clean Bangla & English CV layouts with sharp vector A4 PDF export",
    },
    searchKeywords: [
      "cv maker",
      "resume maker",
      "cv banano",
      "cv banan",
      "free cv maker bd",
      "সিভি মেকার",
      "সিভি বানানো",
      "বায়োডাটা",
      "biodata maker",
      "রেজুমে",
    ],
    steps: [
      {
        bn: "ব্যক্তিগত তথ্য, শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও দক্ষতা পূরণ করুন।",
        en: "Fill in your contact details, education, experience, and skills.",
      },
      {
        bn: "ক্লিন কর্পোরেট, ফ্রেশার বা বাংলা লেআউট থেকে পছন্দের ডিজাইন দেখুন।",
        en: "Switch between clean corporate, fresher, or Bangla layouts with live preview.",
      },
      {
        bn: "ওয়াটারমার্ক-মুক্ত ঝকঝকে A4 PDF ডাউনলোড করুন।",
        en: "Export a razor-sharp, watermark-free A4 PDF.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "ডাউনলোড করার সময় কি লগইন বা পেমেন্ট চাইবে?",
          en: "Will it ask for payment right before PDF download?",
        },
        a: {
          bn: "একদমই না! অনেক বিদেশি সাইট শেষে টাকা চায়, কিন্তু চিত্রল্যাবে CV তৈরি ও PDF ডাউনলোড ১০০% ফ্রি।",
          en: "Never! Unlike paywalled resume builders, creating and exporting your PDF is 100% free.",
        },
      },
    ],
    relatedIds: ["passport-photo-size", "image-compressor", "unicode-to-bijoy"],
  },
  {
    id: "signature-cleaner",
    slug: "signature-cleaner",
    category: "image",
    status: "live",
    icon: "pen-tool",
    shortTitle: {
      bn: "স্বাক্ষর ক্লিনার (300×80)",
      en: "Signature Cleaner (300×80)",
    },
    title: {
      bn: "স্বাক্ষরের ব্যাকগ্রাউন্ড রিমুভার ও 300×80 রিসাইজার",
      en: "Signature Background Cleaner & 300×80 Resizer",
    },
    seoTitle: {
      bn: "স্বাক্ষর ব্যাকগ্রাউন্ড রিমুভ ও 300×80 px মেকার (ফ্রি) — BCS / Teletalk",
      en: "Signature Cleaner Transparent PNG & 300×80 Resizer Free",
    },
    metaDescription: {
      bn: "কাগজে করা স্বাক্ষরের ছবি থেকে কাগজের দাগ মুছে স্বচ্ছ PNG বা চাকরির আবেদনের 300×80 পিক্সেল JPG বানান ফ্রি — ব্রাউজারেই।",
      en: "Clean paper shadows from your signature photo and export transparent PNG or 300×80 px Teletalk/BCS JPG free.",
    },
    tagline: {
      bn: "কাগজের দাগ পরিষ্কার করে স্বচ্ছ PNG বা টেলিটক 300×80 px স্বাক্ষর তৈরি",
      en: "Remove paper background for transparent PNG or 300×80 px job signature",
    },
    searchKeywords: [
      "signature cleaner",
      "signature resize",
      "300x80",
      "teletalk signature",
      "স্বাক্ষর ক্লিনার",
      "স্বাক্ষর রিসাইজ",
      "স্বাক্ষর ব্যাকগ্রাউন্ড রিমুভ",
    ],
    steps: [
      {
        bn: "সাদা কাগজে কলম দিয়ে স্বাক্ষর করে পরিষ্কার ছবি তুলে আপলোড করুন।",
        en: "Upload a clear photo of your handwritten signature on white paper.",
      },
      {
        bn: "থ্রেশহোল্ড স্লাইডার ও কালির রঙ (কালো/নীল) ঠিক করুন।",
        en: "Adjust cleanup threshold and pick ink color (Black/Blue/Original).",
      },
      {
        bn: "টেলিটক 300×80 JPG অথবা স্বচ্ছ PNG ডাউনলোড করুন।",
        en: "Download 300×80 px JPG or transparent PNG.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "টেলিটক বা সরকারি চাকরির স্বাক্ষরের মাপ কত?",
          en: "What is the required signature size for Bangladesh govt job forms?",
        },
        a: {
          bn: "৩০০×৮০ পিক্সেল (সর্বোচ্চ ৬০ KB), যা এখানে ডিফল্ট প্রিসেট হিসেবে দেওয়া আছে।",
          en: "300×80 pixels (under 60 KB), which is selected by default here.",
        },
      },
    ],
    relatedIds: ["image-compressor", "passport-photo-size", "cv-maker"],
  },
  {
    id: "pdf-merge",
    slug: "pdf-merge",
    category: "utility",
    status: "live",
    icon: "file-stack",
    shortTitle: {
      bn: "PDF মার্জ (একত্র করা)",
      en: "PDF Merge",
    },
    title: {
      bn: "একাধিক PDF ফাইল একসাথে জোড়া লাগান (ফ্রি)",
      en: "Merge Multiple PDF Files Free Online",
    },
    seoTitle: {
      bn: "পিডিএফ মার্জ অনলাইন (ফ্রি) — একাধিক PDF একসাথে জোড়া লাগান",
      en: "Merge PDF Online Free — Combine PDFs Privately in Browser",
    },
    metaDescription: {
      bn: "কোনো সীমা বা ওয়াটারমার্ক ছাড়াই একাধিক PDF ফাইল একসাথে যুক্ত করুন। ফাইল সার্ভারে যায় না, আপনার ব্রাউজারেই প্রসেস হয়।",
      en: "Combine multiple PDF documents in any order inside your browser. Zero upload, zero watermark.",
    },
    tagline: {
      bn: "একাধিক PDF সাজিয়ে একটি ফাইলে যুক্ত করুন — ১০০% ব্রাউজারে",
      en: "Reorder and combine multiple PDFs locally in your browser",
    },
    searchKeywords: [
      "pdf merge",
      "combine pdf",
      "pdf jora",
      "পিডিএফ মার্জ",
      "পিডিএফ একত্র করা",
    ],
    steps: [
      {
        bn: "দুই বা ততোধিক PDF ফাইল নির্বাচন করুন।",
        en: "Select two or more PDF files from your device.",
      },
      {
        bn: "উপর-নিচ বাটন দিয়ে পৃষ্ঠার ক্রম সাজিয়ে নিন।",
        en: "Reorder files using the up/down arrows.",
      },
      {
        bn: "“সব PDF মার্জ করে ডাউনলোড” বাটনে ক্লিক করুন।",
        en: "Click Merge & Download PDF.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "বড় বা গোপনীয় PDF মার্জ করা কি নিরাপদ?",
          en: "Is it safe to merge confidential PDFs here?",
        },
        a: {
          bn: "হ্যাঁ, কোনো PDF আমাদের সার্ভারে আপলোড হয় না—সব কাজ আপনার ডিভাইসেই হয়।",
          en: "Yes, files never leave your browser.",
        },
      },
    ],
    relatedIds: ["pdf-split", "image-to-pdf", "cv-maker"],
  },
  {
    id: "pdf-split",
    slug: "pdf-split",
    category: "utility",
    status: "live",
    icon: "scissors",
    shortTitle: {
      bn: "PDF স্প্লিট (পৃষ্ঠা আলাদা)",
      en: "PDF Split / Extract",
    },
    title: {
      bn: "PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করুন (ফ্রি)",
      en: "Split PDF & Extract Pages Free Online",
    },
    seoTitle: {
      bn: "পিডিএফ স্প্লিট অনলাইন — PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করুন",
      en: "Split PDF Online Free — Extract Pages Privately in Browser",
    },
    metaDescription: {
      bn: "বড় PDF ফাইল থেকে শুধু দরকারি পৃষ্ঠাগুলো (যেমন 1-3, 5) আলাদা করে নতুন PDF ডাউনলোড করুন ফ্রি ও নিরাপদে।",
      en: "Extract specific page ranges (e.g., 1-3, 5) from any PDF locally in your browser.",
    },
    tagline: {
      bn: "বড় PDF থেকে দরকারি পৃষ্ঠা আলাদা করে নতুন PDF বানান",
      en: "Extract specific page ranges into a new PDF in seconds",
    },
    searchKeywords: ["pdf split", "extract pdf pages", "পিডিএফ স্প্লিট", "পিডিএফ কাটা"],
    steps: [
      {
        bn: "আপনার PDF ফাইল আপলোড করুন।",
        en: "Upload your PDF file.",
      },
      {
        bn: "পৃষ্ঠা নম্বর বা রেঞ্জ (যেমন: 1-3, 5) লিখুন।",
        en: "Enter page numbers or ranges (e.g., 1-3, 5).",
      },
      {
        bn: "আলাদা করা নতুন PDF ডাউনলোড করুন।",
        en: "Download your extracted PDF.",
      },
    ],
    faqs: [],
    relatedIds: ["pdf-merge", "image-to-pdf", "cv-maker"],
  },
  {
    id: "image-to-pdf",
    slug: "image-to-pdf",
    category: "utility",
    status: "live",
    icon: "images",
    shortTitle: {
      bn: "ছবি থেকে PDF",
      en: "Image to PDF",
    },
    title: {
      bn: "একাধিক ছবি (JPG/PNG) থেকে PDF তৈরি করুন",
      en: "Convert Multiple JPG & PNG Images to PDF Free",
    },
    seoTitle: {
      bn: "ছবি থেকে পিডিএফ (Image to PDF) — ফ্রি অনলাইন কনভার্টার",
      en: "Image to PDF Converter Free Online — JPG & PNG to A4 PDF",
    },
    metaDescription: {
      bn: "মোবাইলে তোলা নোট, ডকুমেন্ট বা ছবি সাজিয়ে A4 PDF বানান লগইন ও ওয়াটারমার্ক ছাড়াই।",
      en: "Combine JPG and PNG photos into a clean A4 or full-size PDF without watermarks.",
    },
    tagline: {
      bn: "JPG/PNG ছবি সাজিয়ে A4 বা ফুল-সাইজ PDF তৈরি — ওয়াটারমার্ক নেই",
      en: "Turn multiple JPG/PNG photos into a clean A4 or full-size PDF",
    },
    searchKeywords: ["image to pdf", "jpg to pdf", "ছবি থেকে পিডিএফ", "chobi theke pdf"],
    steps: [
      {
        bn: "এক বা একাধিক JPG/PNG ছবি যোগ করুন।",
        en: "Add one or more JPG/PNG images.",
      },
      {
        bn: "ক্রমানুসারে সাজিয়ে A4 বা ছবির মাপ বেছে নিন।",
        en: "Reorder images and choose A4 or Fit-to-Image.",
      },
      {
        bn: "PDF ডাউনলোড করুন।",
        en: "Download your PDF.",
      },
    ],
    faqs: [],
    relatedIds: ["pdf-merge", "pdf-split", "image-compressor"],
  },
  {
    id: "corporate-branding",
    slug: "corporate-branding",
    category: "design",
    status: "live",
    icon: "briefcase",
    shortTitle: {
      bn: "কর্পোরেট ব্র্যান্ডিং ও প্রিন্ট কিট",
      en: "Corporate Branding & Print Kit",
    },
    title: {
      bn: "কর্পোরেট ব্র্যান্ডিং ও প্রিন্ট স্টুডিও (বিজনেস কার্ড, ক্যাশ মেমো, লোগো, লেটারহেড)",
      en: "Corporate Branding & Print Studio (Business Card, Cash Memo, Logo, Letterhead)",
    },
    seoTitle: {
      bn: "বিজনেস কার্ড, আইডি কার্ড, ক্যাশ মেমো ও লোগো মেকার (ফ্রি) — প্রিন্ট-রেডি",
      en: "Free Business Card, ID Card, Cash Memo, Letterhead & Logo Maker",
    },
    metaDescription: {
      bn: "ব্যবসা ও প্রতিষ্ঠানের জন্য বিজনেস কার্ড, অফিস আইডি কার্ড, ক্যাশ মেমো, ইনভয়েস, লেটারহেড, সার্টিফিকেট, লোগো, মেনু ও ব্র্যান্ড কিট তৈরি করুন ফ্রি।",
      en: "Design print-ready business cards, staff ID cards, cash memos, invoices, letterheads, certificates, logos & saved brand kits free.",
    },
    tagline: {
      bn: "১৬টি কর্পোরেট প্রিন্ট টেমপ্লেট + এক-ক্লিক ব্র্যান্ড কিট (লোগো, রঙ, ফন্ট অটো-বসানো)",
      en: "16 corporate print templates + 1-click Brand Kit (auto-apply logo, colors & font)",
    },
    searchKeywords: [
      "business card",
      "visiting card",
      "id card",
      "cash memo",
      "invoice",
      "letterhead",
      "logo maker",
      "certificate",
      "menu card",
      "brand kit",
      "বিজনেস কার্ড",
      "আইডি কার্ড",
      "ক্যাশ মেমো",
      "ইনভয়েস",
      "লেটারহেড",
      "লোগো",
      "সার্টিফিকেট",
      "মেনু কার্ড",
      "ভাউচার",
      "এনভেলপ",
    ],
    steps: [
      {
        bn: "উপরে “ব্র্যান্ড কিট” বাটনে ক্লিক করে আপনার কোম্পানির নাম, লোগো ও রঙ একবার সেভ করুন।",
        en: "Click “Brand Kit” above to save your company name, logo, and colors once.",
      },
      {
        bn: "বিজনেস কার্ড, ক্যাশ মেমো, লেটারহেড, লোগো বা ১৬টি প্রিন্ট টেমপ্লেট থেকে বাছাই করুন।",
        en: "Pick from Business Cards, Cash Memo, Letterhead, Logo, or any of the 16 print templates.",
      },
      {
        bn: "“সেভ ও ক্যানভাসে বসান” ক্লিক করে হাই-রেজোলিউশন PNG/JPG প্রিন্টের জন্য ডাউনলোড করুন।",
        en: "Click Apply Brand Kit and export crisp high-resolution PNG/JPG ready for print.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "বিজনেস কার্ড ও A4 প্রিন্টের মাপ কি প্রেসের উপযোগী?",
          en: "Are the Business Card and A4 templates sized for printing?",
        },
        a: {
          bn: "হ্যাঁ, বিজনেস কার্ড 1050×600 px (3.5×2 ইঞ্চি @ 300 DPI) এবং লেটারহেড/ইনভয়েস A4 অনুপাতে সেট করা আছে; HD PNG (2x) হিসেবে ডাউনলোড করতে পারবেন।",
          en: "Yes, Business Cards use 1050×600 px (3.5×2 in @ 300 DPI) and Letterheads/Invoices use A4 proportions.",
        },
      },
    ],
    relatedIds: ["qr-code-generator", "signature-cleaner", "background-remover"],
    safetyNotice: {
      bn: "সতর্কতা: আইডি কার্ড টেমপ্লেট কেবল আপনার প্রতিষ্ঠানের নিজস্ব কর্মী বা নমুনার জন্য। সরকারি আইডি, NID বা অনুমোদনহীন সিল তৈরি সম্পূর্ণ নিষিদ্ধ।",
      en: "Notice: ID card templates are strictly for your own organization's staff or samples. Forging government IDs or official seals is prohibited.",
    },
  },
  {
    id: "id-card-maker",
    slug: "id-card-maker",
    category: "design",
    status: "live",
    icon: "id-card",
    shortTitle: {
      bn: "আইডি কার্ড মেকার (ফ্রি)",
      en: "ID Card Maker (Free)",
    },
    title: {
      bn: "ফ্রি অনলাইন আইডি কার্ড মেকার (অফিস, স্কুল, কলেজ, প্রেস ও এনজিও)",
      en: "Free Online ID Card Maker (Office, Student, Press & NGO)",
    },
    seoTitle: {
      bn: "ফ্রি আইডি কার্ড মেকার ও ডিজাইন টেমপ্লেট (বাংলা ও ইংরেজি) — চিত্রল্যাব",
      en: "Free Online ID Card Maker & Design Templates — Office, Student & Staff",
    },
    metaDescription: {
      bn: "লগইন ও ওয়াটারমার্ক ছাড়াই অফিস, স্কুল-কলেজ, মাদ্রাসা, প্রেস/সাংবাদিক ও ইভেন্টের জন্য প্রিন্ট-রেডি আইডি কার্ড তৈরি করুন। বাংলা ও ইংরেজি ফন্টসহ সম্পূর্ণ ফ্রি।",
      en: "Design print-ready office, employee, student, school, press & event ID cards online free. No watermark, no Photoshop or Canva Pro needed.",
    },
    tagline: {
      bn: "অফিস, শিক্ষার্থী, প্রেস ও ইভেন্টের জন্য প্রিন্ট-রেডি CR80 আইডি কার্ড ডিজাইন স্টুডিও",
      en: "Print-ready CR80 ID card studio for offices, schools, NGOs, press & events",
    },
    searchKeywords: [
      "id card",
      "id card design",
      "office id card design",
      "student id card maker online",
      "employee id card maker online",
      "id card template",
      "press id card",
      "আইডি কার্ড ডিজাইন",
      "আইডি কার্ড বানানো",
      "স্কুল আইডি কার্ড",
      "অফিস আইডি কার্ড",
    ],
    steps: [
      {
        bn: "শিক্ষার্থী, প্রেস বা অফিস আইডি কার্ড টেমপ্লেট থেকে আপনার পছন্দের ডিজাইনটি বেছে নিন।",
        en: "Select a Student, Office, Press, or Event ID card template from the strip above.",
      },
      {
        bn: "“দ্রুত কার্ড” বা ক্যানভাসে ক্লিক করে ছবি, নাম, পদবী, আইডি নম্বর ও রক্তের গ্রুপ পরিবর্তন করুন।",
        en: "Click Quick Fill or any canvas layer to upload your photo and edit name, ID, and role.",
      },
      {
        bn: "কোনো ওয়াটারমার্ক ছাড়াই হাই-রেজোলিউশন PNG (2x/3x) ডাউনলোড করে প্রিন্ট করুন।",
        en: "Export crisp 2x/3x PNG with zero watermark, ready for PVC or paper card printing.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "স্কুল বা অফিসের আইডি কার্ডের মাপ কি স্ট্যান্ডার্ড প্রিন্ট সাইজে তৈরি?",
          en: "Are the ID card templates sized for standard CR80 PVC card printing?",
        },
        a: {
          bn: "হ্যাঁ, আমাদের ভার্টিক্যাল ও ইভেন্ট আইডি কার্ডগুলো স্ট্যান্ডার্ড CR80 প্রিন্ট অনুপাতে (638×1012 px) তৈরি, যা 2x/3x এক্সপোর্টে ৩০০ DPI প্রিন্টের জন্য একদম নিখুঁত।",
          en: "Yes, our vertical ID cards follow standard CR80 proportions (638×1012 px) and export cleanly at 2x/3x resolution for crisp 300 DPI printing.",
        },
      },
      {
        q: {
          bn: "সরকারি NID বা জাতীয় পরিচয়পত্র কি এখানে তৈরি করা যায়?",
          en: "Can I make or edit a government National ID (NID) card here?",
        },
        a: {
          bn: "না। সরকারি NID বা দাপ্তরিক সনদ জাল করা সম্পূর্ণ নিষিদ্ধ। তবে NID বা পাসপোর্ট আবেদনের জন্য সঠিক 300×300 ছবি ও 300×80 স্বাক্ষর আমাদের পাসপোর্ট ফটো ও সিগনেচার টুলে তৈরি করতে পারবেন।",
          en: "No. Creating or altering government NID cards is strictly prohibited. You can legally prepare 300×300 photos and 300×80 signatures using our Passport Photo & Signature Cleaner tools.",
        },
      },
    ],
    relatedIds: ["passport-photo-size", "signature-cleaner", "visiting-card-maker"],
    safetyNotice: {
      bn: "সতর্কতা: আইডি কার্ড টেমপ্লেট কেবল নিজস্ব প্রতিষ্ঠান, স্কুল, কলেজ, ইভেন্ট বা নমুনার জন্য। কোনো সরকারি বা অনুমোদনহীন পরিচয়পত্র তৈরি করা নিষিদ্ধ।",
      en: "Notice: ID card templates are strictly for legitimate organizational, school, event, or sample use.",
    },
  },
  {
    id: "visiting-card-maker",
    slug: "visiting-card-maker",
    category: "design",
    status: "live",
    icon: "briefcase",
    shortTitle: {
      bn: "ভিজিটিং কার্ড মেকার (ফ্রি)",
      en: "Visiting Card Maker (Free)",
    },
    title: {
      bn: "ফ্রি অনলাইন ভিজিটিং ও বিজনেস কার্ড মেকার (বাংলা + ইংরেজি)",
      en: "Free Online Visiting & Business Card Maker",
    },
    seoTitle: {
      bn: "ফ্রি ভিজিটিং কার্ড ডিজাইন ও মেকার অনলাইন — ডাক্তার, অ্যাডভোকেট, ব্যবসা",
      en: "Free Visiting Card & Business Card Maker Online — Print-Ready",
    },
    metaDescription: {
      bn: "ফটোশপ বা Canva Pro ছাড়াই ডাক্তার, অ্যাডভোকেট, দোকান, কর্পোরেট ও ব্যবসার জন্য আধুনিক ভিজিটিং কার্ড ডিজাইন করুন ফ্রি। ৩০০ DPI প্রিন্ট-রেডি ডাউনলোড।",
      en: "Create professional visiting and business cards free in your browser for doctors, advocates, shops, and companies. 1050×600 px print-ready export.",
    },
    tagline: {
      bn: "ডাক্তার, অ্যাডভোকেট, ব্যবসা ও কর্পোরেট প্রতিষ্ঠানের জন্য প্রিন্ট-রেডি ভিজিটিং কার্ড",
      en: "Print-ready 3.5×2 inch visiting & business cards for doctors, lawyers, shops & brands",
    },
    searchKeywords: [
      "visiting card",
      "visiting card design",
      "business card",
      "business card maker",
      "doctor visiting card design",
      "visiting card banano",
      "ভিজিটিং কার্ড ডিজাইন",
      "বিজনেস কার্ড মেকার",
    ],
    steps: [
      {
        bn: "কর্পোরেট, মিনিমাল বা ডাক্তার ভিজিটিং কার্ড টেমপ্লেট নির্বাচন করুন।",
        en: "Pick from Corporate, Minimalist, or Doctor/Specialist visiting card templates.",
      },
      {
        bn: "ব্র্যান্ড কিট বা ক্যানভাস থেকে আপনার নাম, পদবী, ঠিকানা, ফোন ও লোগো বসান।",
        en: "Add your logo via Brand Kit or edit your name, title, address, and phone directly.",
      },
      {
        bn: "হাই-রেজোলিউশন PNG (2x/3x) ডাউনলোড করে সরাসরি প্রেসে প্রিন্ট দিন।",
        en: "Download high-resolution 2x/3x PNG ready for local offset or digital printing.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "ভিজিটিং কার্ড কি বাংলা ও ইংরেজি দুই ভাষাতেই বানানো যাবে?",
          en: "Can I design visiting cards in both Bangla and English?",
        },
        a: {
          bn: "হ্যাঁ, কালপুরুষ, হিন্দ শিলিগুড়ি, অনেক বাংলাসহ ১১টির বেশি জনপ্রিয় বাংলা ফন্ট ও ইংরেজি ফন্ট একসাথে ব্যবহার করতে পারবেন।",
          en: "Yes, you can mix 11+ popular Bangla fonts (Kalpurush, Hind Siliguri, Anek Bangla) and clean English fonts on the same card.",
        },
      },
    ],
    relatedIds: ["digital-business-card", "qr-code-generator", "corporate-branding"],
  },
  {
    id: "digital-business-card",
    slug: "digital-business-card",
    category: "design",
    status: "live",
    icon: "qr-code",
    shortTitle: {
      bn: "ডিজিটাল বিজনেস কার্ড (QR)",
      en: "Digital Business Card (QR)",
    },
    title: {
      bn: "ডিজিটাল বিজনেস ও ভিজিটিং কার্ড মেকার (হোয়াটসঅ্যাপ ও QR কোডসহ)",
      en: "Free Digital Business Card & vCard QR Maker",
    },
    seoTitle: {
      bn: "ফ্রি ডিজিটাল বিজনেস কার্ড মেকার — হোয়াটসঅ্যাপ ও QR কোড ভিজিটিং কার্ড",
      en: "Free Digital Business Card Maker for WhatsApp & vCard QR",
    },
    metaDescription: {
      bn: "হোয়াটসঅ্যাপ ও ফেসবুকে শেয়ার করার জন্য মোবাইল-রেডি ডিজিটাল বিজনেস কার্ড তৈরি করুন QR কোডসহ। প্রিন্ট ও অনলাইন শেয়ার দুটোর জন্যই ফ্রি।",
      en: "Design a mobile-ready digital business card with QR code for WhatsApp and social sharing. 100% free, zero watermark.",
    },
    tagline: {
      bn: "হোয়াটসঅ্যাপে ১ ক্লিকে শেয়ারযোগ্য মোবাইল (9:16) ডিজিটাল ভিজিটিং কার্ড ও QR কোড",
      en: "Mobile-ready 9:16 digital vCard for instant WhatsApp sharing and QR scanning",
    },
    searchKeywords: [
      "digital business card",
      "digital visiting card",
      "virtual business card free",
      "qr business cards",
      "digital business card for whatsapp",
      "ডিজিটাল ভিজিটিং কার্ড",
      "ডিজিটাল বিজনেস কার্ড",
    ],
    steps: [
      {
        bn: "ডিজিটাল vCard টেমপ্লেট বেছে নিন এবং আপনার পোর্ট্রেট ছবি আপলোড করুন (চাইলে ব্যাকগ্রাউন্ড রিমুভ করুন)।",
        en: "Choose the Digital vCard template and upload your portrait (use 1-click Remove Background if needed).",
      },
      {
        bn: "আপনার ফোন, হোয়াটসঅ্যাপ, ইমেইল ও ওয়েবসাইট লিখুন এবং QR কোড জেনারেটর থেকে তৈরি QR বসান।",
        en: "Update your phone, WhatsApp, email, website, and drop in your scannable QR code.",
      },
      {
        bn: "ডাউনলোড করে হোয়াটসঅ্যাপ বা মেসেঞ্জারে ক্লায়েন্টদের সাথে শেয়ার করুন।",
        en: "Export crisp PNG and share directly on WhatsApp, Messenger, or LinkedIn.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "ডিজিটাল কার্ডে নিজের স্ক্যানযোগ্য QR কোড কীভাবে বসাব?",
          en: "How do I add my own scannable QR code to the digital card?",
        },
        a: {
          bn: "আমাদের QR কোড জেনারেটর টুল থেকে আপনার হোয়াটসঅ্যাপ বা ওয়েবসাইটের QR কোড PNG ডাউনলোড করে কার্ডের QR স্লটে আপলোড করলেই হবে।",
          en: "Generate your WhatsApp, phone, or website QR in our free QR Code Generator tool, download it, and upload it into the card's QR slot.",
        },
      },
    ],
    relatedIds: ["qr-code-generator", "visiting-card-maker", "id-card-maker"],
  },
  {
    id: "wedding-card-maker",
    slug: "wedding-card-maker",
    category: "design",
    status: "live",
    icon: "layout-template",
    shortTitle: {
      bn: "বিয়ের দাওয়াত কার্ড মেকার",
      en: "Wedding Card Maker",
    },
    title: {
      bn: "ফ্রি বিয়ের ও ওয়ালিমা দাওয়াত কার্ড মেকার (বাংলা + হোয়াটসঅ্যাপ ও প্রিন্ট)",
      en: "Free Online Wedding & Biyer Invitation Card Maker",
    },
    seoTitle: {
      bn: "ফ্রি বিয়ের কার্ড ডিজাইন ও ওয়ালিমা দাওয়াত কার্ড মেকার — চিত্রল্যাব",
      en: "Free Wedding & Biyer Invitation Card Maker Online (Nikah, Walima, Reception)",
    },
    metaDescription: {
      bn: "মুসলিম নিকাহ ও ওয়ালিমা, হিন্দু বিবাহ ও প্রীতিভোজ এবং আকিকার জন্য সুন্দর বাংলা দাওয়াত কার্ড বানান ফ্রি। হোয়াটসঅ্যাপে শেয়ার ও প্রিন্ট-রেডি ডাউনলোড।",
      en: "Create Muslim Nikah, Walima, Hindu Biye, and Reception invitation cards free in Bangla & English. WhatsApp 9:16 & print-ready export.",
    },
    tagline: {
      bn: "নিকাহ, ওয়ালিমা, প্রীতিভোজ ও আকিকার জন্য বাংলা ক্যালিগ্রাফিসহ দাওয়াত কার্ড",
      en: "Nikah, Walima, Biyer & Reception invitation cards with Bangla calligraphy",
    },
    searchKeywords: [
      "wedding invitation card design",
      "wedding card maker",
      "biyar card design",
      "muslim wedding card design",
      "walima card design",
      "nikkah card design",
      "বিয়ের কার্ড ডিজাইন",
      "দাওয়াত কার্ড বানানো",
    ],
    steps: [
      {
        bn: "মুসলিম ওয়ালিমা (এমেরাল্ড ও গোল্ড) বা আইভরি প্রীতিভোজ টেমপ্লেট বেছে নিন।",
        en: "Choose from Muslim Walima (Emerald & Gold) or Ivory Reception templates.",
      },
      {
        bn: "“দ্রুত কার্ড” বা ক্যানভাস থেকে বর-কনের নাম, তারিখ, সময় ও ভেন্যু পরিবর্তন করুন।",
        en: "Edit couple names, date, time, and venue directly on the canvas or via Quick Fill.",
      },
      {
        bn: "হাই-রেজোলিউশন PNG (2x) ডাউনলোড করে হোয়াটসঅ্যাপে পাঠান অথবা প্রিন্ট করুন।",
        en: "Export crisp 2x PNG for instant WhatsApp invitations or local printing.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "হোয়াটসঅ্যাপে পাঠানোর জন্য কি আলাদা মোবাইল সাইজের বিয়ের কার্ড আছে?",
          en: "Is there a vertical WhatsApp-ready wedding invitation format?",
        },
        a: {
          bn: "হ্যাঁ, আমাদের মুসলিম ওয়ালিমা কার্ডটি 1080×1920 px (9:16) মোবাইল স্ক্রিন অনুপাতে তৈরি, যা হোয়াটসঅ্যাপ ও মেসেঞ্জারে ফুল-স্ক্রিন দেখা যায়।",
          en: "Yes, our Muslim Walima template uses a 1080×1920 px (9:16) vertical layout tailored for WhatsApp and Messenger.",
        },
      },
    ],
    relatedIds: ["birthday-card-maker", "qr-code-generator", "bangla-photocard-maker"],
  },
  {
    id: "birthday-card-maker",
    slug: "birthday-card-maker",
    category: "design",
    status: "live",
    icon: "smile-plus",
    shortTitle: {
      bn: "জন্মদিন ও শুভেচ্ছা কার্ড",
      en: "Birthday & Greeting Card",
    },
    title: {
      bn: "ফ্রি জন্মদিন, অ্যানিভার্সারি ও শোক/দোয়া কার্ড মেকার (ছবি ও নামসহ)",
      en: "Free Birthday, Anniversary & Condolence Card Maker",
    },
    seoTitle: {
      bn: "ছবি ও নামসহ ফ্রি জন্মদিনের শুভেচ্ছা কার্ড মেকার — চিত্রল্যাব",
      en: "Free Birthday Wish Card Maker with Photo & Name Online",
    },
    metaDescription: {
      bn: "ছবি ও নাম বসিয়ে ১ মিনিটে জন্মদিনের শুভেচ্ছা কার্ড, বিবাহবার্ষিকী, ঈদ শুভেচ্ছা ও শোক সংবাদ/দোয়া কার্ড তৈরি করুন সম্পূর্ণ ফ্রি।",
      en: "Create personalized birthday wish cards with photo and name, anniversary greetings, and condolence/doa cards free — no watermark.",
    },
    tagline: {
      bn: "ছবি ও নামসহ জন্মদিন, বিবাহবার্ষিকী, অভিনন্দন ও শোক সংবাদ কার্ড",
      en: "Photo & name birthday cards, anniversaries, congratulations, and condolence cards",
    },
    searchKeywords: [
      "birthday card design",
      "birthday card maker",
      "birthday card maker online free",
      "birthday card maker with photo",
      "condolence card",
      "জন্মদিনের শুভেচ্ছা কার্ড",
      "শোক সংবাদ কার্ড",
    ],
    steps: [
      {
        bn: "জন্মদিন, ঈদ শুভেচ্ছা বা শোক সংবাদ/দোয়া কার্ড টেমপ্লেট বেছে নিন।",
        en: "Select a Birthday, Festive Greeting, or Condolence/Doa card template.",
      },
      {
        bn: "ছবি আপলোড করুন এবং নাম ও শুভেচ্ছা বার্তা নিজের মতো লিখুন।",
        en: "Upload the portrait photo and customize the name and message.",
      },
      {
        bn: "ওয়াটারমার্ক ছাড়া 2x HD PNG ডাউনলোড করে ফেসবুক বা হোয়াটসঅ্যাপে শেয়ার করুন।",
        en: "Download watermark-free 2x HD PNG and share directly on Facebook or WhatsApp.",
      },
    ],
    faqs: [
      {
        q: {
          bn: "জন্মদিনের কার্ডে কি ব্যাকগ্রাউন্ড রিমুভ করে ছবি বসানো যাবে?",
          en: "Can I remove the photo background before placing it on the birthday card?",
        },
        a: {
          bn: "হ্যাঁ, এডিটরে ছবি সিলেক্ট করে “ব্যাকগ্রাউন্ড সরান (ফ্রি)” বাটনে ক্লিক করলেই স্বচ্ছ কাটআউট তৈরি হয়ে যাবে।",
          en: "Yes, select any photo on the canvas and click “Remove Background (Free)” to create a clean cutout right inside the editor.",
        },
      },
    ],
    relatedIds: ["wedding-card-maker", "bangla-photocard-maker", "background-remover"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolDefinition => Boolean(t));
}
