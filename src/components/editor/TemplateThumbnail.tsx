"use client";

import type { TemplateDocument } from "@/lib/editor/types";

export function TemplateThumbnail({
  doc,
  className = "w-full h-full",
}: {
  doc: TemplateDocument;
  className?: string;
}) {
  const { width, height, background } = doc.canvas;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <rect x={0} y={0} width={width} height={height} fill={background} />
      {doc.layers.map((layer) => {
        if (layer.type === "rect") {
          return (
            <rect
              key={layer.id}
              x={layer.x}
              y={layer.y}
              width={layer.width}
              height={layer.height}
              rx={layer.cornerRadius ?? 0}
              fill={layer.fill}
              stroke={layer.stroke}
              strokeWidth={layer.strokeWidth ?? 0}
              opacity={layer.opacity ?? 1}
            />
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
          return (
            <g key={layer.id}>
              <defs>
                <clipPath id={clipId}>
                  <rect
                    x={layer.x}
                    y={layer.y}
                    width={layer.width}
                    height={layer.height}
                    rx={layer.cornerRadius ?? 0}
                  />
                </clipPath>
              </defs>
              <rect
                x={layer.x}
                y={layer.y}
                width={layer.width}
                height={layer.height}
                rx={layer.cornerRadius ?? 0}
                fill="#f2efe9"
              />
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
