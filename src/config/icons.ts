import type { LocalizedText } from "@/i18n/types";

export type StudioIconCategory = "contact" | "business" | "commerce" | "media";

export interface StudioIconItem {
  id: string;
  category: StudioIconCategory;
  label: LocalizedText;
  src: string;
}

export const STUDIO_ICON_CATEGORIES: Array<{ id: StudioIconCategory; label: LocalizedText }> = [
  { id: "contact", label: { bn: "যোগাযোগ", en: "Contact" } },
  { id: "business", label: { bn: "অফিস ও আইডি", en: "Office & ID" } },
  { id: "commerce", label: { bn: "ব্যবসা ও অফার", en: "Commerce" } },
  { id: "media", label: { bn: "মিডিয়া ও মানুষ", en: "People & Media" } },
];

export const STUDIO_ICONS: StudioIconItem[] = [
  // Contact & Social
  { id: "mobile-phone", category: "contact", label: { bn: "মোবাইল", en: "Mobile" }, src: "/icons/contact-social/mobile-phone.png" },
  { id: "phone", category: "contact", label: { bn: "ফোন", en: "Phone" }, src: "/icons/business-office/phone.png" },
  { id: "mail", category: "contact", label: { bn: "ইমেইল", en: "Email" }, src: "/icons/contact-social/mail.png" },
  { id: "maps", category: "contact", label: { bn: "ঠিকানা", en: "Location" }, src: "/icons/contact-social/maps.png" },
  { id: "earth-node", category: "contact", label: { bn: "ওয়েবসাইট", en: "Website" }, src: "/icons/contact-social/earth-node.png" },
  { id: "facebook", category: "contact", label: { bn: "ফেসবুক", en: "Facebook" }, src: "/icons/contact-social/facebook.png" },
  { id: "youtube", category: "contact", label: { bn: "ইউটিউব", en: "YouTube" }, src: "/icons/contact-social/youtube1.png" },
  { id: "linkedin", category: "contact", label: { bn: "লিংকডইন", en: "LinkedIn" }, src: "/icons/contact-social/linkedin.png" },
  { id: "twitter", category: "contact", label: { bn: "টুইটার", en: "Twitter" }, src: "/icons/contact-social/twitter-bird.png" },
  { id: "chat", category: "contact", label: { bn: "মেসেজ", en: "Chat" }, src: "/icons/contact-social/chat.png" },
  { id: "announcement", category: "contact", label: { bn: "ঘোষণা", en: "Announce" }, src: "/icons/contact-social/announcement.png" },
  { id: "heart", category: "contact", label: { bn: "ভালোবাসা", en: "Heart" }, src: "/icons/contact-social/heart.png" },

  // Business, Office & ID
  { id: "briefcase", category: "business", label: { bn: "ব্রিফকেস", en: "Briefcase" }, src: "/icons/business-office/briefcase-standard.png" },
  { id: "id-card", category: "business", label: { bn: "আইডি কার্ড", en: "ID Card" }, src: "/icons/business-office/id-card.png" },
  { id: "business-card", category: "business", label: { bn: "ভিজিটিং কার্ড", en: "Card" }, src: "/icons/business-office/business-card-01.png" },
  { id: "office", category: "business", label: { bn: "অফিস", en: "Office" }, src: "/icons/business-office/office.png" },
  { id: "calendar", category: "business", label: { bn: "তারিখ", en: "Calendar" }, src: "/icons/business-office/calendar.png" },
  { id: "clock", category: "business", label: { bn: "সময়", en: "Clock" }, src: "/icons/business-office/clock.png" },
  { id: "24-7", category: "business", label: { bn: "২৪/৭", en: "24/7" }, src: "/icons/business-office/24-7.png" },
  { id: "verified", category: "business", label: { bn: "ভেরিফাইড", en: "Verified" }, src: "/icons/business-office/double-check.png" },
  { id: "documents", category: "business", label: { bn: "ডকুমেন্ট", en: "Docs" }, src: "/icons/business-office/documents.png" },
  { id: "pdf", category: "business", label: { bn: "পিডিএফ", en: "PDF" }, src: "/icons/business-office/file-format-pdf.png" },
  { id: "stamp", category: "business", label: { bn: "সিল", en: "Stamp" }, src: "/icons/business-office/rubber-stamp.png" },
  { id: "gear", category: "business", label: { bn: "সেটিংস", en: "Gear" }, src: "/icons/business-office/gear.png" },

  // Commerce & Offers
  { id: "bank", category: "commerce", label: { bn: "ব্যাংক", en: "Bank" }, src: "/icons/commerce-finance/bank.png" },
  { id: "cash", category: "commerce", label: { bn: "টাকা", en: "Cash" }, src: "/icons/commerce-finance/cash.png" },
  { id: "coins", category: "commerce", label: { bn: "কয়েন", en: "Coins" }, src: "/icons/commerce-finance/money-coin-01.png" },
  { id: "bag", category: "commerce", label: { bn: "শপিং", en: "Bag" }, src: "/icons/commerce-finance/shopping-bag.png" },
  { id: "cart", category: "commerce", label: { bn: "কার্ট", en: "Cart" }, src: "/icons/commerce-finance/shopping-cart-02.png" },
  { id: "sale", category: "commerce", label: { bn: "ছাড়", en: "Sale" }, src: "/icons/commerce-finance/sale.png" },
  { id: "shop", category: "commerce", label: { bn: "দোকান", en: "Shop" }, src: "/icons/commerce-finance/shop-open.png" },
  { id: "payment", category: "commerce", label: { bn: "পেমেন্ট", en: "Payment" }, src: "/icons/commerce-finance/payment-01.png" },
  { id: "donate", category: "commerce", label: { bn: "ডোনেট", en: "Donate" }, src: "/icons/commerce-finance/donate.png" },
  { id: "delivery", category: "commerce", label: { bn: "ডেলিভারি", en: "Delivery" }, src: "/icons/commerce-finance/truck-01.png" },
  { id: "ticket", category: "commerce", label: { bn: "টিকিট", en: "Ticket" }, src: "/icons/commerce-finance/ticket.png" },
  { id: "tag", category: "commerce", label: { bn: "প্রাইস ট্যাগ", en: "Tag" }, src: "/icons/commerce-finance/dollar-tag.png" },

  // People, Education & Media
  { id: "user", category: "media", label: { bn: "ব্যক্তি", en: "User" }, src: "/icons/people-users/user.png" },
  { id: "group", category: "media", label: { bn: "টিম", en: "Team" }, src: "/icons/people-users/user-group.png" },
  { id: "graduate", category: "media", label: { bn: "শিক্ষার্থী", en: "Graduate" }, src: "/icons/people-users/graduate-02.png" },
  { id: "doctor", category: "media", label: { bn: "ডাক্তার", en: "Doctor" }, src: "/icons/people-users/doctor.png" },
  { id: "teacher", category: "media", label: { bn: "শিক্ষক", en: "Teacher" }, src: "/icons/business-office/teacher.png" },
  { id: "engineer", category: "media", label: { bn: "ইঞ্জিনিয়ার", en: "Engineer" }, src: "/icons/business-office/engineer.png" },
  { id: "news", category: "media", label: { bn: "নিউজ", en: "News" }, src: "/icons/tech-data/news.png" },
  { id: "idea", category: "media", label: { bn: "আইডিয়া", en: "Idea" }, src: "/icons/tech-data/light-bulb.png" },
  { id: "monitor", category: "media", label: { bn: "মনিটর", en: "Monitor" }, src: "/icons/tech-data/monitor.png" },
  { id: "wifi", category: "media", label: { bn: "ওয়াইফাই", en: "WiFi" }, src: "/icons/tech-data/wifi.png" },
  { id: "flash", category: "media", label: { bn: "ব্রেকিং", en: "Flash" }, src: "/icons/ui-actions/flash-on.png" },
  { id: "share", category: "media", label: { bn: "শেয়ার", en: "Share" }, src: "/icons/ui-actions/share-02.png" },
];
