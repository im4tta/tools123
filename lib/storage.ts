"use client";

import { useCallback, useEffect, useState } from "react";

const PREFIX = "toolbox123:";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Fills in missing top-level keys from `initial` so a persisted state saved
 * under an older shape (before new fields were added) hydrates with its new
 * defaults instead of `undefined`.
 */
function mergeState<T>(persisted: T, initial: T): T {
  if (isPlainObject(persisted) && isPlainObject(initial)) {
    return { ...initial, ...persisted } as T;
  }
  return persisted;
}

/**
 * SSR-safe localStorage-backed state. Reads on mount (client only),
 * writes on every change, and stays in sync across tabs via the
 * `storage` event.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const fullKey = `${PREFIX}${key}`;
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Intentional one-time hydration read from localStorage after mount (SSR-safe).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(mergeState<T>(safeParse<T>(window.localStorage.getItem(fullKey), initial), initial));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === fullKey) {
        setValue(mergeState<T>(safeParse<T>(e.newValue, initial), initial));
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(fullKey, JSON.stringify(resolved));
        } catch {
          // storage full or unavailable — ignore, state still updates in-memory
        }
        return resolved;
      });
    },
    [fullKey]
  );

  const clear = useCallback(() => {
    window.localStorage.removeItem(fullKey);
    setValue(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  return { value, setValue: update, clear, hydrated } as const;
}

/** Plain read/write helpers for use outside React (event handlers, effects). */
export const storage = {
  get<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    return safeParse<T>(window.localStorage.getItem(`${PREFIX}${key}`), fallback);
  },
  set<T>(key: string, value: T) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
  },
  remove(key: string) {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(`${PREFIX}${key}`);
  },
  removeToolData(toolId: string) {
    if (typeof window === "undefined") return;
    const toolPrefix = `${PREFIX}${STORAGE_KEYS.toolState(toolId)}:`;
    const exactKey = `${PREFIX}${STORAGE_KEYS.toolState(toolId)}`;
    const keys = Object.keys(window.localStorage);
    for (const key of keys) {
      if (key === exactKey || key.startsWith(toolPrefix)) window.localStorage.removeItem(key);
    }
  },
  clearAll() {
    if (typeof window === "undefined") return;
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith(PREFIX)) window.localStorage.removeItem(key);
    }
  },
  /** Everything the app saved in this browser, as { key: rawStoredString }, for a backup download. */
  exportAll(): Record<string, string> {
    if (typeof window === "undefined") return {};
    const out: Record<string, string> = {};
    for (const key of Object.keys(window.localStorage).sort()) {
      if (key.startsWith(PREFIX)) out[key] = window.localStorage.getItem(key) ?? "";
    }
    return out;
  },
};

export const STORAGE_KEYS = {
  theme: "theme",
  favorites: "favorites",
  recents: "recents",
  viewpoint: "viewpoint",
  viewMode: "viewMode",
  language: "language",
  collections: "collections",
  workspace: "workspace",
  iconSound: "iconSound",
  toolState: (id: string) => `tool:${id}`,
} as const;

/** A named user-created collection of tool IDs (favorites remain the built-in collection). */
export interface ToolCollection {
  id: string;
  name: string;
  toolIds: string[];
}

