import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderOpen,
  History,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Star,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import {
  BookmarkItem,
  DownloadItem,
  HistoryItem,
  NoteItem,
  ScreenshotItem,
  Workspace,
} from '@/types/browser';
import { MogDynamicIcon } from './MogIcon';

export const BookmarksView: React.FC<{
  bookmarks: BookmarkItem[];
  onOpenUrl: (url: string) => void;
  onAddBookmark: (title: string, url: string, folder: string) => void;
  onDeleteBookmark: (id: string) => void;
}> = ({ bookmarks, onOpenUrl, onAddBookmark, onDeleteBookmark }) => {
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [folder, setFolder] = useState('Genel');

  const filtered = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase()) ||
      b.folder.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Star size={20} className="text-amber-400" />
            <h2 className="text-xl font-bold">Yer İmleri Yöneticisi</h2>
          </div>
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-[var(--mog-text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Yer imlerinde ara..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
            />
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim() || !url.trim()) return;
            onAddBookmark(title.trim(), url.startsWith('http') ? url.trim() : `https://${url.trim()}`, folder);
            setTitle('');
            setUrl('');
          }}
          className="mog-glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Başlık"
            className="px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
          />
          <input
            type="text"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="Klasör"
            className="px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
          />
          <button type="submit" className="mog-btn-primary rounded-xl font-semibold flex items-center justify-center gap-1.5 py-2">
            <Plus size={14} /> Yer İmi Ekle
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((bm) => (
            <div
              key={bm.id}
              className="mog-glass rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-[var(--mog-primary)]/50 transition-all"
            >
              <div onClick={() => onOpenUrl(bm.url)} className="min-w-0 flex-1 cursor-pointer">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold truncate">{bm.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-[var(--mog-text-muted)]">
                    {bm.folder}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--mog-text-muted)] truncate mt-0.5">{bm.url}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onOpenUrl(bm.url)}
                  className="p-2 rounded-xl hover:bg-white/10"
                  title="Aç"
                >
                  <ExternalLink size={14} />
                </button>
                <button
                  onClick={() => onDeleteBookmark(bm.id)}
                  className="p-2 rounded-xl hover:bg-rose-500/20 text-rose-400"
                  title="Sil"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const HistoryView: React.FC<{
  history: HistoryItem[];
  onOpenUrl: (url: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}> = ({ history, onOpenUrl, onDeleteItem, onClearAll }) => {
  const [query, setQuery] = useState('');
  const filtered = history.filter(
    (h) =>
      h.title.toLowerCase().includes(query.toLowerCase()) ||
      h.url.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <History size={20} className="text-[var(--mog-primary)]" />
            <h2 className="text-xl font-bold">Tarama Geçmişi</h2>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Geçmişte ara..."
              className="px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs"
            />
            <button
              onClick={onClearAll}
              className="px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold"
            >
              Geçmişi Temizle
            </button>
          </div>
        </div>

        <div className="mog-glass rounded-2xl divide-y divide-[var(--mog-border)]">
          {filtered.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 p-3.5 hover:bg-white/5">
              <div onClick={() => onOpenUrl(item.url)} className="min-w-0 flex-1 cursor-pointer">
                <div className="text-xs font-semibold truncate">{item.title}</div>
                <div className="text-[11px] text-[var(--mog-text-muted)] truncate">{item.url}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-[11px] text-[var(--mog-text-muted)]">
                <span>{new Date(item.visitedAt).toLocaleString('tr-TR')}</span>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400"
                  title="Kaldır"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="p-8 text-center text-xs text-[var(--mog-text-muted)]">
              Tarama geçmişi kaydı bulunamadı.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const DownloadsView: React.FC<{
  downloads: DownloadItem[];
  onStartDownload: (url: string) => void;
  onTogglePause: (id: string) => void;
  onCancel: (id: string) => void;
  onRemove: (id: string) => void;
}> = ({ downloads, onStartDownload, onTogglePause, onCancel, onRemove }) => {
  const [urlInput, setUrlInput] = useState('');

  const formatMB = (b: number) => `${(b / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Download size={20} className="text-[var(--mog-primary)]" />
            <h2 className="text-xl font-bold">Gelişmiş İndirme Yöneticisi</h2>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!urlInput.trim()) return;
            onStartDownload(urlInput.trim());
            setUrlInput('');
          }}
          className="mog-glass rounded-2xl p-4 flex flex-wrap gap-2.5 text-xs"
        >
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="İndirilecek dosya URL'sini yapıştırın (https://...)"
            className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
          />
          <button type="submit" className="px-4 py-2 rounded-xl mog-btn-primary font-semibold">
            İndirmeyi Başlat
          </button>
        </form>

        <div className="space-y-3">
          {downloads.map((dl) => {
            const pct = dl.totalBytes > 0 ? Math.round((dl.receivedBytes / dl.totalBytes) * 100) : 0;
            return (
              <div key={dl.id} className="mog-glass rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate">{dl.filename}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 text-emerald-300">
                        <ShieldCheck size={10} /> Güvenli Dosya
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--mog-text-muted)] truncate mt-0.5">
                      {dl.url}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {dl.state !== 'completed' && dl.state !== 'cancelled' && (
                      <>
                        <button
                          onClick={() => onTogglePause(dl.id)}
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
                          title={dl.state === 'paused' ? 'Devam Et' : 'Duraklat'}
                        >
                          {dl.state === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                        </button>
                        <button
                          onClick={() => onCancel(dl.id)}
                          className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                          title="İptal Et"
                        >
                          <X size={14} />
                        </button>
                      </>
                    )}
                    {dl.state === 'completed' && dl.savePath && window.mogElectron && (
                      <button
                        onClick={() => window.mogElectron?.browser.openDownloadPath(dl.savePath!)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
                        title="Klasörde Göster"
                      >
                        <FolderOpen size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => onRemove(dl.id)}
                      className="p-2 rounded-xl hover:bg-rose-500/20 text-rose-400"
                      title="Listeden Kaldır"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px]">
                  <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--mog-primary)] to-[var(--mog-accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono-code">
                    {formatMB(dl.receivedBytes)} / {formatMB(dl.totalBytes)} (%{pct})
                  </span>
                  <span className="text-[var(--mog-text-muted)]">
                    {dl.state === 'completed' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 size={12} /> Tamamlandı
                      </span>
                    ) : dl.state === 'paused' ? (
                      'Duraklatıldı'
                    ) : dl.state === 'cancelled' ? (
                      'İptal Edildi'
                    ) : (
                      'İndiriliyor...'
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const NotesView: React.FC<{
  notes: NoteItem[];
  onAddNote: (title: string, content: string) => void;
  onUpdateNote: (id: string, patch: Partial<NoteItem>) => void;
  onDeleteNote: (id: string) => void;
}> = ({ notes, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  return (
    <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2.5">
          <StickyNote size={20} className="text-[var(--mog-primary)]" />
          <h2 className="text-xl font-bold">MOG Notlar</h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim() && !newContent.trim()) return;
            onAddNote(newTitle.trim() || 'Başlıksız Not', newContent.trim());
            setNewTitle('');
            setNewContent('');
          }}
          className="mog-glass rounded-2xl p-4 space-y-3 text-xs"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Not başlığı..."
            className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-semibold"
          />
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Notunuzu yazın..."
            className="w-full h-24 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
          />
          <div className="flex justify-end">
            <button type="submit" className="px-4 py-2 rounded-xl mog-btn-primary font-semibold">
              Not Kaydet
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((n) => (
            <div key={n.id} className="mog-glass rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={n.title}
                  onChange={(e) => onUpdateNote(n.id, { title: e.target.value })}
                  className="bg-transparent font-bold text-sm focus:outline-none flex-1"
                />
                <button
                  onClick={() => onDeleteNote(n.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400"
                  title="Sil"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea
                value={n.content}
                onChange={(e) => onUpdateNote(n.id, { content: e.target.value })}
                className="w-full h-28 bg-black/20 rounded-xl p-2.5 text-xs border border-[var(--mog-border)] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ScreenshotsView: React.FC<{
  screenshots: ScreenshotItem[];
  onCaptureNow: (fullPage: boolean) => void;
  onDeleteScreenshot: (id: string) => void;
}> = ({ screenshots, onCaptureNow, onDeleteScreenshot }) => (
  <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Camera size={20} className="text-[var(--mog-primary)]" />
          <h2 className="text-xl font-bold">Ekran Görüntüleri Galerisi</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onCaptureNow(false)}
            className="px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
          >
            Görünür Alanı Yakala
          </button>
          <button
            onClick={() => onCaptureNow(true)}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
          >
            Tam Sayfa Yakala
          </button>
        </div>
      </div>

      {screenshots.length === 0 ? (
        <div className="mog-glass rounded-2xl p-10 text-center text-xs text-[var(--mog-text-muted)]">
          Henüz ekran görüntüsü alınmadı. Üst araç çubuğundaki kamera simgesini veya yukarıdaki butonları kullanabilirsiniz.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {screenshots.map((sc) => (
            <div key={sc.id} className="mog-glass rounded-2xl overflow-hidden">
              <img src={sc.dataUrl} alt={sc.title} className="w-full h-48 object-cover bg-black/40" />
              <div className="p-3.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{sc.title}</div>
                  <div className="text-[10px] text-[var(--mog-text-muted)]">
                    {new Date(sc.createdAt).toLocaleString('tr-TR')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <a
                    href={sc.dataUrl}
                    download={`mog-ekran-${sc.id}.png`}
                    className="px-3 py-1.5 rounded-lg mog-btn-primary font-semibold"
                  >
                    İndir
                  </a>
                  <button
                    onClick={() => onDeleteScreenshot(sc.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

export const WorkspacesView: React.FC<{
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onOpenUrl: (url: string) => void;
}> = ({ workspaces, activeWorkspaceId, onSelectWorkspace, onOpenUrl }) => (
  <div className="flex-1 h-full overflow-y-auto mog-scrollbar p-6 md:p-8 bg-[var(--mog-bg)]">
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="text-xl font-bold">Çalışma Alanları Merkezi</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workspaces.map((ws) => {
          const active = ws.id === activeWorkspaceId;
          return (
            <div
              key={ws.id}
              className={`mog-glass rounded-2xl p-5 space-y-3 border ${
                active ? 'border-[var(--mog-primary)] ring-1 ring-[var(--mog-primary)]/40' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: ws.color }}
                  >
                    <MogDynamicIcon name={ws.icon} size={18} />
                  </div>
                  <div>
                    <div className="font-bold text-sm">{ws.name}</div>
                    <div className="text-[11px] text-[var(--mog-text-muted)]">
                      {ws.description || 'Çalışma alanı'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-semibold text-[var(--mog-text-muted)] uppercase">
                  Sabit Siteler
                </div>
                {ws.pinnedUrls.length === 0 ? (
                  <p className="text-[11px] text-[var(--mog-text-muted)]">Sabit site yok</p>
                ) : (
                  ws.pinnedUrls.map((u) => (
                    <button
                      key={u}
                      onClick={() => onOpenUrl(u)}
                      className="block w-full text-left text-xs text-[var(--mog-accent)] hover:underline truncate"
                    >
                      {u}
                    </button>
                  ))
                )}
              </div>

              <button
                onClick={() => onSelectWorkspace(ws.id)}
                className={`w-full py-2 rounded-xl text-xs font-semibold ${
                  active ? 'mog-btn-primary' : 'bg-white/10 hover:bg-white/15'
                }`}
              >
                {active ? 'Aktif Çalışma Alanı' : 'Bu Alana Geç'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
