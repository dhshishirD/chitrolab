export interface FontOption {
  id: string;
  family: string;
  label: { bn: string; en: string };
  style: "sans" | "serif" | "display" | "handwriting";
  license: "OFL-1.1";
  googleQuery: string;
}

export const BANGLA_FONTS: FontOption[] = [
  {
    id: "hind-siliguri",
    family: "Hind Siliguri",
    label: { bn: "হিন্দ শিলিগুড়ি (ক্লিন)", en: "Hind Siliguri (Clean)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Hind+Siliguri:wght@400;500;600;700",
  },
  {
    id: "baloo-da-2",
    family: "Baloo Da 2",
    label: { bn: "বালু দা ২ (বোল্ড/মিম)", en: "Baloo Da 2 (Bold/Meme)" },
    style: "display",
    license: "OFL-1.1",
    googleQuery: "Baloo+Da+2:wght@500;600;700;800",
  },
  {
    id: "noto-serif-bengali",
    family: "Noto Serif Bengali",
    label: { bn: "নোটো শেরিফ (নিউজ/উক্তি)", en: "Noto Serif Bengali (Editorial)" },
    style: "serif",
    license: "OFL-1.1",
    googleQuery: "Noto+Serif+Bengali:wght@500;600;700",
  },
  {
    id: "anek-bangla",
    family: "Anek Bangla",
    label: { bn: "অনেক বাংলা (মডার্ন)", en: "Anek Bangla (Modern)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Anek+Bangla:wght@500;600;700;800",
  },
  {
    id: "noto-sans-bengali",
    family: "Noto Sans Bengali",
    label: { bn: "নোটো স্যান্স (স্ট্যান্ডার্ড)", en: "Noto Sans Bengali (Standard)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Noto+Sans+Bengali:wght@400;600;700",
  },
  {
    id: "tiro-bangla",
    family: "Tiro Bangla",
    label: { bn: "তিরো বাংলা (সংবাদপত্র)", en: "Tiro Bangla (Newspaper)" },
    style: "serif",
    license: "OFL-1.1",
    googleQuery: "Tiro+Bangla:ital@0;1",
  },
  {
    id: "galada",
    family: "Galada",
    label: { bn: "গলাদা (ক্যালিগ্রাফি)", en: "Galada (Calligraphy)" },
    style: "handwriting",
    license: "OFL-1.1",
    googleQuery: "Galada",
  },
  {
    id: "mina",
    family: "Mina",
    label: { bn: "মিনা (জিওমেট্রিক)", en: "Mina (Geometric)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Mina:wght@400;700",
  },
  {
    id: "atma",
    family: "Atma",
    label: { bn: "আত্মা (হাতের লেখা/মিম)", en: "Atma (Playful/Meme)" },
    style: "handwriting",
    license: "OFL-1.1",
    googleQuery: "Atma:wght@500;600;700",
  },
  {
    id: "plus-jakarta-sans",
    family: "Plus Jakarta Sans",
    label: { bn: "জাকার্তা স্যান্স (ইংরেজি)", en: "Plus Jakarta Sans (English)" },
    style: "sans",
    license: "OFL-1.1",
    googleQuery: "Plus+Jakarta+Sans:wght@500;600;700;800",
  },
];