export function createCollectionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `coll-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Add a tool to a collection (no-op if already present). */
export function addToolToCollection(collection: ToolCollection, toolId: string): ToolCollection {
  if (collection.toolIds.includes(toolId)) return collection;
  return { ...collection, toolIds: [...collection.toolIds, toolId] };
}

/** Remove a tool from a collection. */
export function removeToolFromCollection(collection: ToolCollection, toolId: string): ToolCollection {
  if (!collection.toolIds.includes(toolId)) return collection;
  return { ...collection, toolIds: collection.toolIds.filter((id) => id !== toolId) };
}

/**
 * Per-tool persisted state. Each tool keeps a single state object under its
 * own localStorage key (`toolbox123:tool:<id>`), so switching away and back
 * — or reloading the page entirely — restores exactly what was typed in.
 * Mirrors the useState(initial) signature so it's a drop-in replacement.
 */
export function useToolState<T>(id: string, initial: T) {
  const { value, setValue, clear } = useLocalStorage<T>(STORAGE_KEYS.toolState(id), initial);
  // Register this key so the page's "Saved on this device · Reset" note (ToolShell) knows what the tool keeps,
  // and can wipe it back to the tool's starting values.
  useEffect(() => {
    toolStateKeys.set(id, (toolStateKeys.get(id) ?? 0) + 1);
    notifyToolState();
    window.addEventListener(TOOL_STATE_RESET_EVENT, clear);
    return () => {
      const left = (toolStateKeys.get(id) ?? 1) - 1;
      if (left > 0) toolStateKeys.set(id, left);
      else toolStateKeys.delete(id);
      window.removeEventListener(TOOL_STATE_RESET_EVENT, clear);
      notifyToolState();
    };
  }, [id, clear]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue(next);
      notifyToolState();
    },
    [setValue]
  );
  return [value, set] as const;
}

/** Tool-state ids used by the tools on the current page (a count per id, since several hooks can share one). */
const toolStateKeys = new Map<string, number>();
const toolStateListeners = new Set<() => void>();
const TOOL_STATE_RESET_EVENT = "toolbox123:reset-tool-state";
function notifyToolState() {
  toolStateListeners.forEach((listener) => listener());
}

/** Whether any tool on this page has saved state in this browser. */
export function hasSavedToolState(): boolean {
  if (typeof window === "undefined") return false;
  for (const id of toolStateKeys.keys()) {
    if (window.localStorage.getItem(`${PREFIX}${STORAGE_KEYS.toolState(id)}`) !== null) return true;
  }
  return false;
}

/** Calls `listener` whenever a tool on this page registers, unregisters or changes its saved state. */
export function subscribeToolState(listener: () => void): () => void {
  toolStateListeners.add(listener);
  return () => {
    toolStateListeners.delete(listener);
  };
}

/** Clears every saved tool state on this page and puts each tool back to its starting values. */
export function resetToolState() {
  window.dispatchEvent(new Event(TOOL_STATE_RESET_EVENT));
  notifyToolState();
}

/**
 * Tool-state ids that hold secrets (passwords, signing keys, 2FA seeds, tokens, card numbers).
 * These are never written to localStorage: plaintext browser storage outlives the visit, is
 * readable by any script on the origin, and stays behind on shared computers. Every id passed
 * to useSensitiveToolState must be listed here so older saved copies are purged (see
 * purgeSensitiveToolState) — tests/storage-sensitive.test.mjs enforces this.
 */
export const SENSITIVE_TOOL_STATE_IDS = [
  "aes:passphrase",
  "aes:text",
  "card-masker",
  "hmac:secret",
  "jwt-decoder:token",
  "jwt-encoder:secret",
  "jwt-encoder:token",
  "luhn-validator:input",
  "password-generator:result",
  "password-strength:pw",
  "pwned:password",
  "random-bytes:result",
  "random-pin:pin",
  "totp:secret",
] as const;

export type SensitiveToolStateId = (typeof SENSITIVE_TOOL_STATE_IDS)[number];

/** Removes secrets that earlier versions persisted. Safe to call repeatedly. */
export function purgeSensitiveToolState() {
  if (typeof window === "undefined") return;
  try {
    for (const id of SENSITIVE_TOOL_STATE_IDS) window.localStorage.removeItem(`${PREFIX}${STORAGE_KEYS.toolState(id)}`);
  } catch {
    // storage unavailable — nothing persisted to purge
  }
}

/**
 * Drop-in replacement for useToolState for secret values: memory only, so the value is gone
 * when the user leaves the tool or reloads. Also removes any copy an older version saved.
 */
export function useSensitiveToolState<T>(id: SensitiveToolStateId, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      window.localStorage.removeItem(`${PREFIX}${STORAGE_KEYS.toolState(id)}`);
    } catch {
      // storage unavailable — nothing persisted to purge
    }
  }, [id]);
  return [value, setValue] as const;
}
