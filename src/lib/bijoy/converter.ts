/**
 * Standard Bangla Unicode (Avro/UTF-8) <-> Bijoy (SutonnyMJ ANSI) converter.
 * Handles pre-base vowel signs (ি, ে, ৈ), split vowels (ো, ৌ), reph (র্),
 * ja-phala (্য), ra-phala (্র), and common Bangla conjuncts.
 */

const CONSONANT_RANGE = "কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়ৎ";
const IS_CONSONANT = new Set(CONSONANT_RANGE.split(""));

const UNI_TO_BIJOY_CONJUNCTS: Array<[string, string]> = [
  // 3+ char conjuncts first (longest match priority)
  ["ক্ষ্ম", "²"],
  ["ক্ষ্ণ", "¶"],
  ["স্ত্র", "¯¿"],
  ["ম্প্র", "¤cÖ"],
  ["ন্দ্ব", "›Ø"],
  ["ন্দ্র", "›`ª"],
  ["ন্তু", "š‘"],
  ["ন্ত্র", "š¿"],
  ["স্তু", "¯‘"],
  ["স্ফ", "ù"],
  ["ঙ্ক্ষ", "•¶"],
  ["জ্জ্ব", "¾¡"],
  ["চ্ছ্ব", "”Q¡"],
  ["ত্ত্ব", "Ë¡"],
  ["দ্ভ", "™¢"],
  // 2-consonant conjuncts
  ["ক্ষ", "¶"],
  ["জ্ঞ", "Á"],
  ["ক্ত", "³"],
  ["ক্র", "µ"],
  ["ক্ল", "K¬"],
  ["ক্ক", "°"],
  ["ক্ট", "±"],
  ["ক্স", "·"],
  ["ক্ব", "K¡"],
  ["ক্ম", "K¥"],
  ["ঙ্ক", "¼"],
  ["ঙ্গ", "½"],
  ["ঙ্খ", "•L"],
  ["ঙ্ঘ", "•N"],
  ["চ্চ", "”P"],
  ["চ্ছ", "”Q"],
  ["চ্ঞ", "”T"],
  ["জ্জ", "¾"],
  ["জ্ঝ", "À"],
  ["জ্ব", "R¡"],
  ["ঞ্চ", "Â"],
  ["ঞ্ছ", "Ã"],
  ["ঞ্জ", "Ä"],
  ["ঞ্ঝ", "Å"],
  ["ট্ট", "Æ"],
  ["ড্ড", "Ç"],
  ["ণ্ট", "È"],
  ["ণ্ঠ", "É"],
  ["ণ্ড", "Ê"],
  ["ণ্ণ", "Yœ"],
  ["ত্ত", "Ë"],
  ["ত্থ", "Ì"],
  ["ত্ন", "Zœ"],
  ["ত্ম", "Z¥"],
  ["ত্ব", "Z¡"],
  ["ত্র", "Î"],
  ["দ্দ", "Ï"],
  ["দ্ধ", "×"],
  ["দ্ব", "Ø"],
  ["দ্ম", "Ù"],
  ["দ্র", "`ª"],
  ["ধ্ব", "a¡"],
  ["ন্ত", "šÍ"],
  ["ন্থ", "š’"],
  ["ন্দ", "›`"],
  ["ন্ধ", "Ü"],
  ["ন্ন", "bœ"],
  ["ন্ম", "b¥"],
  ["ন্ব", "b¡"],
  ["ন্ট", "›U"],
  ["ন্ঠ", "›V"],
  ["ন্ড", "Û"],
  ["ন্স", "Ý"],
  ["প্ত", "ß"],
  ["প্ট", "Þ"],
  ["প্প", "à"],
  ["প্র", "cÖ"],
  ["প্ল", "cø"],
  ["প্স", "á"],
  ["ফ্ল", "d¬"],
  ["ব্দ", "ã"],
  ["ব্ধ", "ä"],
  ["ব্ব", "eŸ"],
  ["ব্র", "eª"],
  ["ব্ল", "eø"],
  ["ভ্র", "å"],
  ["ম্প", "¤ú"],
  ["ম্ফ", "¤¢"],
  ["ম্ব", "¤^"],
  ["ম্ভ", "¤¢"],
  ["ম্ম", "¤§"],
  ["ম্ল", "¤ø"],
  ["ম্ন", "¤œ"],
  ["ল্ক", "é"],
  ["ল্গ", "ê"],
  ["ল্ট", "ë"],
  ["ল্ড", "ì"],
  ["ল্প", "í"],
  ["ল্ম", "î"],
  ["ল্ল", "jø"],
  ["শ্চ", "ð"],
  ["শ্ছ", "ñ"],
  ["শ্ন", "kœ"],
  ["শ্ম", "k¥"],
  ["শ্ব", "k¡"],
  ["শ্র", "kª"],
  ["শ্ল", "kø"],
  ["ষ্ক", "®‹"],
  ["ষ্ট", "ó"],
  ["ষ্ঠ", "ô"],
  ["ষ্ণ", "ò"],
  ["ষ্প", "®ú"],
  ["ষ্ফ", "®‹"],
  ["ষ্ম", "®§"],
  ["স্ক", "¯‹"],
  ["স্খ", "ö"],
  ["স্ট", "÷"],
  ["স্ত", "¯Í"],
  ["স্থ", "¯’"],
  ["স্ন", "mœ"],
  ["স্প", "¯ú"],
  ["স্ব", "¯^"],
  ["স্ম", "¯§"],
  ["স্র", "mª"],
  ["স্ল", "mø"],
  ["হ্ম", "þ"],
  ["হ্ন", "ý"],
  ["হ্ণ", "nœ"],
  ["হ্ব", "nŸ"],
  ["হ্ল", "n¬"],
  ["হৃ", "ü"],
  ["গু", "¸"],
  ["শু", "ï"],
  ["হু", "û"],
  ["রু", "iæ"],
  ["রূ", "iƒ"],
  ["ত্রু", "Îæ"],
  ["দ্রু", "`ªæ"],
  ["শ্রু", "kªæ"],
];

