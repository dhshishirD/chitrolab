"use client";

import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Path,
  Rect,
  Stage,
  Text,
  Transformer,
} from "react-konva";
import type {
  CanvasLayer,
  ImageSlotLayer,
  TemplateDocument,
  TextLayer,
} from "@/lib/editor/types";
import type { Locale } from "@/i18n/types";

interface CanvasStageViewProps {
  doc: TemplateDocument;
  locale: Locale;
  selectedId: string | null;
  satireBadge: boolean;
  stageRef: React.RefObject<Konva.Stage | null>;
  onSelect: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<CanvasLayer>) => void;
  onSlotUploadRequest: (slotId: string) => void;
}

function useLoadedImage(src?: string): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      setImg(null);
      return;
    }
    let active = true;
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (active) setImg(image);
    };
    image.onerror = () => {
      if (active) setImg(null);
    };
    image.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  return img;
}

function ImageSlotNode({
  layer,
  locale,
  onSelect,
  onChange,
  onRequestUpload,
}: {
  layer: ImageSlotLayer;
  locale: Locale;
  onSelect: () => void;
  onChange: (patch: Partial<ImageSlotLayer>) => void;
  onRequestUpload: () => void;
}) {
  const img = useLoadedImage(layer.src);
  const radius = layer.cornerRadius ?? 0;
  const maskShape = layer.maskShape ?? "rect";
  const zoom = Math.max(0.5, layer.imageScale ?? 1);
  const offX = layer.imageOffsetX ?? 0;
  const offY = layer.imageOffsetY ?? 0;
  const flipX = Boolean(layer.flipX);

  let drawX = 0;
  let drawY = 0;
  let drawW = layer.width;
  let drawH = layer.height;

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const baseScale =
      layer.fit === "cover"
        ? Math.max(layer.width / img.naturalWidth, layer.height / img.naturalHeight)
        : Math.min(layer.width / img.naturalWidth, layer.height / img.naturalHeight);
    const scale = baseScale * zoom;
    drawW = img.naturalWidth * scale;
    drawH = img.naturalHeight * scale;
    drawX = (layer.width - drawW) / 2 + offX;
    drawY = (layer.height - drawH) / 2 + offY;
  }

  const clipPath = (ctx: Konva.Context) => {
    ctx.beginPath();
    if (maskShape === "circle") {
      const r = Math.min(layer.width, layer.height) / 2;
      ctx.arc(layer.width / 2, layer.height / 2, r, 0, Math.PI * 2);
    } else if (maskShape === "arch") {
      const rx = layer.width / 2;
      const ry = Math.min(layer.width / 2, layer.height * 0.45);
      ctx.moveTo(0, layer.height);
      ctx.lineTo(0, ry);
      ctx.ellipse(rx, ry, rx, ry, 0, Math.PI, 0, false);
      ctx.lineTo(layer.width, layer.height);
    } else {
      ctx.roundRect(0, 0, layer.width, layer.height, radius);
    }
    ctx.closePath();
  };

  return (
    <Group
      id={layer.id}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      rotation={layer.rotation ?? 0}
      opacity={layer.opacity ?? 1}
      draggable={!layer.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDblClick={onRequestUpload}
      onDblTap={onRequestUpload}
      onDragEnd={(e) => {
        onChange({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: Math.max(40, Math.round(layer.width * scaleX)),
          height: Math.max(40, Math.round(layer.height * scaleY)),
          rotation: Math.round(node.rotation()),
        });
      }}
    >
      <Group clipFunc={clipPath}>
        {!(img && layer.transparentBg) && (
          <Rect
            x={0}
            y={0}
            width={layer.width}
            height={layer.height}
            fill={img ? "#18181b" : "#f3f1ec"}
          />
        )}
        {img ? (
          <KonvaImage
            image={img}
            x={flipX ? drawX + drawW : drawX}
            y={drawY}
            width={drawW}
            height={drawH}
            scaleX={flipX ? -1 : 1}
          />
        ) : (
          <>
            <Rect
              x={8}
              y={8}
              width={Math.max(10, layer.width - 16)}
              height={Math.max(10, layer.height - 16)}
              stroke="#a8a29e"
              strokeWidth={3}
              dash={[14, 10]}
              cornerRadius={
                maskShape === "circle"
                  ? Math.min(layer.width, layer.height) / 2
                  : Math.max(0, radius - 4)
              }
            />
            <Text
              x={8}
              y={layer.width < 150 ? layer.height / 2 - 18 : layer.height / 2 - 26}
              width={Math.max(30, layer.width - 16)}
              text={
                layer.width < 150
                  ? `📷\n${layer.placeholderLabel[locale]}`
                  : `📷 ${layer.placeholderLabel[locale]}\n${
                      locale === "bn" ? "(ডাবল-ট্যাপ বা নিচে ছবি বাটনে ক্লিক করুন)" : "(Double-tap or click Upload below)"
                    }`
              }
              fontFamily="Hind Siliguri"
              fontSize={layer.width < 150 ? 15 : Math.max(16, Math.min(28, Math.round(layer.width * 0.045)))}
              fill="#52525b"
              align="center"
              lineHeight={1.3}
            />
          </>
        )}
        {layer.bottomFade && (
          <Rect
            x={0}
            y={Math.round(layer.height * 0.68)}
            width={layer.width}
            height={Math.round(layer.height * 0.34)}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: 0, y: Math.round(layer.height * 0.34) }}
            fillLinearGradientColorStops={[
              0,
              "rgba(0,0,0,0)",
              1,
              layer.bottomFadeColor ?? "rgba(15,23,42,0.92)",
            ]}
            listening={false}
          />
        )}
      </Group>
      {layer.stroke && (layer.strokeWidth ?? 0) > 0 && maskShape === "circle" && (
        <Circle
          x={layer.width / 2}
          y={layer.height / 2}
          radius={Math.min(layer.width, layer.height) / 2}
          stroke={layer.stroke}
          strokeWidth={layer.strokeWidth}
          listening={false}
        />
      )}
      {layer.stroke && (layer.strokeWidth ?? 0) > 0 && maskShape !== "circle" && (
        <Rect
          x={0}
          y={0}
          width={layer.width}
          height={layer.height}
          stroke={layer.stroke}
          strokeWidth={layer.strokeWidth}
          cornerRadius={maskShape === "arch" ? Math.round(layer.width / 2) : radius}
          listening={false}
        />
      )}
    </Group>
  );
}

