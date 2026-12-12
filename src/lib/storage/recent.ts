"use client";

export interface RecentToolUsage {
  toolId: string;
  slug: string;
  timestamp: number;
  note?: string;
}

const STORAGE_KEY = "chitrolab_recent_tools_v1";
const MAX_ITEMS = 6;

export function recordToolUsage(toolId: string, slug: string, note?: string): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecentTools();
    const filtered = existing.filter((item) => item.toolId !== toolId);
    const updated: RecentToolUsage[] = [
      { toolId, slug, timestamp: Date.now(), note },
      ...filtered,
    ].slice(0, MAX_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore private mode / quota errors cleanly
  }
}

export function getRecentTools(): RecentToolUsage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentToolUsage =>
        item && typeof item.toolId === "string" && typeof item.slug === "string"
    );
  } catch {
    return [];
  }
}
