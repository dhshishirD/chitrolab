import type { LocalizedText } from "@/i18n/types";
import type { TemplateDocument } from "@/lib/editor/types";
import { PHOTOCARD_TEMPLATES } from "./photocards";
import { MEME_TEMPLATES } from "./memes";
import { CORPORATE_TEMPLATES } from "./corporate";

const ELECTION_TEMPLATES: TemplateDocument[] = [
  {
    id: "tpl-election-poster-clean",
    version: 1,
    category: "photocard",
    subcategory: "election",
    tags: ["election", "poster", "handbill", "নির্বাচনী পোস্টার"],
    name: { bn: "নির্বাচনী শুভেচ্ছা ও পরিচিতি পোস্টার", en: "Election Campaign Intro Poster" },
    canvas: { width: 1080, height: 1350, background: "#ffffff" },
    safety: { requiresDisclaimer: true, allowSatireBadge: false, defaultSatireBadge: false },
    layers: [
      {
        id: "top-bar",
        type: "rect",
        x: 0,
        y: 0,
        width: 1080,
        height: 180,
        fill: "#065f46",
      },
      {
        id: "slogan",
        type: "text",
        x: 48,
        y: 52,
        width: 984,
        text: "এলাকার উন্নয়ন ও জনসেবার অঙ্গীকার",
        fontFamily: "Baloo Da 2",
        fontSize: 52,
        fontWeight: 800,
        fill: "#fef08a",
        align: "center",
      },
      {
        id: "candidate-photo",
        type: "image-slot",
        x: 190,
        y: 220,
        width: 700,
        height: 620,
        fit: "cover",
        cornerRadius: 20,
        stroke: "#065f46",
        strokeWidth: 4,
        src: "/samples/portrait-sample.webp",
        placeholderLabel: { bn: "প্রার্থীর ছবি দিন", en: "Candidate Photo" },
      },
      {
        id: "candidate-name",
        type: "text",
        x: 64,
        y: 880,
        width: 952,
        text: "প্রার্থীর পূর্ণ নাম",
        fontFamily: "Baloo Da 2",
        fontSize: 66,
        fontWeight: 800,
        fill: "#18181b",
        align: "center",
      },
      {
        id: "constituency",
        type: "text",
        x: 64,
        y: 990,
        width: 952,
        text: "পদবি / ওয়ার্ড বা আসন নং · আপনার এলাকার নাম",
        fontFamily: "Hind Siliguri",
        fontSize: 38,
        fontWeight: 600,
        fill: "#0f766e",
        align: "center",
      },
      {
        id: "footer-appeal",
        type: "rect",
        x: 64,
        y: 1120,
        width: 952,
        height: 150,
        fill: "#ecfdf5",
        stroke: "#0f766e",
        strokeWidth: 3,
        cornerRadius: 16,
      },
      {
        id: "appeal-text",
        type: "text",
        x: 90,
        y: 1158,
        width: 900,
        text: "আপনাদের দোয়া, সমর্থন ও মূল্যবান ভোট কামনা করছি",
        fontFamily: "Hind Siliguri",
        fontSize: 40,
        fontWeight: 700,
        fill: "#065f46",
        align: "center",
      },
    ],
  },
  {
    id: "tpl-election-handbill-bw",
    version: 1,
    category: "photocard",
    subcategory: "election",
    tags: ["handbill", "leaflet", "election"],
    name: { bn: "নির্বাচনী হ্যান্ডবিল / লিফলেট", en: "Election Handbill / Leaflet" },
    canvas: { width: 1080, height: 1350, background: "#faf9f6" },
    safety: { requiresDisclaimer: true, allowSatireBadge: false, defaultSatireBadge: false },
    layers: [
      {
        id: "frame",
        type: "rect",
        x: 36,
        y: 36,
        width: 1008,
        height: 1278,
        fill: "#ffffff",
        stroke: "#18181b",
        strokeWidth: 4,
        cornerRadius: 16,
      },
      {
        id: "heading",
        type: "text",
        x: 72,
        y: 80,
        width: 936,
        text: "আসন্ন নির্বাচনে যোগ্য ও সৎ প্রার্থীকে বেছে নিন",
        fontFamily: "Baloo Da 2",
        fontSize: 50,
        fontWeight: 800,
        fill: "#18181b",
        align: "center",
      },
      {
        id: "photo",
        type: "image-slot",
        x: 290,
        y: 230,
        width: 500,
        height: 460,
        fit: "cover",
        cornerRadius: 16,
        src: "/samples/portrait-sample.webp",
        placeholderLabel: { bn: "প্রার্থীর ছবি", en: "Candidate Photo" },
      },
      {
        id: "pledges",
        type: "text",
        x: 90,
        y: 740,
        width: 900,
        text: "আমাদের অঙ্গীকারসমূহ:\n✓ স্বচ্ছতা ও জবাবদিহিতা নিশ্চিত করা\n✓ রাস্তাঘাট ও শিক্ষা প্রতিষ্ঠানের উন্নয়ন\n✓ তরুণদের কর্মসংস্থান ও ক্রীড়া সহায়তা",
        fontFamily: "Hind Siliguri",
        fontSize: 38,
        fontWeight: 600,
        fill: "#18181b",
        lineHeight: 1.55,
      },
      {
        id: "sender",
        type: "text",
        x: 90,
        y: 1180,
        width: 900,
        text: "প্রচারে: এলাকাবাসী ও সমর্থকবৃন্দ",
        fontFamily: "Hind Siliguri",
        fontSize: 32,
        fontWeight: 700,
        fill: "#0f766e",
        align: "center",
      },
    ],
  },
];

