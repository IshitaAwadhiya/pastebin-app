import { redis } from "./redis";
import { nanoid } from "nanoid";

export interface PasteRecord {
  content: string;
  createdAt: number; // ms since epoch
  ttlSeconds?: number;
  maxViews?: number;
}

const KEY_PREFIX = "paste:";
const VIEWS_PREFIX = "paste:views:";

function pasteKey(id: string) {
  return `${KEY_PREFIX}${id}`;
}

function viewsKey(id: string) {
  return `${VIEWS_PREFIX}${id}`;
}

export function generateId(): string {
  return nanoid(12);
}

export async function createPaste(
  content: string,
  ttlSeconds?: number,
  maxViews?: number
): Promise<{ id: string; record: PasteRecord }> {
  if (!redis) throw new Error("Persistence unavailable");
  const id = generateId();
  const record: PasteRecord = {
    content,
    createdAt: Date.now(),
    ...(ttlSeconds != null && { ttlSeconds }),
    ...(maxViews != null && { maxViews }),
  };
  await redis.set(pasteKey(id), JSON.stringify(record));
  return { id, record };
}

export async function getPaste(id: string): Promise<PasteRecord | null> {
  if (!redis) return null;
  const raw = await redis.get(pasteKey(id));
  if (raw == null || typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as PasteRecord;
  } catch {
    return null;
  }
}

export async function incrementViews(id: string): Promise<number> {
  if (!redis) return 0;
  const key = viewsKey(id);
  const n = await redis.incr(key);
  return n;
}

export async function getViewCount(id: string): Promise<number> {
  if (!redis) return 0;
  const raw = await redis.get(viewsKey(id));
  if (raw == null) return 0;
  return typeof raw === "string" ? parseInt(raw, 10) : Number(raw);
}

export function isExpired(
  record: PasteRecord,
  nowMs: number
): boolean {
  if (record.ttlSeconds == null) return false;
  const expiresAt = record.createdAt + record.ttlSeconds * 1000;
  return nowMs >= expiresAt;
}

export function getExpiresAt(record: PasteRecord): string | null {
  if (record.ttlSeconds == null) return null;
  const ms = record.createdAt + record.ttlSeconds * 1000;
  return new Date(ms).toISOString();
}
