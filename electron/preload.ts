import { contextBridge, ipcRenderer } from 'electron';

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

const api: MogElectronAPI = {
  isElectron: true,
  platform: process.platform,
  versions: {
    chrome: process.versions.chrome,
    electron: process.versions.electron,
    node: process.versions.node,
  },
  window: {
    minimize: () => ipcRenderer.invoke('mog:window-minimize'),
    maximizeToggle: () => ipcRenderer.invoke('mog:window-maximize'),
    close: () => ipcRenderer.invoke('mog:window-close'),
    newWindow: (options) => ipcRenderer.invoke('mog:window-new', options),
    toggleFullscreen: () => ipcRenderer.invoke('mog:window-fullscreen'),
  },
  storage: {
    get: (key) => ipcRenderer.invoke('mog:db-get', key),
    set: (key, value) => ipcRenderer.invoke('mog:db-set', key, value),
    remove: (key) => ipcRenderer.invoke('mog:db-delete', key),
    getAll: () => ipcRenderer.invoke('mog:db-all'),
  },
  browser: {
    captureScreenshot: (fullPage) => ipcRenderer.invoke('mog:capture-screenshot', fullPage),
    openDevTools: (webContentsId) => ipcRenderer.invoke('mog:open-devtools', webContentsId),
    downloadUrl: (url) => ipcRenderer.invoke('mog:download-url', url),
    pauseDownload: (id) => ipcRenderer.invoke('mog:download-pause', id),
    resumeDownload: (id) => ipcRenderer.invoke('mog:download-resume', id),
    cancelDownload: (id) => ipcRenderer.invoke('mog:download-cancel', id),
    openDownloadPath: (filePath) => ipcRenderer.invoke('mog:download-open-path', filePath),
    clearBrowsingData: (options) => ipcRenderer.invoke('mog:clear-browsing-data', options),
    getMemoryUsage: () => ipcRenderer.invoke('mog:memory-usage'),
    printPage: () => ipcRenderer.invoke('mog:print-page'),
    savePage: () => ipcRenderer.invoke('mog:save-page'),
    onDownloadUpdate: (callback) => {
      const listener = (_event: Electron.IpcRendererEvent, payload: unknown) => callback(payload);
      ipcRenderer.on('mog:download-update', listener);
      return () => ipcRenderer.removeListener('mog:download-update', listener);
    },
    onWindowStateChange: (callback) => {
      const listener = (_event: Electron.IpcRendererEvent, maximized: boolean) => callback(maximized);
      ipcRenderer.on('mog:window-maximized', listener);
      return () => ipcRenderer.removeListener('mog:window-maximized', listener);
    },
  },
};

contextBridge.exposeInMainWorld('mogElectron', api);