const UNI_TO_BIJOY_CHARS: Record<string, string> = {
  // Independent vowels
  অ: "A",
  আ: "Av",
  ই: "B",
  ঈ: "C",
  উ: "D",
  ঊ: "E",
  ঋ: "F",
  এ: "G",
  ঐ: "H",
  ও: "I",
  ঔ: "J",
  // Consonants
  ক: "K",
  খ: "L",
  গ: "M",
  ঘ: "N",
  ঙ: "O",
  চ: "P",
  ছ: "Q",
  জ: "R",
  ঝ: "S",
  ঞ: "T",
  ট: "U",
  ঠ: "V",
  ড: "W",
  ঢ: "X",
  ণ: "Y",
  ত: "Z",
  থ: "_",
  দ: "`",
  ধ: "a",
  ন: "b",
  প: "c",
  ফ: "d",
  ব: "e",
  ভ: "f",
  ম: "g",
  য: "h",
  র: "i",
  ল: "j",
  শ: "k",
  ষ: "l",
  স: "m",
  হ: "n",
  "ড়": "o",
  "ঢ়": "p",
  "য়": "q",
  "ৎ": "r",
  "ং": "s",
  "ঃ": "t",
  "ঁ": "u",
  // Vowel signs & modifiers
  "া": "v",
  "ি": "w",
  "ী": "x",
  "ু": "y",
  "ূ": "~",
  "ৃ": "…",
  "ে": "‡",
  "ৈ": "‰",
  "ৗ": "Š",
  "্": "&",
  // Digits & punctuation
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
  "।": "|",
  "৳": "$",
};

const PRE_VOWELS = new Set(["ি", "ে", "ৈ"]);

/**
 * Reorder Unicode characters into visual Bijoy order before mapping.
 */
function reorderUnicodeForBijoy(input: string): string {
  // Normalize decomposed nukta characters & split ো / ৌ
  let text = input
    .replace(/য়/g, "য়")
    .replace(/ড়/g, "ড়")
    .replace(/ঢ়/g, "ঢ়")
    .replace(/\u200C|\u200D/g, "")
    .replace(/ো/g, "ো")
    .replace(/ৌ/g, "ৌ");

  const chars = Array.from(text);
  const out: string[] = [];
  let i = 0;

  while (i < chars.length) {
    // Handle reph: র + ্ + consonant cluster
    let hasReph = false;
    if (
      chars[i] === "র" &&
      chars[i + 1] === "্" &&
      i + 2 < chars.length &&
      IS_CONSONANT.has(chars[i + 2])
    ) {
      hasReph = true;
      i += 2;
    }

    if (IS_CONSONANT.has(chars[i])) {
      // Capture consonant cluster (C + (্ + C)*)
      let cluster = chars[i];
      i++;
      while (
        i + 1 < chars.length &&
        chars[i] === "্" &&
        IS_CONSONANT.has(chars[i + 1])
      ) {
        cluster += "্" + chars[i + 1];
        i += 2;
      }

      // Check following pre-base vowel sign (ি, ে, ৈ)
      let preVowel = "";
      if (i < chars.length && PRE_VOWELS.has(chars[i])) {
        preVowel = chars[i];
        i++;
      }

      // Check post-base matra / chandrabindu immediately following
      let postPart = "";
      while (
        i < chars.length &&
        (chars[i] === "া" ||
          chars[i] === "ী" ||
          chars[i] === "ু" ||
          chars[i] === "ূ" ||
          chars[i] === "ৃ" ||
          chars[i] === "ৗ" ||
          chars[i] === "ঁ")
      ) {
        postPart += chars[i];
        i++;
      }

      if (preVowel) out.push(preVowel);
      out.push(cluster);
      if (hasReph) out.push("©");
      if (postPart) out.push(postPart);
    } else {
      out.push(chars[i]);
      i++;
    }
  }

  return out.join("");
}

