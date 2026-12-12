export type Locale = "bn" | "en";

export interface LocalizedText {
  bn: string;
  en: string;
}

export function getLocalePath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "bn") {
    return clean;
  }
  return clean === "/" ? "/en" : `/en${clean}`;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNumber(value: number | string, locale: Locale): string {
  return locale === "bn" ? toBanglaDigits(value) : String(value);
}
