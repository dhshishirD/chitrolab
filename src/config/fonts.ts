export interface FontOption {
  id: string;
  family: string;
  label: { bn: string; en: string };
  style: "sans" | "serif" | "display" | "handwriting";
  license: "OFL-1.1";
  googleQuery: string;
}

export const BANGLA_FONTS: FontOption[] = [
  // Popular Bangla Fonts
  {
    id: "hind-siliguri",
    family: "Hind Siliguri",
    label: { bn: "হিন্দ শিলিগুড়ি (জনপ্রিয় মডার্ন)", en: "Hind Siliguri (Popular Modern)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Hind+Siliguri:wght@400;500;600;700",
  },
  {
    id: "anek-bangla",
    family: "Anek Bangla",
    label: { bn: "অনেক বাংলা (কর্পোরেট হেডলাইন)", en: "Anek Bangla (Corporate)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Anek+Bangla:wght@400;500;600;700;800",
  },
  {
    id: "baloo-da-2",
    family: "Baloo Da 2",
    label: { bn: "বালু দা ২ (বোল্ড/মিম/পোস্টার)", en: "Baloo Da 2 (Bold/Meme)" },
    style: "display",
    license: "OFL-1.1",
    googleQuery: "Baloo+Da+2:wght@500;600;700;800",
  },
  {
    id: "noto-serif-bengali",
    family: "Noto Serif Bengali",
    label: { bn: "নোটো শেরিফ (নিউজ ও উক্তি)", en: "Noto Serif Bengali (Editorial)" },
    style: "serif",
    license: "OFL-1.1",
    googleQuery: "Noto+Serif+Bengali:wght@500;600;700",
  },
  {
    id: "tiro-bangla",
    family: "Tiro Bangla",
    label: { bn: "তিরো বাংলা (সংবাদপত্র/সাহিত্য)", en: "Tiro Bangla (Newspaper)" },
    style: "serif",
    license: "OFL-1.1",
    googleQuery: "Tiro+Bangla:ital@0;1",
  },
  {
    id: "noto-sans-bengali",
    family: "Noto Sans Bengali",
    label: { bn: "নোটো স্যান্স বাংলা (স্ট্যান্ডার্ড)", en: "Noto Sans Bengali (Standard)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Noto+Sans+Bengali:wght@400;500;600;700",
  },
  {
    id: "galada",
    family: "Galada",
    label: { bn: "গলাদা (জনপ্রিয় ক্যালিগ্রাফি)", en: "Galada (Calligraphy)" },
    style: "handwriting",
    license: "OFL-1.1",
    googleQuery: "Galada",
  },
  {
    id: "alkatra",
    family: "Alkatra",
    label: { bn: "আলকাতরা (ডিসপ্লে/আর্ট)", en: "Alkatra (Display Art)" },
    style: "display",
    license: "OFL-1.1",
    googleQuery: "Alkatra:wght@500;600;700",
  },
  {
    id: "mina",
    family: "Mina",
    label: { bn: "মিনা (জিওমেট্রিক ক্লিন)", en: "Mina (Geometric)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Mina:wght@400;700",
  },
  {
    id: "atma",
    family: "Atma",
    label: { bn: "আত্মা (হাতের লেখা/মিম)", en: "Atma (Handwritten/Meme)" },
    style: "handwriting",
    license: "OFL-1.1",
    googleQuery: "Atma:wght@500;600;700",
  },
  // Popular English Fonts
  {
    id: "poppins",
    family: "Poppins",
    label: { bn: "Poppins (ইংরেজি — লোগো ও বিজনেস)", en: "Poppins (Logo & Business)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Poppins:wght@400;500;600;700;800",
  },
  {
    id: "montserrat",
    family: "Montserrat",
    label: { bn: "Montserrat (ইংরেজি — কর্পোরেট)", en: "Montserrat (Corporate)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Montserrat:wght@500;600;700;800",
  },
  {
    id: "inter",
    family: "Inter",
    label: { bn: "Inter (ইংরেজি — ক্লিন UI/কার্ড)", en: "Inter (Clean Card)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Inter:wght@400;500;600;700",
  },
  {
    id: "plus-jakarta-sans",
    family: "Plus Jakarta Sans",
    label: { bn: "Plus Jakarta Sans (মডার্ন)", en: "Plus Jakarta Sans (Modern)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Plus+Jakarta+Sans:wght@500;600;700;800",
  },
  {
    id: "playfair-display",
    family: "Playfair Display",
    label: { bn: "Playfair Display (সার্টিফিকেট/লাক্সারি)", en: "Playfair Display (Luxury Serif)" },
    style: "serif",
    license: "OFL-1.1",
    googleQuery: "Playfair+Display:wght@600;700;800",
  },
  {
    id: "bebas-neue",
    family: "Bebas Neue",
    label: { bn: "Bebas Neue (বোল্ড মিম/থাম্বনেইল)", en: "Bebas Neue (Poster/Meme)" },
    style: "display",
    license: "OFL-1.1",
    googleQuery: "Bebas+Neue",
  },
];