export function unicodeToBijoy(unicodeText: string): string {
  if (!unicodeText) return "";
  let text = reorderUnicodeForBijoy(unicodeText);

  // Replace ja-phala and ra-phala inside clusters
  text = text.replace(/্য/g, "¨").replace(/্র/g, "ª");

  // Apply conjunct mappings
  for (const [uni, bijoy] of UNI_TO_BIJOY_CONJUNCTS) {
    if (text.includes(uni)) {
      text = text.split(uni).join(bijoy);
    }
  }

  // Character-by-character replacement
  let result = "";
  for (const ch of text) {
    result += UNI_TO_BIJOY_CHARS[ch] ?? ch;
  }

  return result;
}

// Reverse mapping tables for Bijoy -> Unicode
const BIJOY_TO_UNI_MULTI: Array<[string, string]> = [
  ["Av", "আ"],
  ["iæ", "রু"],
  ["iƒ", "রূ"],
  ["Îæ", "ত্রু"],
  ["`ªæ", "দ্রু"],
  ["kªæ", "শ্রু"],
  ["¯¿", "স্ত্র"],
  ["š¿", "ন্ত্র"],
  ["š‘", "ন্তু"],
  ["¯‘", "স্তু"],
  ["›`ª", "ন্দ্র"],
  ["›Ø", "ন্দ্ব"],
  ["¤cÖ", "ম্প্র"],
  ["•¶", "ঙ্ক্ষ"],
  ["¾¡", "জ্জ্ব"],
  ["”Q¡", "চ্ছ্ব"],
  ["Ë¡", "ত্ত্ব"],
  ["™¢", "দ্ভ"],
  ["K¬", "ক্ল"],
  ["K¡", "ক্ব"],
  ["K¥", "ক্ম"],
  ["•L", "ঙ্খ"],
  ["•N", "ঙ্ঘ"],
  ["”P", "চ্চ"],
  ["”Q", "চ্ছ"],
  ["”T", "চ্ঞ"],
  ["R¡", "জ্ব"],
  ["Yœ", "ণ্ণ"],
  ["Zœ", "ত্ন"],
  ["Z¥", "ত্ম"],
  ["Z¡", "ত্ব"],
  ["`ª", "দ্র"],
  ["a¡", "ধ্ব"],
  ["šÍ", "ন্ত"],
  ["š’", "ন্থ"],
  ["›`", "ন্দ"],
  ["bœ", "ন্ন"],
  ["b¥", "ন্ম"],
  ["b¡", "ন্ব"],
  ["›U", "ন্ট"],
  ["›V", "ন্ঠ"],
  ["cÖ", "প্র"],
  ["cø", "প্ল"],
  ["d¬", "ফ্ল"],
  ["eŸ", "ব্ব"],
  ["eª", "ব্র"],
  ["eø", "ব্ল"],
  ["¤ú", "ম্প"],
  ["¤^", "ম্ব"],
  ["¤¢", "ম্ভ"],
  ["¤§", "ম্ম"],
  ["¤ø", "ম্ল"],
  ["¤œ", "ম্ন"],
  ["jø", "ল্ল"],
  ["kœ", "শ্ন"],
  ["k¥", "শ্ম"],
  ["k¡", "শ্ব"],
  ["kª", "শ্র"],
  ["kø", "শ্ল"],
  ["®‹", "ষ্ক"],
  ["®ú", "ষ্প"],
  ["®§", "ষ্ম"],
  ["¯‹", "স্ক"],
  ["¯Í", "স্ত"],
  ["¯’", "স্থ"],
  ["mœ", "স্ন"],
  ["¯ú", "স্প"],
  ["¯^", "স্ব"],
  ["¯§", "স্ম"],
  ["mª", "স্র"],
  ["mø", "স্ল"],
  ["nœ", "হ্ণ"],
  ["nŸ", "হ্ব"],
  ["n¬", "হ্ল"],
];

