import { app, BrowserWindow, ipcMain, session, shell, dialog, webContents } from 'electron';
import path from 'path';
import fs from 'fs';
import { MogDatabase } from './database';

let db: MogDatabase | null = null;
const windows = new Set<BrowserWindow>();
const activeDownloads = new Map<string, Electron.DownloadItem>();

const isDev = !app.isPackaged;

function createMogWindow(options?: { incognito?: boolean; url?: string }): BrowserWindow {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 620,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#080612',
    icon: path.join(__dirname, '../build/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webviewTag: true,
      spellcheck: true,
      partition: options?.incognito ? `incognito-${Date.now()}` : 'persist:mog-main',
    },
  });

  windows.add(win);

  win.on('maximize', () => win.webContents.send('mog:window-maximized', true));
  win.on('unmaximize', () => win.webContents.send('mog:window-maximized', false));
  win.on('closed', () => windows.delete(win));

  if (isDev) {
    const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
    const targetUrl = options?.incognito ? `${devUrl}?incognito=1` : devUrl;
    win.loadURL(targetUrl);
  } else {
    const indexPath = path.join(__dirname, '../dist/index.html');
    win.loadFile(indexPath, {
      query: options?.incognito ? { incognito: '1' } : undefined,
    });
  }

  return win;
}

function setupSecurityAndDownloads(): void {
  const mainSession = session.fromPartition('persist:mog-main');

  mainSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    const safePermissions = ['clipboard-read', 'clipboard-sanitized-write', 'fullscreen'];
    callback(safePermissions.includes(permission));
  });

  mainSession.on('will-download', (_event, item) => {
    const id = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const downloadsDir = app.getPath('downloads');
    const filename = item.getFilename();
    const savePath = path.join(downloadsDir, filename);

    item.setSavePath(savePath);
    activeDownloads.set(id, item);

    const broadcast = (state: string) => {
      const payload = {
        id,
        filename,
        url: item.getURL(),
        savePath: item.getSavePath(),
        totalBytes: item.getTotalBytes(),
        receivedBytes: item.getReceivedBytes(),
        state,
        mimeType: item.getMimeType(),
        startedAt: Date.now(),
      };
      db?.upsertDownload({
        id: payload.id,
        filename: payload.filename,
        url: payload.url,
        savePath: payload.savePath,
        totalBytes: payload.totalBytes,
        receivedBytes: payload.receivedBytes,
        state: payload.state,
        mimeType: payload.mimeType,
        startedAt: payload.startedAt,
        completedAt: state === 'completed' ? Date.now() : undefined,
      });
      for (const win of windows) {
        if (!win.isDestroyed()) {
          win.webContents.send('mog:download-update', payload);
        }
      }
    };

    broadcast('progressing');

    item.on('updated', (_e, state) => {
      if (state === 'interrupted') {
        broadcast('interrupted');
      } else if (state === 'progressing') {
        broadcast(item.isPaused() ? 'paused' : 'progressing');
      }
    });

    item.once('done', (_e, state) => {
      activeDownloads.delete(id);
      broadcast(state);
    });
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle('mog:window-minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });

  ipcMain.handle('mog:window-maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    if (win.isMaximized()) {
      win.unmaximize();
      return false;
    }
    win.maximize();
    return true;
  });

  ipcMain.handle('mog:window-close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
  });

  ipcMain.handle('mog:window-new', (_event, options) => {
    createMogWindow(options);
  });

  ipcMain.handle('mog:window-fullscreen', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    const next = !win.isFullScreen();
    win.setFullScreen(next);
    return next;
  });

  ipcMain.handle('mog:db-get', (_event, key: string) => {
    return db?.getKV(key) ?? null;
  });

  ipcMain.handle('mog:db-set', (_event, key: string, value: string) => {
    db?.setKV(key, value);
  });

  ipcMain.handle('mog:db-delete', (_event, key: string) => {
    db?.deleteKV(key);
  });

  ipcMain.handle('mog:db-all', () => {
    return db?.getAllKV() ?? {};
  });

  ipcMain.handle('mog:capture-screenshot', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return '';
    const image = await win.webContents.capturePage();
    return image.toDataURL();
  });

  ipcMain.handle('mog:open-devtools', (event, targetWebContentsId?: number) => {
    if (targetWebContentsId) {
      const target = webContents.fromId(targetWebContentsId);
      target?.openDevTools({ mode: 'detach' });
      return;
    }
    event.sender.openDevTools({ mode: 'detach' });
  });

  ipcMain.handle('mog:download-url', (event, url: string) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.webContents.downloadURL(url);
  });

  ipcMain.handle('mog:download-pause', (_event, id: string) => {
    activeDownloads.get(id)?.pause();
  });

  ipcMain.handle('mog:download-resume', (_event, id: string) => {
    const item = activeDownloads.get(id);
    if (item && item.canResume()) item.resume();
  });

  ipcMain.handle('mog:download-cancel', (_event, id: string) => {
    activeDownloads.get(id)?.cancel();
    activeDownloads.delete(id);
  });

  ipcMain.handle('mog:download-open-path', (_event, filePath: string) => {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
    }
  });

  ipcMain.handle('mog:clear-browsing-data', async (_event, options) => {
    const mainSession = session.fromPartition('persist:mog-main');
    if (options.cache) await mainSession.clearCache();
    if (options.cookies) {
      await mainSession.clearStorageData({ storages: ['cookies', 'localstorage'] });
    }
    if (options.history) db?.clearHistory();
  });

  ipcMain.handle('mog:memory-usage', () => {
    const mem = process.memoryUsage();
    return {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
      privateBytes: Math.round(mem.external / 1024 / 1024),
    };
  });

  ipcMain.handle('mog:print-page', (event) => {
    event.sender.print({ silent: false, printBackground: true });
  });

  ipcMain.handle('mog:save-page', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return null;
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: 'Sayfayı Kaydet',
      defaultPath: 'sayfa.html',
      filters: [{ name: 'HTML Dosyası', extensions: ['html', 'htm'] }],
    });
    if (canceled || !filePath) return null;
    await win.webContents.savePage(filePath, 'HTMLComplete');
    return filePath;
  });
}

app.whenReady().then(() => {
  db = new MogDatabase(app.getPath('userData'));
  setupSecurityAndDownloads();
  registerIpcHandlers();
  createMogWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMogWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    db?.close();
    app.quit();
  }
});
