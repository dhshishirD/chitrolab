"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, Link2, MessageCircle, Phone, Wifi } from "lucide-react";
import type { Locale } from "@/i18n/types";
import { recordToolUsage } from "@/lib/storage/recent";

type QrMode = "url" | "wifi" | "whatsapp" | "phone";

function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }
  if (digits.startsWith("8801")) {
    return digits;
  }
  return digits;
}

export function QrGeneratorTool({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const [mode, setMode] = useState<QrMode>("url");

  // Input states
  const [urlText, setUrlText] = useState("https://chitrolab.com");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [waPhone, setWaPhone] = useState("01700000000");
  const [waMessage, setWaMessage] = useState("");
  const [phoneNum, setPhoneNum] = useState("+8801700000000");

  // Styling options
  const [fgColor, setFgColor] = useState("#18181b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState<512 | 1024 | 2048>(1024);
  const [errorLevel, setErrorLevel] = useState<"M" | "Q" | "H">("M");
  const [labelText, setLabelText] = useState("");

  // Generated outputs
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);

  const payload = useMemo(() => {
    switch (mode) {
      case "url":
        return urlText.trim() || "https://chitrolab.com";
      case "wifi": {
        const ssid = wifiSsid.replace(/([\\;,:"])/g, "\\$1");
        const pass = wifiPassword.replace(/([\\;,:"])/g, "\\$1");
        return `WIFI:T:${wifiSecurity};S:${ssid || "MyWiFi"};P:${wifiSecurity === "nopass" ? "" : pass};;`;
      }
      case "whatsapp": {
        const clean = normalizeBdPhone(waPhone);
        const msg = waMessage.trim()
          ? `?text=${encodeURIComponent(waMessage.trim())}`
          : "";
        return `https://wa.me/${clean || "8801700000000"}${msg}`;
      }
      case "phone":
        return `tel:${phoneNum.replace(/\s+/g, "")}`;
    }
  }, [mode, urlText, wifiSsid, wifiPassword, wifiSecurity, waPhone, waMessage, phoneNum]);

  useEffect(() => {
    let active = true;
    async function generate() {
      try {
        const opts = {
          width: 512,
          margin: 2,
          errorCorrectionLevel: errorLevel,
          color: { dark: fgColor, light: bgColor },
        };
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(payload, opts),
          QRCode.toString(payload, { ...opts, type: "svg" }),
        ]);
        if (!active) return;
        setPreviewUrl(dataUrl);
        setSvgMarkup(svg);
      } catch {
        // Ignore invalid intermediate input
      }
    }
    generate();
    return () => {
      active = false;
    };
  }, [payload, fgColor, bgColor, errorLevel]);

  async function downloadPng() {
    recordToolUsage("qr-code-generator", "qr-code-generator");
    const qrDataUrl = await QRCode.toDataURL(payload, {
      width: size,
      margin: 2,
      errorCorrectionLevel: errorLevel,
      color: { dark: fgColor, light: bgColor },
    });

    if (!labelText.trim()) {
      triggerDownload(qrDataUrl, `chitrolab-qr-${mode}.png`);
      return;
    }

    // Compose crisp label below QR on offscreen canvas
    const img = new Image();
    img.src = qrDataUrl;
    await new Promise((res) => {
      img.onload = res;
    });

    const footerHeight = Math.round(size * 0.14);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size + footerHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, size, size);

    ctx.fillStyle = fgColor;
    ctx.font = `700 ${Math.round(size * 0.052)}px "Hind Siliguri", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labelText.trim(), size / 2, size + footerHeight * 0.45, size - 48);

    const out = canvas.toDataURL("image/png");
    canvas.width = 0;
    canvas.height = 0;
    triggerDownload(out, `chitrolab-qr-${mode}.png`);
  }

  function downloadSvg() {
    if (!svgMarkup) return;
    recordToolUsage("qr-code-generator", "qr-code-generator");
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `chitrolab-qr-${mode}.svg`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyWhatsAppLink() {
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore
    }
  }

  const tabs: Array<{ key: QrMode; label: string; icon: React.ReactNode }> = [
    { key: "url", label: isBn ? "লিংক" : "URL / Text", icon: <Link2 className="w-4 h-4 shrink-0" /> },
    { key: "whatsapp", label: "WhatsApp", icon: <MessageCircle className="w-4 h-4 shrink-0" /> },
    { key: "wifi", label: "WiFi QR", icon: <Wifi className="w-4 h-4 shrink-0" /> },
    { key: "phone", label: isBn ? "ফোন" : "Phone", icon: <Phone className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Configuration */}
      <div className="lg:col-span-7 studio-card rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist">
          {tabs.map((tab) => {
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.key)}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0f766e] text-white"
                    : "bg-[#faf9f6] text-[#52525b] border border-[#e7e5e0] hover:bg-[#f3f1ec]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Form */}
        {mode === "url" && (
          <div>
            <label htmlFor="qr-url-input" className="block text-sm font-semibold text-[#18181b] mb-1.5">
              {isBn ? "ওয়েবসাইট লিংক, ফেসবুক পেজ বা টেক্সট" : "Website URL, Facebook Page, or Text"}
            </label>
            <textarea
              id="qr-url-input"
              rows={3}
              value={urlText}
              onChange={(e) => setUrlText(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
            />
          </div>
        )}

        {mode === "whatsapp" && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="qr-wa-phone" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                {isBn ? "WhatsApp নম্বর (বাংলাদেশ ০১... দিলে অটো +880 হবে)" : "WhatsApp Number (BD 01... auto-adds +880)"}
              </label>
              <input
                id="qr-wa-phone"
                type="tel"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="01712345678"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
              />
            </div>
            <div>
              <label htmlFor="qr-wa-msg" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                {isBn ? "প্রি-ফিল্ড মেসেজ (ঐচ্ছিক)" : "Pre-filled Message (Optional)"}
              </label>
              <input
                id="qr-wa-msg"
                type="text"
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                placeholder={isBn ? "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই..." : "Hello, I would like to order..."}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#e7e5e0] flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-[#52525b] truncate">{payload}</span>
              <button
                type="button"
                onClick={copyWhatsAppLink}
                className="btn-secondary px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#0f766e]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? (isBn ? "কপি" : "Copied") : (isBn ? "লিংক কপি" : "Copy Link")}</span>
              </button>
            </div>
          </div>
        )}

        {mode === "wifi" && (
          <div className="space-y-3.5">
            <div>
              <label htmlFor="qr-wifi-ssid" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                {isBn ? "WiFi নেটওয়ার্কের নাম (SSID)" : "WiFi Network Name (SSID)"}
              </label>
              <input
                id="qr-wifi-ssid"
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="MyShop_WiFi"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="qr-wifi-pass" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                  {isBn ? "পাসওয়ার্ড" : "Password"}
                </label>
                <input
                  id="qr-wifi-pass"
                  type="text"
                  disabled={wifiSecurity === "nopass"}
                  value={wifiPassword}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="********"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm disabled:opacity-50"
                />
              </div>
              <div>
                <label htmlFor="qr-wifi-sec" className="block text-sm font-semibold text-[#18181b] mb-1.5">
                  {isBn ? "সিকিউরিটি" : "Encryption"}
                </label>
                <select
                  id="qr-wifi-sec"
                  value={wifiSecurity}
                  onChange={(e) => setWifiSecurity(e.target.value as "WPA" | "WEP" | "nopass")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">{isBn ? "পাসওয়ার্ড নেই" : "No Password"}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {mode === "phone" && (
          <div>
            <label htmlFor="qr-phone-input" className="block text-sm font-semibold text-[#18181b] mb-1.5">
              {isBn ? "ফোন নম্বর" : "Phone Number"}
            </label>
            <input
              id="qr-phone-input"
              type="tel"
              value={phoneNum}
              onChange={(e) => setPhoneNum(e.target.value)}
              placeholder="+8801700000000"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
            />
          </div>
        )}

        {/* Style & Label Controls */}
        <div className="pt-4 border-t border-[#f3f1ec] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-4">
            <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
              <span>{isBn ? "QR রঙ" : "Foreground"}</span>
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-12 h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
              />
            </label>
            <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
              <span>{isBn ? "ব্যাকগ্রাউন্ড" : "Background"}</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-12 h-9 rounded-lg border border-[#d6d3cb] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
              <span>{isBn ? "PNG সাইজ" : "PNG Size"}</span>
              <select
                value={size}
                onChange={(e) => setSize(Number(e.target.value) as 512 | 1024 | 2048)}
                className="px-2.5 py-2 rounded-lg border border-[#d6d3cb] bg-white text-xs text-[#18181b]"
              >
                <option value={512}>512 × 512</option>
                <option value={1024}>1024 × 1024</option>
                <option value={2048}>2048 × 2048 (HD)</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#52525b] flex flex-col gap-1">
              <span>{isBn ? "এরর কারেকশন" : "Correction"}</span>
              <select
                value={errorLevel}
                onChange={(e) => setErrorLevel(e.target.value as "M" | "Q" | "H")}
                className="px-2.5 py-2 rounded-lg border border-[#d6d3cb] bg-white text-xs text-[#18181b]"
              >
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="qr-caption" className="block text-xs font-semibold text-[#52525b] mb-1">
              {isBn ? "নিচের ক্যাপশন (ঐচ্ছিক — PNG ডাউনলোডে যুক্ত হবে)" : "Bottom Caption (Optional — added to PNG)"}
            </label>
            <input
              id="qr-caption"
              type="text"
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              placeholder={isBn ? "যেমন: WiFi স্ক্যান করুন বা WhatsApp-এ যোগাযোগ করুন" : "e.g., Scan for WiFi or Chat on WhatsApp"}
              className="w-full px-3 py-2 rounded-xl bg-[#faf9f6] border border-[#d6d3cb] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Right: Live Preview & Export */}
      <div className="lg:col-span-5 studio-card rounded-2xl p-6 flex flex-col items-center text-center">
        <div
          className="p-4 rounded-2xl border border-[#e7e5e0] inline-flex flex-col items-center"
          style={{ backgroundColor: bgColor }}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Generated QR Code"
              className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
            />
          ) : (
            <div className="w-56 h-56 bg-[#f3f1ec] rounded-xl" />
          )}
          {labelText.trim() && (
            <p
              className="mt-2 text-sm font-bold max-w-[240px] truncate"
              style={{ color: fgColor }}
            >
              {labelText.trim()}
            </p>
          )}
        </div>

        <div className="mt-5 w-full grid grid-cols-2 gap-2.5">
          <button
            type="button"
            id="btn-download-qr-png"
            onClick={downloadPng}
            className="btn-primary py-2.5 px-4 rounded-xl text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            id="btn-download-qr-svg"
            onClick={downloadSvg}
            className="btn-secondary py-2.5 px-4 rounded-xl text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0f766e]" />
            <span>SVG (Vector)</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-[#71717a]">
          {isBn
            ? "স্ট্যাটিক QR কোড · কখনো মেয়াদ শেষ হয় না · ওয়াটারমার্ক নেই"
            : "Static QR code · Never expires · Zero watermark"}
        </p>
      </div>
    </div>
  );
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