const BIJOY_TO_UNI_SINGLE: Record<string, string> = {
  // Single-glyph conjuncts
  "²": "ক্ষ্ম",
  "¶": "ক্ষ",
  "ÿ": "ক্ষ",
  Á: "জ্ঞ",
  "³": "ক্ত",
  "µ": "ক্র",
  "°": "ক্ক",
  "±": "ক্ট",
  "·": "ক্স",
  "¼": "ঙ্ক",
  "½": "ঙ্গ",
  "¾": "জ্জ",
  À: "জ্ঝ",
  Â: "ঞ্চ",
  Ã: "ঞ্ছ",
  Ä: "ঞ্জ",
  Å: "ঞ্ঝ",
  Æ: "ট্ট",
  Ç: "ড্ড",
  È: "ণ্ট",
  É: "ণ্ঠ",
  Ê: "ণ্ড",
  Ë: "ত্ত",
  Ì: "ত্থ",
  Î: "ত্র",
  Ï: "দ্দ",
  "×": "দ্ধ",
  Ø: "দ্ব",
  Ù: "দ্ম",
  Ü: "ন্ধ",
  Û: "ন্ড",
  Ý: "ন্স",
  ß: "প্ত",
  Þ: "প্ট",
  à: "প্প",
  á: "প্স",
  ã: "ব্দ",
  ä: "ব্ধ",
  å: "ভ্র",
  é: "ল্ক",
  ê: "ল্গ",
  ë: "ল্ট",
  ì: "ল্ড",
  í: "ল্প",
  î: "ল্ম",
  ð: "শ্চ",
  ñ: "শ্ছ",
  ó: "ষ্ট",
  ô: "ষ্ঠ",
  ò: "ষ্ণ",
  ö: "স্খ",
  "÷": "স্ট",
  ù: "স্ফ",
  þ: "হ্ম",
  ý: "হ্ন",
  ü: "হৃ",
  "¸": "গু",
  ï: "শু",
  û: "হু",
  // Vowels & consonants
  A: "অ",
  B: "ই",
  C: "ঈ",
  D: "উ",
  E: "ঊ",
  F: "ঋ",
  G: "এ",
  H: "ঐ",
  I: "ও",
  J: "ঔ",
  K: "ক",
  L: "খ",
  M: "গ",
  N: "ঘ",
  O: "ঙ",
  P: "চ",
  Q: "ছ",
  R: "জ",
  S: "ঝ",
  T: "ঞ",
  U: "ট",
  V: "ঠ",
  W: "ড",
  X: "ঢ",
  Y: "ণ",
  Z: "ত",
  _: "থ",
  "`": "দ",
  a: "ধ",
  b: "ন",
  c: "প",
  d: "ফ",
  e: "ব",
  f: "ভ",
  g: "ম",
  h: "য",
  i: "র",
  j: "ল",
  k: "শ",
  l: "ষ",
  m: "স",
  n: "হ",
  o: "ড়",
  p: "ঢ়",
  q: "য়",
  r: "ৎ",
  s: "ং",
  t: "ঃ",
  u: "ঁ",
  v: "া",
  w: "ি",
  x: "ী",
  y: "ু",
  "~": "ূ",
  "…": "ৃ",
  "‡": "ে",
  "†": "ে",
  "‰": "ৈ",
  "ˆ": "ৈ",
  Š: "ৗ",
  "¨": "্য",
  "ª": "্র",
  Ö: "্র",
  "&": "্",
  "|": "।",
  $: "৳",
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

export function bijoyToUnicode(bijoyText: string): string {
  if (!bijoyText) return "";
  let text = bijoyText;

  // Replace multi-char Bijoy sequences first
  for (const [b, u] of BIJOY_TO_UNI_MULTI) {
    if (text.includes(b)) {
      text = text.split(b).join(u);
    }
  }

  // Map single characters (preserve © temporarily for reph reordering)
  let mapped = "";
  for (const ch of text) {
    mapped += BIJOY_TO_UNI_SINGLE[ch] ?? ch;
  }

  // Reorder reph (©) before preceding consonant cluster
  mapped = mapped.replace(
    /([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*)©/g,
    "র্$1"
  );

  // Reorder pre-base vowels (ি, ে, ৈ) after the following consonant cluster
  mapped = mapped.replace(
    /([িেৈ])([ক-হড়ঢ়য়](?:্[ক-হড়ঢ়য়])*)/g,
    "$2$1"
  );

  // Re-combine split vowels ে + া -> ো and ে + ৗ -> ৌ
  mapped = mapped.replace(/ো/g, "ো").replace(/ৌ/g, "ৌ");

  return mapped;
}
