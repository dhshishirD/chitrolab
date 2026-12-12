import type { Locale } from "./types";

export interface Dictionary {
  nav: {
    tools: string;
    photocard: string;
    meme: string;
    compressor: string;
    passport: string;
    bijoy: string;
    qr: string;
    support: string;
    switchLang: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    searchPlaceholder: string;
    searchNoResults: string;
    searchTryExamples: string;
    promiseLine: string;
  };
  sections: {
    allTools: string;
    allToolsSubtitle: string;
    popularNow: string;
    recentWorks: string;
    recentWorksEmpty: string;
    privacyTitle: string;
    privacyDesc: string;
    openTool: string;
    comingNext: string;
    day2Badge: string;
    day3Badge: string;
    freeBadge: string;
    categoryAll: string;
    categoryDesign: string;
    categoryImage: string;
    categoryBangla: string;
    categoryUtility: string;
  };
  toolPage: {
    home: string;
    howToUse: string;
    faqTitle: string;
    relatedTools: string;
    privacyBanner: string;
    reportIssue: string;
    noLoginNoWatermark: string;
    comingSoonTitle: string;
    comingSoonDesc: string;
    backToHome: string;
  };
  support: {
    title: string;
    subtitle: string;
    bkashLabel: string;
    nagadLabel: string;
    copy: string;
    copied: string;
    note: string;
    close: string;
  };
  footer: {
    tagline: string;
    toolsHeading: string;
    legalHeading: string;
    terms: string;
    privacy: string;
    licenses: string;
    report: string;
    copyright: string;
    madeForBd: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  bn: {
    nav: {
      tools: "সব টুলস",
      photocard: "ফটোকার্ড",
      meme: "মিম মেকার",
      compressor: "KB কম্প্রেসর",
      passport: "পাসপোর্ট ছবি",
      bijoy: "ইউনিকোড↔বিজয়",
      qr: "QR কোড",
      support: "সাপোর্ট করুন",
      switchLang: "English",
    },
    hero: {
      headline: "বাংলা ডিজাইন ও দরকারি টুলস — সবার জন্য, সম্পূর্ণ ফ্রি",
      subheadline:
        "ফটোকার্ড, ভাইরাল মিম, পাসপোর্ট সাইজ ছবি, KB কম্প্রেসর, CV, ইউনিকোড-বিজয় ও QR কোড। লগইন ছাড়াই ব্রাউজারে সরাসরি কাজ করুন।",
      searchPlaceholder:
        "খুঁজুন: ফটোকার্ড, photocard, মিম, meme, 100kb, passport, bijoy, cv, qr...",
      searchNoResults: "এই নামে কোনো টুল পাওয়া যায়নি। নিচের টুলগুলো দেখতে পারেন:",
      searchTryExamples: "জনপ্রিয় সার্চ:",
      promiseLine: "লগইন নেই · ওয়াটারমার্ক নেই · প্রো লক নেই · ছবি সার্ভারে যায় না",
    },
    sections: {
      allTools: "জনপ্রিয় টুলসমূহ",
      allToolsSubtitle: "কোনো অ্যাকাউন্ট বা সাবস্ক্রিপশন ছাড়াই সরাসরি ব্যবহার করুন",
      popularNow: "সবচেয়ে বেশি ব্যবহৃত",
      recentWorks: "আপনার সাম্প্রতিক কাজ",
      recentWorksEmpty:
        "আপনি কোনো টুল ব্যবহার করলে আপনার কাজগুলো নিরাপদে শুধু আপনার ব্রাউজারে সংরক্ষিত থাকবে।",
      privacyTitle: "১০০% ব্রাউজার-ভিত্তিক ও নিরাপদ",
      privacyDesc:
        "আপনার ছবি, স্বাক্ষর বা CV কোনো সার্ভারে আপলোড করা হয় না। সব কাজ আপনার মোবাইল বা কম্পিউটারেই সম্পন্ন হয়।",
      openTool: "টুল চালু করুন",
      comingNext: "পরবর্তী ধাপে আসছে",
      day2Badge: "ধাপ ২",
      day3Badge: "ধাপ ৩",
      freeBadge: "ফ্রি",
      categoryAll: "সব টুল",
      categoryDesign: "ডিজাইন ও মিম",
      categoryImage: "ছবি ও প্রিন্ট",
      categoryBangla: "বাংলা ভাষা",
      categoryUtility: "চাকরি ও ইউটিলিটি",
    },
    toolPage: {
      home: "হোম",
      howToUse: "কীভাবে ব্যবহার করবেন",
      faqTitle: "সাধারণ প্রশ্নোত্তর (FAQ)",
      relatedTools: "আরও প্রয়োজনীয় টুলস",
      privacyBanner:
        "আপনার ফাইল শুধু আপনার ব্রাউজারেই প্রসেস হয় — সার্ভারে কোনো ছবি বা ডেটা সংরক্ষণ করা হয় না।",
      reportIssue: "অপব্যবহার / সমস্যা রিপোর্ট করুন",
      noLoginNoWatermark: "লগইন নেই · ওয়াটারমার্ক নেই",
      comingSoonTitle: "এই টুলটি আমাদের পরবর্তী ধাপে যুক্ত হচ্ছে",
      comingSoonDesc:
        "ধাপ ১-এ ইউনিকোড↔বিজয়, QR কোড, ছবি কম্প্রেসর এবং পাসপোর্ট সাইজ ছবি লাইভ করা হয়েছে। ধাপ ২ ও ৩-এ ফটোকার্ড, মিম জেনারেটর, ব্যাকগ্রাউন্ড রিমুভার ও CV মেকার যুক্ত হচ্ছে।",
      backToHome: "হোমপেজে ফিরে যান",
    },
    support: {
      title: "চিত্রল্যাবকে ফ্রি রাখতে সাহায্য করুন",
      subtitle:
        "আমাদের সব ফিচার সবার জন্য চিরকাল ফ্রি। কোনো পেওয়াল বা প্রো লক নেই। প্ল্যাটফর্মের সার্ভার ও ডেভেলপমেন্ট খরচে স্বেচ্ছায় অবদান রাখতে পারেন।",
      bkashLabel: "বিকাশ (bKash)",
      nagadLabel: "নগদ (Nagad)",
      copy: "কপি",
      copied: "কপি হয়েছে",
      note: "অনুদান সম্পূর্ণ ঐচ্ছিক — অনুদান না দিলেও সব ফিচার সম্পূর্ণ ফ্রি থাকবে।",
      close: "বন্ধ করুন",
    },
    footer: {
      tagline: "বাংলাদেশের সবার জন্য উন্মুক্ত, দ্রুত ও ওয়াটারমার্ক-মুক্ত ডিজাইন এবং ইউটিলিটি হাব।",
      toolsHeading: "টুলস",
      legalHeading: "নীতিমালা ও স্বচ্ছতা",
      terms: "ব্যবহারের শর্তাবলি",
      privacy: "প্রাইভেসি নীতিমালা",
      licenses: "ফন্ট ও লাইসেন্স রেকর্ড",
      report: "অপব্যবহার রিপোর্ট",
      copyright: "সর্বস্বত্ব সংরক্ষিত।",
      madeForBd: "বাংলাদেশের জন্য নির্মিত · মোবাইল-ফার্স্ট ও ১০০% ফ্রি",
    },
  },
  en: {
    nav: {
      tools: "All Tools",
      photocard: "Photocard",
      meme: "Meme Maker",
      compressor: "KB Compressor",
      passport: "Passport Photo",
      bijoy: "Unicode↔Bijoy",
      qr: "QR Code",
      support: "Support Us",
      switchLang: "বাংলা",
    },
    hero: {
      headline: "Bangla design & everyday tools — completely free for everyone",
      subheadline:
        "Photocards, viral Bangla memes, passport photos, KB image compressor, CV maker, Unicode-Bijoy & QR codes. Start instantly with no login.",
      searchPlaceholder:
        "Search: photocard, meme, 100kb, passport, bijoy, cv, qr, ফটোকার্ড, মিম...",
      searchNoResults: "No matching tool found. Explore available tools below:",
      searchTryExamples: "Popular searches:",
      promiseLine: "No login · No watermark · No pro lock · Files stay in your browser",
    },
    sections: {
      allTools: "Popular Tools",
      allToolsSubtitle: "Use every tool directly on the page — zero paywalls or sign-ups",
      popularNow: "Most Used",
      recentWorks: "Your Recent Activity",
      recentWorksEmpty:
        "Tools you use are saved locally in your browser so you can quickly pick up where you left off.",
      privacyTitle: "100% Browser-Side & Private",
      privacyDesc:
        "Your photos, signatures, and CVs are never uploaded to any server. Everything runs privately on your own device.",
      openTool: "Open Tool",
      comingNext: "Coming Next",
      day2Badge: "Step 2",
      day3Badge: "Step 3",
      freeBadge: "Free",
      categoryAll: "All Tools",
      categoryDesign: "Design & Memes",
      categoryImage: "Image & Print",
      categoryBangla: "Bangla Language",
      categoryUtility: "Career & Utility",
    },
    toolPage: {
      home: "Home",
      howToUse: "How to Use",
      faqTitle: "Frequently Asked Questions",
      relatedTools: "Related Free Tools",
      privacyBanner:
        "Your files are processed locally inside your browser — never stored on our servers.",
      reportIssue: "Report Abuse or Issue",
      noLoginNoWatermark: "No Login · No Watermark",
      comingSoonTitle: "Scheduled in the Next Build Step",
      comingSoonDesc:
        "Step 1 launches Unicode↔Bijoy, QR Code Generator, KB Image Compressor, and Passport Photo Maker. Photocard, Viral Meme Generator, Background Remover & CV Maker arrive in Steps 2–3.",
      backToHome: "Back to Home",
    },
    support: {
      title: "Help Keep ChitroLab Free",
      subtitle:
        "Every feature is free forever with no paywalls or watermarks. Voluntary contributions help cover domain and maintenance costs.",
      bkashLabel: "bKash",
      nagadLabel: "Nagad",
      copy: "Copy",
      copied: "Copied",
      note: "Contributions are 100% optional — every feature remains unlocked for everyone.",
      close: "Close",
    },
    footer: {
      tagline: "Bangladesh's open, lightweight, watermark-free design and utility platform.",
      toolsHeading: "Tools",
      legalHeading: "Policies & Trust",
      terms: "Terms of Use",
      privacy: "Privacy Policy",
      licenses: "Fonts & Licenses",
      report: "Report Abuse",
      copyright: "All rights reserved.",
      madeForBd: "Built for Bangladesh · Mobile-first & 100% Free",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
