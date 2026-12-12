"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/i18n/types";
import { ComingSoonPanel } from "./ComingSoonPanel";

function ToolLoadingSkeleton() {
  return (
    <div className="studio-card rounded-2xl p-8 animate-pulse space-y-4">
      <div className="h-6 w-48 bg-[#f3f1ec] rounded-lg" />
      <div className="h-44 w-full bg-[#faf9f6] rounded-xl" />
    </div>
  );
}

const UnicodeBijoyTool = dynamic(
  () => import("./UnicodeBijoyTool").then((m) => m.UnicodeBijoyTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const QrGeneratorTool = dynamic(
  () => import("./QrGeneratorTool").then((m) => m.QrGeneratorTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const ImageCompressorTool = dynamic(
  () => import("./ImageCompressorTool").then((m) => m.ImageCompressorTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const PassportPhotoTool = dynamic(
  () => import("./PassportPhotoTool").then((m) => m.PassportPhotoTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const StudioWorkspace = dynamic(
  () => import("@/components/editor/StudioWorkspace").then((m) => m.StudioWorkspace),
  { loading: () => <ToolLoadingSkeleton /> }
);

const BackgroundRemoverTool = dynamic(
  () => import("./BackgroundRemoverTool").then((m) => m.BackgroundRemoverTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const CvMakerTool = dynamic(
  () => import("./CvMakerTool").then((m) => m.CvMakerTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const SignatureCleanerTool = dynamic(
  () => import("./SignatureCleanerTool").then((m) => m.SignatureCleanerTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const PdfMergeTool = dynamic(
  () => import("./PdfMergeTool").then((m) => m.PdfMergeTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const PdfSplitTool = dynamic(
  () => import("./PdfSplitTool").then((m) => m.PdfSplitTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

const ImageToPdfTool = dynamic(
  () => import("./ImageToPdfTool").then((m) => m.ImageToPdfTool),
  { loading: () => <ToolLoadingSkeleton /> }
);

import { PHOTOCARD_SUBCATEGORIES, PHOTOCARD_TEMPLATES } from "@/data/templates/photocards";
import { MEME_SUBCATEGORIES, MEME_TEMPLATES } from "@/data/templates/memes";
import { CORPORATE_SUBCATEGORIES, CORPORATE_TEMPLATES } from "@/data/templates/corporate";

export function ToolRenderer({
  toolId,
  locale,
}: {
  toolId: string;
  locale: Locale;
}) {
  switch (toolId) {
    case "unicode-to-bijoy":
      return <UnicodeBijoyTool locale={locale} />;
    case "qr-code-generator":
      return <QrGeneratorTool locale={locale} />;
    case "image-compressor":
      return <ImageCompressorTool locale={locale} />;
    case "passport-photo-size":
      return <PassportPhotoTool locale={locale} />;
    case "bangla-photocard-maker":
      return (
        <StudioWorkspace
          toolId="bangla-photocard-maker"
          toolSlug="bangla-photocard-maker"
          locale={locale}
          templates={PHOTOCARD_TEMPLATES}
          subcategories={PHOTOCARD_SUBCATEGORIES}
        />
      );
    case "bangla-meme-generator":
      return (
        <StudioWorkspace
          toolId="bangla-meme-generator"
          toolSlug="bangla-meme-generator"
          locale={locale}
          templates={MEME_TEMPLATES}
          subcategories={MEME_SUBCATEGORIES}
        />
      );
    case "corporate-branding":
      return (
        <StudioWorkspace
          toolId="corporate-branding"
          toolSlug="corporate-branding"
          locale={locale}
          templates={CORPORATE_TEMPLATES}
          subcategories={CORPORATE_SUBCATEGORIES}
        />
      );
    case "id-card-maker":
      return (
        <StudioWorkspace
          toolId="id-card-maker"
          toolSlug="id-card-maker"
          locale={locale}
          templates={[
            ...CORPORATE_TEMPLATES.filter((t) => t.id.startsWith("corp-id-") || t.id === "corp-event-pass"),
            ...CORPORATE_TEMPLATES.filter((t) => !t.id.startsWith("corp-id-") && t.id !== "corp-event-pass"),
          ]}
          subcategories={CORPORATE_SUBCATEGORIES}
        />
      );
    case "visiting-card-maker":
      return (
        <StudioWorkspace
          toolId="visiting-card-maker"
          toolSlug="visiting-card-maker"
          locale={locale}
          templates={[
            ...CORPORATE_TEMPLATES.filter((t) => t.id.startsWith("corp-bcard-") || t.id === "corp-digital-vcard-qr"),
            ...CORPORATE_TEMPLATES.filter((t) => !t.id.startsWith("corp-bcard-") && t.id !== "corp-digital-vcard-qr"),
          ]}
          subcategories={CORPORATE_SUBCATEGORIES}
        />
      );
    case "digital-business-card":
      return (
        <StudioWorkspace
          toolId="digital-business-card"
          toolSlug="digital-business-card"
          locale={locale}
          templates={[
            ...CORPORATE_TEMPLATES.filter((t) => t.id === "corp-digital-vcard-qr" || t.id.startsWith("corp-bcard-")),
            ...CORPORATE_TEMPLATES.filter((t) => t.id !== "corp-digital-vcard-qr" && !t.id.startsWith("corp-bcard-")),
          ]}
          subcategories={CORPORATE_SUBCATEGORIES}
        />
      );
    case "wedding-card-maker":
      return (
        <StudioWorkspace
          toolId="wedding-card-maker"
          toolSlug="wedding-card-maker"
          locale={locale}
          templates={[
            ...PHOTOCARD_TEMPLATES.filter((t) => t.id.startsWith("pc-wedding-")),
            ...PHOTOCARD_TEMPLATES.filter((t) => t.subcategory === "greeting" && !t.id.startsWith("pc-wedding-")),
          ]}
          subcategories={PHOTOCARD_SUBCATEGORIES}
        />
      );
    case "birthday-card-maker":
      return (
        <StudioWorkspace
          toolId="birthday-card-maker"
          toolSlug="birthday-card-maker"
          locale={locale}
          templates={[
            ...PHOTOCARD_TEMPLATES.filter((t) => t.id.includes("birthday") || t.id.includes("condolence") || t.subcategory === "greeting" || t.subcategory === "islamic"),
            ...PHOTOCARD_TEMPLATES.filter((t) => t.subcategory !== "greeting" && t.subcategory !== "islamic"),
          ]}
          subcategories={PHOTOCARD_SUBCATEGORIES}
        />
      );
    case "background-remover":
      return <BackgroundRemoverTool locale={locale} />;
    case "cv-maker":
      return <CvMakerTool locale={locale} />;
    case "signature-cleaner":
      return <SignatureCleanerTool locale={locale} />;
    case "pdf-merge":
      return <PdfMergeTool locale={locale} />;
    case "pdf-split":
      return <PdfSplitTool locale={locale} />;
    case "image-to-pdf":
      return <ImageToPdfTool locale={locale} />;
    default:
      return <ComingSoonPanel locale={locale} />;
  }
}
