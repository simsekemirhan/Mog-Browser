export interface MogElectronAPI {
  isElectron: true;
  platform: string;
  versions: {
    chrome: string;
    electron: string;
    node: string;
  };
  window: {
    minimize: () => Promise<void>;
    maximizeToggle: () => Promise<boolean>;
    close: () => Promise<void>;
    newWindow: (options?: { incognito?: boolean; url?: string }) => Promise<void>;
    toggleFullscreen: () => Promise<boolean>;
  };
  storage: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
    remove: (key: string) => Promise<void>;
    getAll: () => Promise<Record<string, string>>;
  };
  browser: {
    captureScreenshot: (fullPage?: boolean) => Promise<string>;
    openDevTools: (webContentsId?: number) => Promise<void>;
    downloadUrl: (url: string) => Promise<void>;
    pauseDownload: (id: string) => Promise<void>;
    resumeDownload: (id: string) => Promise<void>;
    cancelDownload: (id: string) => Promise<void>;
    openDownloadPath: (filePath: string) => Promise<void>;
    clearBrowsingData: (options: {
      cookies: boolean;
      cache: boolean;
      history: boolean;
    }) => Promise<void>;
    getMemoryUsage: () => Promise<{ rss: number; heapUsed: number; privateBytes: number }>;
    printPage: () => Promise<void>;
    savePage: () => Promise<string | null>;
    onDownloadUpdate: (callback: (payload: unknown) => void) => () => void;
    onWindowStateChange: (callback: (maximized: boolean) => void) => () => void;
  };
}

declare global {
  interface Window {
    mogElectron?: MogElectronAPI;
  }
}

export const isElectronEnv = (): boolean => {
  return typeof window !== 'undefined' && Boolean(window.mogElectron?.isElectron);
};

export async function loadPersistedJSON<T>(key: string, fallback: T, isGuest = false): Promise<T> {
  if (isGuest) return fallback;
  try {
    if (window.mogElectron?.storage) {
      const raw = await window.mogElectron.storage.get(key);
      if (raw) return JSON.parse(raw) as T;
    }
    const local = localStorage.getItem(`mog:${key}`);
    if (local) return JSON.parse(local) as T;
  } catch {
    // ignore parse errors
  }
  return fallback;
}

export async function savePersistedJSON<T>(key: string, value: T, isGuest = false): Promise<void> {
  if (isGuest) return;
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(`mog:${key}`, serialized);
    if (window.mogElectron?.storage) {
      await window.mogElectron.storage.set(key, serialized);
    }
  } catch {
    // ignore quota errors
  }
}

export async function clearAllPersistedData(): Promise<void> {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith('mog:')) keysToRemove.push(k);
  }
  for (const k of keysToRemove) {
    localStorage.removeItem(k);
    if (window.mogElectron?.storage) {
      await window.mogElectron.storage.remove(k.replace(/^mog:/, ''));
    }
  }
}

export function exportAllBrowserData(): string {
  const dump: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith('mog:')) {
      const raw = localStorage.getItem(k);
      if (raw) {
        try {
          dump[k] = JSON.parse(raw);
        } catch {
          dump[k] = raw;
        }
      }
    }
  }
  return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'MOG Browser', data: dump }, null, 2);
}

export function importAllBrowserData(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    const data = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    for (const [k, v] of Object.entries(data)) {
      const targetKey = k.startsWith('mog:') ? k : `mog:${k}`;
      localStorage.setItem(targetKey, typeof v === 'string' ? v : JSON.stringify(v));
    }
    return true;
  } catch {
    return false;
  }
}
