export interface BrandKit {
  companyName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  logoDataUrl: string;
}

const BRAND_KIT_KEY = "chitrolab_brand_kit_v1";

export const DEFAULT_BRAND_KIT: BrandKit = {
  companyName: "বেঙ্গল ক্রিয়েটিভ লিমিটেড",
  tagline: "মানসম্মত সেবা ও বিশ্বস্ততার প্রতীক",
  phone: "+880 1712-345678",
  email: "info@yourcompany.com",
  address: "বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা-১২০৫",
  primaryColor: "#0d5c54",
  accentColor: "#f59e0b",
  fontFamily: "Hind Siliguri",
  logoDataUrl: "",
};

export function loadBrandKit(): BrandKit {
  if (typeof window === "undefined") return DEFAULT_BRAND_KIT;
  try {
    const raw = window.localStorage.getItem(BRAND_KIT_KEY);
    if (!raw) return DEFAULT_BRAND_KIT;
    return { ...DEFAULT_BRAND_KIT, ...(JSON.parse(raw) as Partial<BrandKit>) };
  } catch {
    return DEFAULT_BRAND_KIT;
  }
}

export function saveBrandKit(kit: BrandKit): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRAND_KIT_KEY, JSON.stringify(kit));
  } catch {
    // Ignore quota errors
  }
}
