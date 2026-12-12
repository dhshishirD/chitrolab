import {
  Briefcase,
  Eraser,
  Files,
  FileText,
  IdCard,
  Images,
  Languages,
  LayoutTemplate,
  Minimize2,
  PenTool,
  QrCode,
  Scissors,
  SmilePlus,
} from "lucide-react";
import type { ToolDefinition } from "@/config/tools";

export function ToolIcon({
  name,
  className = "w-5 h-5",
}: {
  name: ToolDefinition["icon"];
  className?: string;
}) {
  switch (name) {
    case "briefcase":
      return <Briefcase className={className} />;
    case "layout-template":
      return <LayoutTemplate className={className} />;
    case "smile-plus":
      return <SmilePlus className={className} />;
    case "eraser":
      return <Eraser className={className} />;
    case "minimize-2":
      return <Minimize2 className={className} />;
    case "id-card":
      return <IdCard className={className} />;
    case "file-text":
      return <FileText className={className} />;
    case "languages":
      return <Languages className={className} />;
    case "qr-code":
      return <QrCode className={className} />;
    case "pen-tool":
      return <PenTool className={className} />;
    case "file-stack":
      return <Files className={className} />;
    case "scissors":
      return <Scissors className={className} />;
    case "images":
      return <Images className={className} />;
  }
}
