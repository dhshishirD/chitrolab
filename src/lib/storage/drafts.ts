import { openDB, type IDBPDatabase } from "idb";
import type { LocalProjectDraft } from "@/lib/editor/types";

const DB_NAME = "chitrolab-studio-db";
const STORE_NAME = "drafts";
const DB_VERSION = 1;
const MAX_DRAFTS = 16;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> | null {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt");
        }
      },
    });
  }
  return dbPromise;
}

export async function saveDraft(draft: LocalProjectDraft): Promise<void> {
  const promise = getDb();
  if (!promise) return;
  try {
    const db = await promise;
    await db.put(STORE_NAME, draft);

    // Prune oldest drafts beyond MAX_DRAFTS
    const all = (await db.getAllFromIndex(STORE_NAME, "updatedAt")) as LocalProjectDraft[];
    if (all.length > MAX_DRAFTS) {
      const toRemove = all.slice(0, all.length - MAX_DRAFTS);
      const tx = db.transaction(STORE_NAME, "readwrite");
      for (const old of toRemove) {
        await tx.store.delete(old.id);
      }
      await tx.done;
    }
  } catch {
    // Ignore IndexedDB quota/private-mode errors
  }
}

export async function listDrafts(toolId?: string): Promise<LocalProjectDraft[]> {
  const promise = getDb();
  if (!promise) return [];
  try {
    const db = await promise;
    const all = (await db.getAllFromIndex(STORE_NAME, "updatedAt")) as LocalProjectDraft[];
    const sorted = [...all].reverse();
    return toolId ? sorted.filter((d) => d.toolId === toolId) : sorted;
  } catch {
    return [];
  }
}

export async function deleteDraft(id: string): Promise<void> {
  const promise = getDb();
  if (!promise) return;
  try {
    const db = await promise;
    await db.delete(STORE_NAME, id);
  } catch {
    // Ignore
  }
}
