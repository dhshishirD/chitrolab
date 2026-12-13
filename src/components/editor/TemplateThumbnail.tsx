"use client";

import type { TemplateDocument } from "@/lib/editor/types";

function angleToCoords(angle = 180) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  const x1 = 100 - x2;
  const y1 = 100 - y2;
  return { x1: `${x1.toFixed(1)}%`, y1: `${y1.toFixed(1)}%`, x2: `${x2.toFixed(1)}%`, y2: `${y2.toFixed(1)}%` };
}

export function TemplateThumbnail({
  doc,
  className = "w-full h-full",
}: {
  doc: TemplateDocument;
  className?: string;
}) {
  if (doc.svgPoster) {
    return (
      <svg
        viewBox={doc.svgPoster.viewBox}
        className={className}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: doc.svgPoster.markup }}
      />
    );
  }

  const { width, height, background, gradient } = doc.canvas;
  const bgGradId = `bg-grad-${doc.id}`;
  const bgCoords = angleToCoords(gradient?.angle ?? 135);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {gradient && (
        <defs>
          <linearGradient id={bgGradId} x1={bgCoords.x1} y1={bgCoords.y1} x2={bgCoords.x2} y2={bgCoords.y2}>
            <stop offset="0%" stopColor={gradient.from} />
            <stop offset="100%" stopColor={gradient.to} />
          </linearGradient>
        </defs>
      )}
      <rect x={0} y={0} width={width} height={height} fill={gradient ? `url(#${bgGradId})` : background} />
      {doc.layers.map((layer) => {
        if (layer.type === "rect") {
          const gradId = `rgrad-${doc.id}-${layer.id}`;
          const coords = angleToCoords(layer.gradient?.angle ?? 180);
          const transforms: string[] = [];
          if (layer.rotation) transforms.push(`rotate(${layer.rotation} ${layer.x} ${layer.y})`);
          if (layer.skewX) transforms.push(`translate(${layer.x} ${layer.y}) skewX(${Math.round((Math.atan(layer.skewX) * 180) / Math.PI)}) translate(${-layer.x} ${-layer.y})`);
          return (
            <g key={layer.id} transform={transforms.length ? transforms.join(" ") : undefined}>
              {layer.gradient && (
                <defs>
                  <linearGradient id={gradId} x1={coords.x1} y1={coords.y1} x2={coords.x2} y2={coords.y2}>
                    <stop offset="0%" stopColor={layer.gradient.from} />
                    <stop offset="100%" stopColor={layer.gradient.to} />
                  </linearGradient>
                </defs>
              )}
              <rect
                x={layer.x}
                y={layer.y}
                width={layer.width}
                height={layer.height}
                rx={layer.cornerRadius ?? 0}
                fill={layer.gradient ? `url(#${gradId})` : layer.fill}
                stroke={layer.stroke}
                strokeWidth={layer.strokeWidth ?? 0}
                opacity={layer.opacity ?? 1}
                style={
                  layer.shadowColor
                    ? { filter: `drop-shadow(0px ${layer.shadowOffsetY ?? 4}px ${Math.round((layer.shadowBlur ?? 12) / 2)}px ${layer.shadowColor})` }
                    : undefined
                }
              />
            </g>
          );
        }

        if (layer.type === "path") {
          const gradId = `pgrad-${doc.id}-${layer.id}`;
          const coords = angleToCoords(layer.gradient?.angle ?? 180);
          return (
            <g key={layer.id} transform={`translate(${layer.x} ${layer.y})`}>
              {layer.gradient && (
                <defs>
                  <linearGradient id={gradId} x1={coords.x1} y1={coords.y1} x2={coords.x2} y2={coords.y2}>
                    <stop offset="0%" stopColor={layer.gradient.from} />
                    <stop offset="100%" stopColor={layer.gradient.to} />
                  </linearGradient>
                </defs>
              )}
              <path
                d={layer.data}
                fill={layer.gradient ? `url(#${gradId})` : layer.fill}
                stroke={layer.stroke}
                strokeWidth={layer.strokeWidth ?? 0}
                opacity={layer.opacity ?? 1}
              />
            </g>
          );
        }

        if (layer.type === "circle") {
          return (
            <circle
              key={layer.id}
              cx={layer.x}
              cy={layer.y}
              r={layer.radius}
              fill={layer.fill}
              stroke={layer.stroke}
              strokeWidth={layer.strokeWidth ?? 0}
              opacity={layer.opacity ?? 1}
            />
          );
        }

        if (layer.type === "image-slot") {
          const clipId = `clip-${doc.id}-${layer.id}`;
          const showFallbackRect = !(layer.transparentBg && layer.src);
          const isCircle = layer.maskShape === "circle";
          const rxVal = isCircle
            ? Math.min(layer.width, layer.height) / 2
            : layer.maskShape === "arch"
            ? Math.round(layer.width / 2)
            : layer.cornerRadius ?? 0;
          return (
            <g key={layer.id} transform={layer.rotation ? `rotate(${layer.rotation} ${layer.x} ${layer.y})` : undefined}>
              <defs>
                <clipPath id={clipId}>
                  <rect
                    x={layer.x}
                    y={layer.y}
                    width={layer.width}
                    height={layer.height}
                    rx={rxVal}
                  />
                </clipPath>
              </defs>
              {showFallbackRect && (
                <rect
                  x={layer.x}
                  y={layer.y}
                  width={layer.width}
                  height={layer.height}
                  rx={rxVal}
                  fill="#f2efe9"
                />
              )}
              {layer.src && (
                <image
                  href={layer.src}
                  x={layer.x}
                  y={layer.y}
                  width={layer.width}
                  height={layer.height}
                  preserveAspectRatio={
                    layer.fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"
                  }
                  clipPath={`url(#${clipId})`}
                />
              )}
              {layer.stroke && (layer.strokeWidth ?? 0) > 0 && (
                <rect
                  x={layer.x}
                  y={layer.y}
                  width={layer.width}
                  height={layer.height}
                  rx={layer.cornerRadius ?? 0}
                  fill="none"
                  stroke={layer.stroke}
                  strokeWidth={layer.strokeWidth}
                />
              )}
            </g>
          );
        }

        if (layer.type === "text") {
          const approxCharWidth = Math.max(8, layer.fontSize * 0.54);
          const maxChars = Math.max(10, Math.floor(layer.width / approxCharWidth));
          const wrappedLines: string[] = [];
          for (const rawLine of layer.text.split("\n")) {
            const words = rawLine.trim().split(/\s+/).filter(Boolean);
            if (words.length === 0) {
              wrappedLines.push("");
              continue;
            }
            let current = words[0];
            for (let w = 1; w < words.length; w++) {
              const candidate = `${current} ${words[w]}`;
              if (candidate.length <= maxChars) {
                current = candidate;
              } else {
                wrappedLines.push(current);
                current = words[w];
              }
            }
            wrappedLines.push(current);
          }
          const lines = wrappedLines.slice(0, 4);
          const lineHeight = layer.lineHeight ?? 1.28;
          const textClipId = `tclip-${doc.id}-${layer.id}`;
          const anchor =
            layer.align === "center"
              ? "middle"
              : layer.align === "right"
              ? "end"
              : "start";
          const tx =
            layer.align === "center"
              ? layer.x + layer.width / 2
              : layer.align === "right"
              ? layer.x + layer.width
              : layer.x;

          return (
            <g key={layer.id}>
              <defs>
                <clipPath id={textClipId}>
                  <rect
                    x={Math.max(0, layer.x - 4)}
                    y={Math.max(0, layer.y - 4)}
                    width={layer.width + 8}
                    height={Math.max(layer.fontSize * lineHeight * 4.4, layer.fontSize * 1.6)}
                  />
                </clipPath>
              </defs>
              <g clipPath={`url(#${textClipId})`}>
                {lines.map((line, i) => (
                  <text
                    key={i}
                    x={tx}
                    y={layer.y + layer.fontSize * 0.9 + i * layer.fontSize * lineHeight}
                    fontFamily={layer.fontFamily}
                    fontSize={layer.fontSize}
                    fontWeight={layer.fontWeight ?? 700}
                    fill={layer.fill}
                    stroke={layer.stroke}
                    strokeWidth={layer.strokeWidth ? layer.strokeWidth * 0.6 : 0}
                    paintOrder="stroke"
                    textAnchor={anchor}
                  >
                    {line}
                  </text>
                ))}
              </g>
            </g>
          );
        }

        if (layer.type === "sticker") {
          return (
            <text
              key={layer.id}
              x={layer.x}
              y={layer.y + layer.fontSize * 0.85}
              fontSize={layer.fontSize}
            >
              {layer.text}
            </text>
          );
        }

        return null;
      })}
    </svg>
  );
}