function fitFontSize(
  text: string,
  fontFamily: string,
  baseSize: number,
  weight: number,
  boxWidth: number,
  lineHeight: number,
  maxHeight?: number
): number {
  if (!maxHeight || typeof document === "undefined") return baseSize;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return baseSize;
  let size = baseSize;
  const minSize = Math.max(14, Math.round(baseSize * 0.48));
  while (size > minSize) {
    ctx.font = `${weight} ${size}px "${fontFamily}", sans-serif`;
    const paragraphs = text.split("\n");
    let lines = 0;
    for (const p of paragraphs) {
      const words = p.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines += 1;
        continue;
      }
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = `${cur} ${words[i]}`;
        if (ctx.measureText(test).width <= boxWidth) {
          cur = test;
        } else {
          lines += 1;
          cur = words[i];
        }
      }
      lines += 1;
    }
    const totalH = lines * size * lineHeight;
    if (totalH <= maxHeight) break;
    size -= 2;
  }
  return size;
}

function TextLayerNode({
  layer,
  onSelect,
  onChange,
}: {
  layer: TextLayer;
  onSelect: () => void;
  onChange: (patch: Partial<TextLayer>) => void;
}) {
  const pad = layer.backgroundPadding ?? 14;
  const lh = layer.lineHeight ?? 1.28;
  const effectiveFontSize = layer.autoFit
    ? fitFontSize(
        layer.text,
        layer.fontFamily,
        layer.fontSize,
        layer.fontWeight ?? 700,
        layer.width,
        lh,
        layer.maxHeight
      )
    : layer.fontSize;
  const lineCount = Math.max(1, layer.text.split("\n").length);
  const estHeight = Math.max(
    effectiveFontSize * lh * lineCount + pad * 2,
    effectiveFontSize + pad * 2
  );

  const tg = layer.gradient;
  const textFillProps = tg
    ? (() => {
        const rad = (((tg.angle ?? 180) - 90) * Math.PI) / 180;
        const cx = layer.width / 2;
        const cy = estHeight / 2;
        const dx = Math.cos(rad) * (layer.width / 2);
        const dy = Math.sin(rad) * (estHeight / 2);
        return {
          fillLinearGradientStartPoint: { x: cx - dx, y: cy - dy },
          fillLinearGradientEndPoint: { x: cx + dx, y: cy + dy },
          fillLinearGradientColorStops: [0, tg.from, 1, tg.to],
        };
      })()
    : { fill: layer.fill };

  return (
    <Group
      id={layer.id}
      x={layer.x}
      y={layer.y}
      rotation={layer.rotation ?? 0}
      skewX={layer.skewX ?? 0}
      skewY={layer.skewY ?? 0}
      opacity={layer.opacity ?? 1}
      draggable={!layer.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        node.scaleX(1);
        node.scaleY(1);
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: Math.max(80, Math.round(layer.width * scaleX)),
          rotation: Math.round(node.rotation()),
        });
      }}
    >
      {layer.backgroundColor && (
        <Rect
          x={-pad / 2}
          y={-pad / 2}
          width={layer.width + pad}
          height={estHeight}
          fill={layer.backgroundColor}
          cornerRadius={12}
        />
      )}
      <Text
        x={0}
        y={0}
        width={layer.width}
        text={layer.text}
        fontFamily={layer.fontFamily}
        fontSize={effectiveFontSize}
        fontStyle={String(layer.fontWeight ?? 700)}
        {...textFillProps}
        stroke={layer.stroke}
        strokeWidth={layer.strokeWidth ?? 0}
        fillAfterStrokeEnabled={true}
        shadowColor={layer.shadowColor}
        shadowBlur={layer.shadowBlur ?? 0}
        shadowOpacity={layer.shadowColor ? 0.65 : 0}
        align={layer.align ?? "left"}
        lineHeight={lh}
        wrap="word"
        letterSpacing={0}
      />
    </Group>
  );
}

