import type { LocalizedText } from "@/i18n/types";

export type CanvasCategory = "photocard" | "meme";

export interface BaseLayer {
  id: string;
  x: number;
  y: number;
  rotation?: number;
  skewX?: number;
  skewY?: number;
  opacity?: number;
  locked?: boolean;
  bindingKey?: string;
  colorToken?: string;
  strokeToken?: string;
}

export interface GradientFill {
  from: string;
  to: string;
  angle?: number;
}

export interface ColorTheme {
  id: string;
  label: LocalizedText;
  swatches: string[];
  tokens: Record<string, string>;
}

export interface RectLayer extends BaseLayer {
  type: "rect";
  width: number;
  height: number;
  fill: string;
  gradient?: GradientFill;
  gradientTokens?: { from: string; to: string };
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetY?: number;
}

export interface PathLayer extends BaseLayer {
  type: "path";
  data: string;
  fill: string;
  gradient?: GradientFill;
  gradientTokens?: { from: string; to: string };
  stroke?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetY?: number;
}

export interface CircleLayer extends BaseLayer {
  type: "circle";
  radius: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface TextLayer extends BaseLayer {
  type: "text";
  width: number;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight?: 400 | 500 | 600 | 700 | 800;
  fill: string;
  gradient?: GradientFill;
  gradientTokens?: { from: string; to: string };
  stroke?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetY?: number;
  backgroundColor?: string;
  backgroundToken?: string;
  backgroundPadding?: number;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  autoFit?: boolean;
  maxHeight?: number;
}

export type ImageMaskShape = "rect" | "circle" | "arch";

export interface ImageSlotLayer extends BaseLayer {
  type: "image-slot";
  width: number;
  height: number;
  fit: "cover" | "contain";
  cornerRadius?: number;
  maskShape?: ImageMaskShape;
  imageScale?: number;
  imageOffsetX?: number;
  imageOffsetY?: number;
  flipX?: boolean;
  bottomFade?: boolean;
  bottomFadeColor?: string;
  transparentBg?: boolean;
  placeholderLabel: LocalizedText;
  src?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface StickerLayer extends BaseLayer {
  type: "sticker";
  text: string;
  fontSize: number;
}

export interface IconLayer extends BaseLayer {
  type: "icon";
  src: string;
  label?: string;
  width: number;
  height: number;
  tint?: string;
}

export type CanvasLayer =
  | RectLayer
  | PathLayer
  | CircleLayer
  | TextLayer
  | ImageSlotLayer
  | StickerLayer
  | IconLayer;

export interface TemplateDocument {
  id: string;
  version: 1;
  category: CanvasCategory;
  subcategory: string;
  tags: string[];
  name: LocalizedText;
  canvas: {
    width: number;
    height: number;
    background: string;
    backgroundToken?: string;
    gradient?: GradientFill;
    gradientTokens?: { from: string; to: string };
  };
  colorThemes?: ColorTheme[];
  activeThemeId?: string;
  svgPoster?: {
    viewBox: string;
    headlineFont: string;
    idPrefix: string;
    markup: string;
  };
  safety: {
    requiresDisclaimer: boolean;
    allowSatireBadge: boolean;
    defaultSatireBadge: boolean;
  };
  layers: CanvasLayer[];
}

export interface LocalProjectDraft {
  id: string;
  toolId: string;
  templateId: string;
  title: string;
  updatedAt: number;
  thumbnailDataUrl: string;
  document: TemplateDocument;
  syncStatus?: "local" | "synced";
}
