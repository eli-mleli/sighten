/**
 * Follow storage. The interface is what the UI depends on; swap `localFollows`
 * for an API-backed store once accounts exist.
 */
export interface FollowStore {
  subscribe(listener: () => void): () => void;
  /** Must return the same reference until something changes. */
  read(): FollowMap;
  follow(slug: string): void;
  unfollow(slug: string): void;
}

/** person slug -> ISO time followed */
export type FollowMap = Readonly<Record<string, string>>;

const KEY = "sighten.follows.v1";
export const EMPTY: FollowMap = Object.freeze({});

let cachedRaw: string | null = null;
let cached: FollowMap = EMPTY;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): FollowMap {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cached; // Storage blocked: follows last for this visit only.
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    cached = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as FollowMap) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: FollowMap) {
  cached = next;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(KEY, raw);
    cachedRaw = raw;
  } catch {
    /* Keep the in-memory copy. */
  }
  emit();
}

export const localFollows: FollowStore = {
  subscribe(listener) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  },
  read,
  follow: (slug) => write({ ...read(), [slug]: new Date().toISOString() }),
  unfollow: (slug) => write(Object.fromEntries(Object.entries(read()).filter(([key]) => key !== slug))),
};