export function CanvasStageView({
  doc,
  locale,
  selectedId,
  satireBadge,
  stageRef,
  onSelect,
  onUpdateLayer,
  onSlotUploadRequest,
}: CanvasStageViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const [stageScale, setStageScale] = useState(0.42);
  const [fontTick, setFontTick] = useState(0);

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let active = true;
    document.fonts.ready.then(() => {
      if (active) {
        setFontTick((t) => t + 1);
        stageRef.current?.batchDraw();
      }
    });
    return () => {
      active = false;
    };
  }, [doc.id, stageRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function recalc() {
      if (!el) return;
      const availW = Math.max(240, el.clientWidth - 40);
      const maxPreviewH = 540;
      const scaleW = availW / doc.canvas.width;
      const scaleH = maxPreviewH / doc.canvas.height;
      setStageScale(Math.min(scaleW, scaleH, 1));
    }

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc.canvas.width, doc.canvas.height]);

  useEffect(() => {
    const tr = trRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    if (!selectedId) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }

    const node = stage.findOne(`#${selectedId}`);
    const layerMeta = doc.layers.find((l) => l.id === selectedId);
    if (node && !layerMeta?.locked) {
      tr.nodes([node]);
    } else {
      tr.nodes([]);
    }
    tr.getLayer()?.batchDraw();
  }, [selectedId, doc.layers, stageRef]);

  const displayW = Math.round(doc.canvas.width * stageScale);
  const displayH = Math.round(doc.canvas.height * stageScale);

  return (
    <div
      ref={containerRef}
      className="w-full flex items-center justify-center bg-[#f3f1ec] border border-[#e7e5e0] rounded-2xl p-2 sm:p-4 overflow-hidden"
    >
      <div
        className="shadow-md rounded-lg overflow-hidden bg-white"
        style={{ width: displayW, height: displayH }}
      >
        <Stage
          ref={stageRef}
          width={displayW}
          height={displayH}
          scaleX={stageScale}
          scaleY={stageScale}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage() || e.target.name() === "canvas-bg") {
              onSelect(null);
            }
          }}
          onTouchStart={(e) => {
            if (e.target === e.target.getStage() || e.target.name() === "canvas-bg") {
              onSelect(null);
            }
          }}
        >
          <Layer>
            {/* Background */}
            {(() => {
              const g = doc.canvas.gradient;
              if (!g) {
                return (
                  <Rect
                    name="canvas-bg"
                    x={0}
                    y={0}
                    width={doc.canvas.width}
                    height={doc.canvas.height}
                    fill={doc.canvas.background}
                  />
                );
              }
              const rad = (((g.angle ?? 135) - 90) * Math.PI) / 180;
              const cx = doc.canvas.width / 2;
              const cy = doc.canvas.height / 2;
              const dx = Math.cos(rad) * (doc.canvas.width / 2);
              const dy = Math.sin(rad) * (doc.canvas.height / 2);
              return (
                <Rect
                  name="canvas-bg"
                  x={0}
                  y={0}
                  width={doc.canvas.width}
                  height={doc.canvas.height}
                  fillLinearGradientStartPoint={{ x: cx - dx, y: cy - dy }}
                  fillLinearGradientEndPoint={{ x: cx + dx, y: cy + dy }}
                  fillLinearGradientColorStops={[0, g.from, 1, g.to]}
                />
              );
            })()}

            {/* Dynamic Layers */}
            {doc.layers.map((layer) => {
              if (layer.type === "rect") {
                const g = layer.gradient;
                const gradProps = g
                  ? (() => {
                      const rad = (((g.angle ?? 180) - 90) * Math.PI) / 180;
                      const cx = layer.width / 2;
                      const cy = layer.height / 2;
                      const dx = Math.cos(rad) * (layer.width / 2);
                      const dy = Math.sin(rad) * (layer.height / 2);
                      return {
                        fillLinearGradientStartPoint: { x: cx - dx, y: cy - dy },
                        fillLinearGradientEndPoint: { x: cx + dx, y: cy + dy },
                        fillLinearGradientColorStops: [0, g.from, 1, g.to],
                      };
                    })()
                  : { fill: layer.fill };
                return (
                  <Rect
                    key={layer.id}
                    id={layer.id}
                    x={layer.x}
                    y={layer.y}
                    width={layer.width}
                    height={layer.height}
                    {...gradProps}
                    stroke={layer.stroke}
                    strokeWidth={layer.strokeWidth}
                    cornerRadius={layer.cornerRadius ?? 0}
                    shadowColor={layer.shadowColor}
                    shadowBlur={layer.shadowBlur ?? 0}
                    shadowOffsetY={layer.shadowOffsetY ?? 0}
                    shadowOpacity={layer.shadowColor ? 0.45 : 0}
                    rotation={layer.rotation ?? 0}
                    skewX={layer.skewX ?? 0}
                    skewY={layer.skewY ?? 0}
                    opacity={layer.opacity ?? 1}
                    draggable={!layer.locked}
                    onClick={() => onSelect(layer.id)}
                    onTap={() => onSelect(layer.id)}
                    onDragEnd={(e) =>
                      onUpdateLayer(layer.id, {
                        x: Math.round(e.target.x()),
                        y: Math.round(e.target.y()),
                      })
                    }
                    onTransformEnd={(e) => {
                      const n = e.target;
                      const sx = n.scaleX();
                      const sy = n.scaleY();
                      n.scaleX(1);
                      n.scaleY(1);
                      onUpdateLayer(layer.id, {
                        x: Math.round(n.x()),
                        y: Math.round(n.y()),
                        width: Math.max(12, Math.round(layer.width * sx)),
                        height: Math.max(12, Math.round(layer.height * sy)),
                        rotation: Math.round(n.rotation()),
                      });
                    }}
                  />
                );
              }

              if (layer.type === "path") {
                const g = layer.gradient;
                const gradProps = g
                  ? (() => {
                      const rad = (((g.angle ?? 180) - 90) * Math.PI) / 180;
                      const cx = doc.canvas.width / 2;
                      const cy = 200;
                      const dx = Math.cos(rad) * (doc.canvas.width / 2);
                      const dy = Math.sin(rad) * 200;
                      return {
                        fillLinearGradientStartPoint: { x: cx - dx, y: cy - dy },
                        fillLinearGradientEndPoint: { x: cx + dx, y: cy + dy },
                        fillLinearGradientColorStops: [0, g.from, 1, g.to],
                      };
                    })()
                  : { fill: layer.fill };
                return (
                  <Path
                    key={layer.id}
                    id={layer.id}
                    x={layer.x}
                    y={layer.y}
                    data={layer.data}
                    {...gradProps}
                    stroke={layer.stroke}
                    strokeWidth={layer.strokeWidth}
                    shadowColor={layer.shadowColor}
                    shadowBlur={layer.shadowBlur ?? 0}
                    shadowOffsetY={layer.shadowOffsetY ?? 0}
                    shadowOpacity={layer.shadowColor ? 0.45 : 0}
                    rotation={layer.rotation ?? 0}
                    skewX={layer.skewX ?? 0}
                    skewY={layer.skewY ?? 0}
                    opacity={layer.opacity ?? 1}
                    draggable={!layer.locked}
                    onClick={() => onSelect(layer.id)}
                    onTap={() => onSelect(layer.id)}
                    onDragEnd={(e) =>
                      onUpdateLayer(layer.id, {
                        x: Math.round(e.target.x()),
                        y: Math.round(e.target.y()),
                      })
                    }
                  />
                );
              }

              if (layer.type === "circle") {
                return (
                  <Circle
                    key={layer.id}
                    id={layer.id}
                    x={layer.x}
                    y={layer.y}
                    radius={layer.radius}
                    fill={layer.fill}
                    stroke={layer.stroke}
                    strokeWidth={layer.strokeWidth}
                    opacity={layer.opacity ?? 1}
                    draggable={!layer.locked}
                    onClick={() => onSelect(layer.id)}
                    onTap={() => onSelect(layer.id)}
                    onDragEnd={(e) =>
                      onUpdateLayer(layer.id, {
                        x: Math.round(e.target.x()),
                        y: Math.round(e.target.y()),
                      })
                    }
                    onTransformEnd={(e) => {
                      const n = e.target;
                      const sx = n.scaleX();
                      n.scaleX(1);
                      n.scaleY(1);
                      onUpdateLayer(layer.id, {
                        x: Math.round(n.x()),
                        y: Math.round(n.y()),
                        radius: Math.max(10, Math.round(layer.radius * sx)),
                      });
                    }}
                  />
                );
              }

              if (layer.type === "image-slot") {
                return (
                  <ImageSlotNode
                    key={layer.id}
                    layer={layer}
                    locale={locale}
                    onSelect={() => onSelect(layer.id)}
                    onChange={(patch) => onUpdateLayer(layer.id, patch)}
                    onRequestUpload={() => onSlotUploadRequest(layer.id)}
                  />
                );
              }

              if (layer.type === "text") {
                return (
                  <TextLayerNode
                    key={layer.id}
                    layer={layer}
                    onSelect={() => onSelect(layer.id)}
                    onChange={(patch) => onUpdateLayer(layer.id, patch)}
                  />
                );
              }

              if (layer.type === "sticker") {
                return (
                  <Text
                    key={layer.id}
                    id={layer.id}
                    x={layer.x}
                    y={layer.y}
                    text={layer.text}
                    fontSize={layer.fontSize}
                    rotation={layer.rotation ?? 0}
                    draggable={!layer.locked}
                    onClick={() => onSelect(layer.id)}
                    onTap={() => onSelect(layer.id)}
                    onDragEnd={(e) =>
                      onUpdateLayer(layer.id, {
                        x: Math.round(e.target.x()),
                        y: Math.round(e.target.y()),
                      })
                    }
                    onTransformEnd={(e) => {
                      const n = e.target;
                      const sx = n.scaleX();
                      n.scaleX(1);
                      n.scaleY(1);
                      onUpdateLayer(layer.id, {
                        x: Math.round(n.x()),
                        y: Math.round(n.y()),
                        fontSize: Math.max(24, Math.round(layer.fontSize * sx)),
                        rotation: Math.round(n.rotation()),
                      });
                    }}
                  />
                );
              }

              return null;
            })}

            {/* Optional Responsible-Use Satire / Sample Badge */}
            {satireBadge && (
              <Group x={24} y={24} listening={false}>
                <Rect
                  x={0}
                  y={0}
                  width={220}
                  height={44}
                  fill="rgba(24,24,27,0.82)"
                  cornerRadius={22}
                />
                <Text
                  x={0}
                  y={10}
                  width={220}
                  text={locale === "bn" ? "ব্যঙ্গ / নমুনা" : "SATIRE / SAMPLE"}
                  fontFamily="Hind Siliguri"
                  fontSize={22}
                  fontStyle="700"
                  fill="#fef08a"
                  align="center"
                />
              </Group>
            )}

            <Transformer
              ref={trRef}
              rotateEnabled={true}
              anchorSize={10}
              borderStroke="#0f766e"
              anchorStroke="#0f766e"
              anchorFill="#ffffff"
              boundBoxFunc={(oldBox, newBox) => {
                if (newBox.width < 24 || newBox.height < 24) return oldBox;
                return newBox;
              }}
            />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
