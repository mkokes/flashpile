// Flashpile — localStorage adapter with safe JSON parse
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const PREFIX = "flashpile:v1:";

function key(name: string): string {
  return `${PREFIX}${name}`;
}

export function readJSON<T>(storage: StorageBackend, name: string, fallback: T): T {
  try {
    const raw = storage.getItem(key(name));
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(storage: StorageBackend, name: string, value: unknown): boolean {
  try {
    storage.setItem(key(name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(storage: StorageBackend, name: string): void {
  try {
    storage.removeItem(key(name));
  } catch {
    // best effort
  }
}

export function localStorageBackend(): StorageBackend {
  return {
    getItem: (k) => localStorage.getItem(k),
    setItem: (k, v) => localStorage.setItem(k, v),
    removeItem: (k) => localStorage.removeItem(k),
  };
}

export function memoryBackend(): StorageBackend {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}