export interface TemplateCategoryPage {
  slug: string;
  toolId: string;
  title: LocalizedText;
  seoTitle: LocalizedText;
  metaDescription: LocalizedText;
  intro: LocalizedText;
  templates: TemplateDocument[];
  safetyNotice?: LocalizedText;
  faqs: Array<{ q: LocalizedText; a: LocalizedText }>;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryPage[] = [
  {
    slug: "news-photocard",
    toolId: "bangla-photocard-maker",
    title: { bn: "নিউজ ফটোকার্ড টেমপ্লেট (ফ্রি)", en: "News Photocard Templates (Free)" },
    seoTitle: {
      bn: "বাংলা নিউজ ফটোকার্ড টেমপ্লেট — ব্রেকিং নিউজ ও উদ্ধৃতি কার্ড ফ্রি",
      en: "Bangla News Photocard Templates — Free Breaking News & Quote Cards",
    },
    metaDescription: {
      bn: "ফেসবুক পেজ ও অনলাইন পোর্টালের জন্য রেডিমেড বাংলা নিউজ ফটোকার্ড টেমপ্লেট। লগইন ও ওয়াটারমার্ক ছাড়াই সরাসরি এডিট ও ডাউনলোড করুন।",
      en: "Ready-made Bangla news photocard templates for Facebook pages and portals. Customize and export without login or watermark.",
    },
    intro: {
      bn: "নিউজ পোর্টাল বা ফেসবুক পেজের জন্য দ্রুত ব্রেকিং নিউজ, এডিটোরিয়াল ও বক্তার উদ্ধৃতি ফটোকার্ড তৈরি করুন।",
      en: "Design crisp breaking news, editorial, and speaker quote photocards for your portal or page.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.subcategory === "news"),
    safetyNotice: {
      bn: "দায়িত্বশীল সাংবাদিকতা: যাচাই ছাড়া সংবাদ বা কোনো মিডিয়ার লোগো নকল করবেন না।",
      en: "Responsible publishing: Never fabricate news or impersonate another media outlet.",
    },
    faqs: [
      {
        q: {
          bn: "নিউজ ফটোকার্ডের স্ট্যান্ডার্ড সাইজ কত?",
          en: "What is the standard size for Facebook news photocards?",
        },
        a: {
          bn: "ফেসবুক ও ইনস্টাগ্রাম ফিডের জন্য 1080×1080 পিক্সেল সবচেয়ে ভালো, যা আমাদের সব নিউজ টেমপ্লেটে ডিফল্ট দেওয়া আছে।",
          en: "1080×1080 px square works best for Facebook and Instagram feeds and is set by default.",
        },
      },
    ],
  },
  {
    slug: "bangla-meme",
    toolId: "bangla-meme-generator",
    title: { bn: "বাংলা ভাইরাল মিম টেমপ্লেট", en: "Viral Bangla Meme Templates" },
    seoTitle: {
      bn: "বাংলা ফানি ও ভাইরাল মিম টেমপ্লেট — মিম বানান ফ্রি অনলাইনে",
      en: "Bangla Funny & Viral Meme Templates — Make Memes Free Online",
    },
    metaDescription: {
      bn: "ক্লাসিক আউটলাইন মিম, ২-প্যানেল, ৪-প্যানেল ও রিঅ্যাকশন হেডার বাংলা মিম টেমপ্লেট। নিজের ছবি দিয়ে ৩০ সেকেন্ডে মিম বানান।",
      en: "Classic outlined memes, 2-panel, 4-panel, and reaction-header Bangla meme templates with instant PNG export.",
    },
    intro: {
      bn: "কপিরাইট-নিরাপদ ১২টি ভাইরাল মিম লেআউট থেকে পছন্দের ফরম্যাট বেছে নিয়ে নিজের ছবি ও বাংলা ক্যাপশন বসান।",
      en: "Pick from 12 copyright-safe viral meme layouts and drop in your own photo and Bangla captions.",
    },
    templates: MEME_TEMPLATES,
    faqs: [
      {
        q: {
          bn: "মিমের লেখায় সাদা-কালো আউটলাইন কীভাবে দেব?",
          en: "How do I add classic black outline to meme captions?",
        },
        a: {
          bn: "টেক্সটে ক্লিক করলে ডানপাশে বা নিচে আউটলাইন রঙ ও পুরুত্ব (Stroke px) অপশন পাবেন।",
          en: "Select any text layer and adjust the Outline color and Stroke px controls in the inspector.",
        },
      },
    ],
  },
  {
    slug: "eid-card",
    toolId: "bangla-photocard-maker",
    title: { bn: "ঈদ মোবারক ও রমজান শুভেচ্ছা কার্ড", en: "Eid Mubarak & Ramadan Greeting Cards" },
    seoTitle: {
      bn: "ঈদ মোবারক ও রমজান শুভেচ্ছা কার্ড ডিজাইন — ফ্রি বাংলা ফটোকার্ড",
      en: "Eid Mubarak & Ramadan Card Maker Bangla — Free Greeting Templates",
    },
    metaDescription: {
      bn: "নিজের ছবি ও নাম বসিয়ে ঈদুল ফিতর, ঈদুল আযহা, রমজান ও জুম্মা মোবারক শুভেচ্ছা কার্ড বানান সম্পূর্ণ ফ্রিতে।",
      en: "Create personalized Eid Mubarak, Ramadan, and Jummah Mubarak greeting cards with your photo and name free.",
    },
    intro: {
      bn: "ঈদ, রমজান ও জুম্মা মোবারকের জন্য প্রিমিয়াম বাংলা ক্যালিগ্রাফি ফন্টে শুভেচ্ছা কার্ড তৈরি করুন।",
      en: "Design Eid, Ramadan, and Jummah Mubarak cards featuring expressive Bengali calligraphy fonts.",
    },
    templates: PHOTOCARD_TEMPLATES.filter(
      (t) => t.subcategory === "islamic" || t.id === "pc-greeting-eid"
    ),
    faqs: [
      {
        q: {
          bn: "ঈদ কার্ডে নিজের ছবি কি গোল ফ্রেমে বসানো যাবে?",
          en: "Can I place my own photo inside a circular frame on the Eid card?",
        },
        a: {
          bn: "হ্যাঁ, ঈদ মোবারক টেমপ্লেটে গোল ফটো-স্লটে ডাবল-ট্যাপ করলেই আপনার ছবি সুন্দরভাবে বসে যাবে।",
          en: "Yes! Double-tap the circular photo slot on the Eid template to upload your portrait.",
        },
      },
    ],
  },
  {
    slug: "election-poster",
    toolId: "bangla-photocard-maker",
    title: { bn: "নির্বাচনী পোস্টার ও হ্যান্ডবিল টেমপ্লেট", en: "Election Poster & Handbill Templates" },
    seoTitle: {
      bn: "নির্বাচনী পোস্টার ও হ্যান্ডবিল ডিজাইন (বাংলা) — ফ্রি অনলাইন মেকার",
      en: "Bangla Election Poster & Handbill Maker Free Online",
    },
    metaDescription: {
      bn: "উপজেলা, ইউনিয়ন, ওয়ার্ড বা কলেজ নির্বাচনের জন্য পরিচ্ছন্ন পরিচিতি পোস্টার ও হ্যান্ডবিল ডিজাইন করুন ফ্রি ও ওয়াটারমার্ক ছাড়া।",
      en: "Create clean election campaign intro posters and handbills in Bangla free without watermarks.",
    },
    intro: {
      bn: "স্থানীয় বা প্রাতিষ্ঠানিক নির্বাচনের জন্য প্রার্থীর ছবি, অঙ্গীকার ও পরিচিতি পোস্টার সহজেই সাজান।",
      en: "Customize candidate intro posters and campaign handbills with Bangla typography.",
    },
    templates: ELECTION_TEMPLATES,
    safetyNotice: {
      bn: "দায়িত্বশীল ব্যবহার: নির্বাচন কমিশনের আচরণবিধি মেনে চলুন এবং কোনো সরকারি সিল বা মিথ্যা তথ্য ব্যবহার করবেন না।",
      en: "Responsible use: Follow local election guidelines and never use official government seals or false claims.",
    },
    faqs: [
      {
        q: {
          bn: "পোস্টার কি প্রিন্টের উপযোগী রেজোলিউশনে ডাউনলোড হবে?",
          en: "Can I export the election poster in high resolution?",
        },
        a: {
          bn: "হ্যাঁ, HD PNG (2x) বা JPG (2x) অপশনে ক্লিক করলে সোশ্যাল মিডিয়া ও লিফলেটের জন্য ঝকঝকে ফাইল পাবেন।",
          en: "Yes, use HD PNG (2x) or JPG (2x) for crisp social sharing and leaflet printing.",
        },
      },
    ],
  },
  {
    slug: "greeting-card",
    toolId: "bangla-photocard-maker",
    title: { bn: "দিবস ও জন্মদিনের শুভেচ্ছা কার্ড", en: "Day & Birthday Greeting Cards" },
    seoTitle: {
      bn: "বিজয় দিবস, পহেলা বৈশাখ ও জন্মদিনের শুভেচ্ছা কার্ড মেকার (বাংলা)",
      en: "Victory Day, Pohela Boishakh & Birthday Card Maker Bangla",
    },
    metaDescription: {
      bn: "১৬ ডিসেম্বর বিজয় দিবস, পহেলা বৈশাখ ও প্রিয়জনের জন্মদিনের শুভেচ্ছা কার্ড তৈরি করুন নিজের ছবি ও বাংলা লেখা দিয়ে।",
      en: "Create 16 December Victory Day, Pohela Boishakh, and Birthday cards in Bangla free.",
    },
    intro: {
      bn: "জাতীয় দিবস ও পারিবারিক উৎসবের শুভেচ্ছা কার্ড মুহূর্তেই সাজিয়ে শেয়ার করুন।",
      en: "Personalize national day tributes and birthday greeting cards in seconds.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.subcategory === "greeting"),
    faqs: [
      {
        q: {
          bn: "জন্মদিনের কার্ডে নাম ও শুভেচ্ছা বার্তা পরিবর্তন করা যাবে?",
          en: "Can I edit the name and birthday message?",
        },
        a: {
          bn: "হ্যাঁ, যেকোনো লেখায় ট্যাপ করেই বাংলা বা ইংরেজিতে বদলে নিতে পারবেন।",
          en: "Yes, tap any text element on the canvas to edit it in Bangla or English.",
        },
      },
    ],
  },
  {
    slug: "shop-offer",
    toolId: "bangla-photocard-maker",
    title: { bn: "অনলাইন শপ ও কোচিং অফার ব্যানার", en: "Shop Offer & Coaching Banners" },
    seoTitle: {
      bn: "অনলাইন শপ ডিসকাউন্ট ও কোচিং ভর্তি ব্যানার মেকার (বাংলা ফ্রি)",
      en: "F-Commerce Shop Offer & Coaching Admission Banner Maker Bangla",
    },
    metaDescription: {
      bn: "ফেসবুক শপের ডিসকাউন্ট অফার, ক্যাশ অন ডেলিভারি ও কোচিং সেন্টারের ভর্তি বিজ্ঞপ্তি ব্যানার বানান ফ্রিতে।",
      en: "Create F-commerce discount banners, cash-on-delivery posts, and coaching admission ads free.",
    },
    intro: {
      bn: "ক্ষুদ্র ব্যবসা, এফ-কমার্স ও কোচিং সেন্টারের জন্য আকর্ষণীয় বাংলা প্রোমোশনাল কার্ড।",
      en: "Ready-to-use promotional templates for Bangladeshi F-commerce shops and coaching centers.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.subcategory === "offer"),
    faqs: [
      {
        q: {
          bn: "ব্যবসায়িক কাজে এই ব্যানার ব্যবহার করলে কি কোনো কপিরাইট সমস্যা হবে?",
          en: "Can I use these offer banners commercially for my business?",
        },
        a: {
          bn: "একদমই না—সব টেমপ্লেট ও ফন্ট বাণিজ্যিক ব্যবহারের জন্য সম্পূর্ণ উন্মুক্ত ও ফ্রি।",
          en: "Yes, all templates and OFL fonts are free for personal and commercial use.",
        },
      },
    ],
  },
  {
    slug: "corporate-print",
    toolId: "corporate-branding",
    title: {
      bn: "কর্পোরেট প্রিন্ট ও ব্র্যান্ডিং কিট (২০টি টেমপ্লেট)",
      en: "Corporate Print & Branding Kit (20 Templates)",
    },
    seoTitle: {
      bn: "বিজনেস কার্ড, আইডি কার্ড, ক্যাশ মেমো, লেটারহেড ও লোগো টেমপ্লেট (ফ্রি)",
      en: "Free Business Card, ID Card, Cash Memo, Letterhead & Logo Templates",
    },
    metaDescription: {
      bn: "বিজনেস কার্ড, অফিস আইডি কার্ড, ক্যাশ মেমো, ইনভয়েস, লেটারহেড, সার্টিফিকেট, লোগো, মেনু কার্ড, এনভেলপ ও ভাউচার — সব একসাথে ফ্রি ও প্রিন্ট-রেডি।",
      en: "Business cards, ID cards, cash memos, invoices, letterheads, certificates, logos, menus, envelopes & vouchers free and print-ready.",
    },
    intro: {
      bn: "যেকোনো কোম্পানি বা ব্যবসার সম্পূর্ণ ব্র্যান্ডিং ও প্রিন্টের জন্য ২০টি টেমপ্লেট—এক ক্লিকেই আপনার লোগো ও রঙ বসান।",
      en: "20 corporate branding & print templates with 1-click Brand Kit application.",
    },
    templates: CORPORATE_TEMPLATES,
    safetyNotice: {
      bn: "সতর্কতা: আইডি কার্ড কেবল প্রতিষ্ঠানের নিজস্ব কর্মী বা নমুনার জন্য; কোনো সরকারি নথি বা সিল তৈরি নিষিদ্ধ।",
      en: "Notice: ID cards are strictly for your own staff or samples; forging official IDs or seals is prohibited.",
    },
    faqs: [
      {
        q: {
          bn: "ব্র্যান্ড কিট কীভাবে কাজ করে?",
          en: "How does the Brand Kit work?",
        },
        a: {
          bn: "এডিটরের উপরে “ব্র্যান্ড কিট” বাটনে গিয়ে একবার কোম্পানির নাম, লোগো ও রঙ সেভ করলে যেকোনো টেমপ্লেটে ১ ক্লিকেই অটো বসে যায়।",
          en: "Save your company name, logo, and colors once in the Brand Kit drawer, then apply them to any template in 1 click.",
        },
      },
    ],
  },
  {
    slug: "student-id-card",
    toolId: "id-card-maker",
    title: { bn: "স্কুল, কলেজ ও শিক্ষার্থী আইডি কার্ড টেমপ্লেট", en: "School & Student ID Card Templates" },
    seoTitle: {
      bn: "স্কুল ও কলেজ শিক্ষার্থী আইডি কার্ড ডিজাইন টেমপ্লেট (ফ্রি ও বাল্ক CSV)",
      en: "Free Student ID Card Design Templates Online — School & College",
    },
    metaDescription: {
      bn: "স্কুল, কলেজ, মাদ্রাসা ও কোচিং সেন্টারের শিক্ষার্থীদের জন্য প্রিন্ট-রেডি CR80 আইডি কার্ড ডিজাইন করুন ফ্রি। CSV থেকে একসাথে A4 শিট ডাউনলোড সুবিধা।",
      en: "Design print-ready school, college & coaching student ID cards free in Bangla & English. Export CR80 PDFs or bulk A4 sheets from CSV.",
    },
    intro: {
      bn: "শিক্ষাপ্রতিষ্ঠান ও কোচিং সেন্টারের জন্য পেশাদার শিক্ষার্থী আইডি কার্ড—ছবি, রোল, বিভাগ ও রক্তের গ্রুপসহ এবং বাল্ক CSV থেকে A4 প্রিন্ট শিট তৈরি করুন।",
      en: "Professional student ID card templates for Bangladeshi schools, colleges, and coaching centers with bulk CSV-to-A4 PDF export.",
    },
    templates: CORPORATE_TEMPLATES.filter((t) => t.id.startsWith("corp-id-") || t.id === "corp-event-pass"),
    safetyNotice: {
      bn: "সতর্কতা: কেবল শিক্ষাপ্রতিষ্ঠান বা সংগঠনের নিজস্ব ব্যবহারের জন্য; অনুমোদনহীন সরকারি নথি তৈরি নিষিদ্ধ।",
      en: "Notice: Strictly for legitimate school, organization, or sample use.",
    },
    faqs: [
      {
        q: {
          bn: "একসাথে অনেক শিক্ষার্থীর আইডি কার্ড কি A4 পেজে বানানো যাবে?",
          en: "Can I generate multiple student ID cards on a single A4 printable sheet?",
        },
        a: {
          bn: "হ্যাঁ, এডিটরের উপরে “বাল্ক CSV → A4 শিট” বাটনে ক্লিক করে নামের তালিকা দিলে একসাথে A4 প্রিন্টেবল PDF ডাউনলোড হবে।",
          en: "Yes, click “Bulk CSV → A4 Sheet” in the editor to export a multi-card A4 printable PDF from your student list.",
        },
      },
    ],
  },
  {
    slug: "office-id-card",
    toolId: "id-card-maker",
    title: { bn: "অফিস, কর্পোরেট, প্রেস ও এনজিও আইডি কার্ড", en: "Office, Corporate & Press ID Card Templates" },
    seoTitle: {
      bn: "অফিস কর্মী, প্রেস ও এনজিও আইডি কার্ড ডিজাইন (ফ্রি অনলাইন মেকার)",
      en: "Free Office, Employee, Press & NGO ID Card Design Templates",
    },
    metaDescription: {
      bn: "কোম্পানি কর্মী, সাংবাদিক/প্রেস ও এনজিও ভলান্টিয়ারদের জন্য ৩০০ DPI প্রিন্ট-রেডি অফিস আইডি কার্ড বানান ফ্রি—ব্লিড ও ক্রপ মার্ক PDF-সহ।",
      en: "Create 300 DPI office, employee, press & NGO ID cards free with 3mm bleed & crop marks PDF export.",
    },
    intro: {
      bn: "অফিস স্টাফ, মিডিয়া রিপোর্টার ও ইভেন্ট ভলান্টিয়ারদের জন্য প্রফেশনাল আইডি কার্ড—লগইন ও ওয়াটারমার্ক ছাড়াই।",
      en: "Corporate staff, press/media, and NGO volunteer ID card templates ready for local PVC card printing.",
    },
    templates: CORPORATE_TEMPLATES.filter((t) => t.id === "corp-id-press-media" || t.id === "corp-id-card-vertical" || t.id === "corp-event-pass"),
    faqs: [
      {
        q: {
          bn: "প্রিন্ট করার জন্য কি ক্রপ মার্ক ও ব্লিড পাওয়া যাবে?",
          en: "Does it include crop marks and bleed for PVC printing?",
        },
        a: {
          bn: "হ্যাঁ, নিচে “প্রিন্ট PDF (Bleed)” বাটনে ক্লিক করলেই ৩ মিমি ব্লিড ও ক্রপ মার্কসহ PDF ডাউনলোড হবে।",
          en: "Yes, click “Print PDF (Bleed)” below the canvas to export a 300-DPI PDF with 3mm bleed and corner crop marks.",
        },
      },
    ],
  },
  {
    slug: "doctor-visiting-card",
    toolId: "visiting-card-maker",
    title: { bn: "ডাক্তার, ক্লিনিক ও কর্পোরেট ভিজিটিং কার্ড", en: "Doctor & Business Visiting Card Templates" },
    seoTitle: {
      bn: "ডাক্তার ও ব্যবসার ভিজিটিং কার্ড ডিজাইন টেমপ্লেট (বাংলা + ইংরেজি ফ্রি)",
      en: "Free Doctor, Clinic & Business Visiting Card Design Templates",
    },
    metaDescription: {
      bn: "ডাক্তার, চেম্বার, অ্যাডভোকেট ও কর্পোরেট প্রতিষ্ঠানের জন্য ৩.৫×২ ইঞ্চি প্রিন্ট-রেডি ভিজিটিং কার্ড ও ডিজিটাল QR কার্ড বানান ফ্রি।",
      en: "Design print-ready 3.5×2 inch visiting cards for doctors, clinics, lawyers, and businesses, plus mobile QR vCards free.",
    },
    intro: {
      bn: "চিকিৎসক ও পেশাজীবীদের জন্য পরিচ্ছন্ন বাংলা-ইংরেজি ভিজিটিং কার্ড—রোগী দেখার সময়, চেম্বারের ঠিকানা ও QR কোডসহ।",
      en: "Clean bilingual visiting cards for doctors, specialists, and local businesses—complete with chamber hours and QR support.",
    },
    templates: CORPORATE_TEMPLATES.filter((t) => t.id.startsWith("corp-bcard-") || t.id === "corp-digital-vcard-qr"),
    faqs: [
      {
        q: {
          bn: "ভিজিটিং কার্ডের প্রিন্ট সাইজ কত?",
          en: "What print size do the visiting card templates use?",
        },
        a: {
          bn: "প্রতিটি ভিজিটিং কার্ড স্ট্যান্ডার্ড 1050×600 px (3.5×2 ইঞ্চি @ 300 DPI) অনুপাতে তৈরি।",
          en: "All visiting cards use standard 1050×600 px (3.5×2 inches @ 300 DPI) print proportions.",
        },
      },
    ],
  },
  {
    slug: "muslim-wedding-card",
    toolId: "wedding-card-maker",
    title: { bn: "মুসলিম নিকাহ, ওয়ালিমা ও বিয়ের দাওয়াত কার্ড", en: "Muslim Nikah, Walima & Biyer Card Templates" },
    seoTitle: {
      bn: "মুসলিম বিয়ের ও ওয়ালিমা দাওয়াত কার্ড ডিজাইন (ফ্রি বাংলা ও হোয়াটসঅ্যাপ)",
      en: "Free Muslim Wedding, Nikah & Walima Invitation Card Templates",
    },
    metaDescription: {
      bn: "মুসলিম বিয়ে, ওয়ালিমা, আকিকা ও হিন্দু প্রীতিভোজের জন্য বাংলা ক্যালিগ্রাফিসহ হোয়াটসঅ্যাপ ও প্রিন্ট দাওয়াত কার্ড বানান ফ্রি।",
      en: "Create Muslim Nikah, Walima, and cultural Biyer invitation cards in Bangla calligraphy—ready for WhatsApp and printing.",
    },
    intro: {
      bn: "হোয়াটসঅ্যাপে পাঠানোর ৯:১৬ মোবাইল দাওয়াত কার্ড ও প্রিন্ট-রেডি বিয়ের নিমন্ত্রণপত্র তৈরি করুন কয়েক মিনিটে।",
      en: "Create mobile 9:16 WhatsApp invitations and print-ready wedding cards in Bangla and English.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.id.startsWith("pc-wedding-") || t.subcategory === "greeting"),
    faqs: [
      {
        q: {
          bn: "বিয়ের কার্ডে কি বর-কনের নাম ও বাংলা ফন্ট বদলানো যাবে?",
          en: "Can I customize couple names and Bangla calligraphy fonts?",
        },
        a: {
          bn: "হ্যাঁ, গলাদা, তিরো বাংলা, কালপুরুষসহ ১১+ বাংলা ফন্ট দিয়ে নাম, তারিখ ও ভেন্যু পরিবর্তন করা যাবে।",
          en: "Yes, you can customize couple names, dates, and venues using 11+ Bangla fonts including Galada and Tiro Bangla.",
        },
      },
    ],
  },
  {
    slug: "dp-photo-frame",
    toolId: "bangla-photocard-maker",
    title: { bn: "১-ক্লিক ডিপি ফটো ফ্রেম ও নাম-পদবী ফ্রেম", en: "1-Click DP Photo Frames & Name Frames" },
    seoTitle: {
      bn: "ফ্রি বাংলা ফটো ফ্রেম মেকার — ঈদ, জাতীয় দিবস ও নাম-পদবী ডিপি ফ্রেম",
      en: "Free 1-Click DP Photo Frame & Name Frame Maker Online",
    },
    metaDescription: {
      bn: "ঈদ মোবারক, ২১ ফেব্রুয়ারি, বিজয় দিবস, জন্মদিন ও সংগঠনের জন্য ছবি ও নাম-পদবীসহ ১-ক্লিক প্রোফাইল ডিপি ফটো ফ্রেম বানান ফ্রি।",
      en: "Create Eid, National Day, campaign & birthday profile DP photo frames with your name and designation free.",
    },
    intro: {
      bn: "প্রোফাইল ছবি ও শুভেচ্ছা পোস্টের জন্য রেডিমেড বাংলা ফটো ফ্রেম—কোনো ওয়াটারমার্ক বা প্রো লক ছাড়াই।",
      en: "Ready-made Bangla circular DP frames and name-designation frames with zero watermarks.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.subcategory === "frame"),
    faqs: [
      {
        q: {
          bn: "ফটো ফ্রেমে নিজের ছবি ও নাম কীভাবে বসাব?",
          en: "How do I add my photo and name inside the DP frame?",
        },
        a: {
          bn: "উপরের “দ্রুত কার্ড” বাটনে ক্লিক করে অথবা ছবির বৃত্তে ডাবল-ট্যাপ করে আপনার ছবি ও নাম-পদবী বসিয়ে 2x PNG ডাউনলোড করুন।",
          en: "Click “Quick Fill” or double-tap the photo circle to upload your picture, update your name, and export 2x PNG.",
        },
      },
    ],
  },
  {
    slug: "birthday-wish-card",
    toolId: "birthday-card-maker",
    title: { bn: "ছবি ও নামসহ জন্মদিন ও শোক/দোয়া কার্ড", en: "Photo Birthday Wish & Condolence Cards" },
    seoTitle: {
      bn: "ছবি ও নামসহ জন্মদিনের শুভেচ্ছা কার্ড ও শোক সংবাদ কার্ড মেকার (ফ্রি)",
      en: "Free Birthday Wish Card with Photo & Condolence Doa Card Templates",
    },
    metaDescription: {
      bn: "বন্ধু বা পরিবারের ছবি ও নাম বসিয়ে জন্মদিনের শুভেচ্ছা কার্ড এবং প্রয়োজনে শোক সংবাদ ও দোয়া কার্ড তৈরি করুন সম্পূর্ণ ফ্রি।",
      en: "Personalize birthday wish cards with photo and name, plus dignified condolence & doa cards free.",
    },
    intro: {
      bn: "জন্মদিনের রঙিন শুভেচ্ছা কার্ড থেকে শুরু করে মার্জিত শোক সংবাদ ও দোয়া কার্ড—সবই ১ মিনিটে তৈরি করুন।",
      en: "Create vibrant birthday cards with portraits or dignified condolence & doa cards in one minute.",
    },
    templates: PHOTOCARD_TEMPLATES.filter((t) => t.id.includes("birthday") || t.id.includes("condolence") || t.subcategory === "greeting"),
    faqs: [
      {
        q: {
          bn: "মোবাইল থেকে কি এই জন্মদিনের কার্ড ডাউনলোড করা যাবে?",
          en: "Can I download these birthday cards directly on my phone?",
        },
        a: {
          bn: "হ্যাঁ, কোনো অ্যাপ ইনস্টল বা লগইন ছাড়াই মোবাইল ব্রাউজার থেকে সরাসরি HD PNG/JPG ডাউনলোড করতে পারবেন।",
          en: "Yes, download HD PNG/JPG directly from your mobile browser without any app install or login.",
        },
      },
    ],
  },
];

export function getTemplateCategory(slug: string): TemplateCategoryPage | undefined {
  return TEMPLATE_CATEGORIES.find((c) => c.slug === slug);
}
