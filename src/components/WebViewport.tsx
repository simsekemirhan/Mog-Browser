import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  Code2,
  Copy,
  ExternalLink,
  FileDown,
  Globe,
  Languages,
  PictureInPicture2,
  Printer,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { BrowserTab } from '@/types/browser';
import { isElectronEnv } from '@/services/storage';

interface WebViewportProps {
  tab: BrowserTab;
  splitViewEnabled: boolean;
  splitUrl: string;
  readingMode: boolean;
  pipActive: boolean;
  findInPageOpen: boolean;
  translatedNotice: string | null;
  onChangeSplitUrl: (url: string) => void;
  onCloseSplitView: () => void;
  onClosePip: () => void;
  onCloseReadingMode: () => void;
  onCloseFindInPage: () => void;
  onClearTranslateNotice: () => void;
  onNavigate: (url: string) => void;
  onTitleUpdate: (tabId: string, title: string) => void;
  onOpenDevTools: () => void;
  onTakeScreenshot: () => void;
  onSavePage: () => void;
  onPrintPage: () => void;
  onNotify: (msg: string) => void;
}

export const WebViewport: React.FC<WebViewportProps> = ({
  tab,
  splitViewEnabled,
  splitUrl,
  readingMode,
  pipActive,
  findInPageOpen,
  translatedNotice,
  onChangeSplitUrl,
  onCloseSplitView,
  onClosePip,
  onCloseReadingMode,
  onCloseFindInPage,
  onClearTranslateNotice,
  onNavigate,
  onTitleUpdate,
  onOpenDevTools,
  onTakeScreenshot,
  onSavePage,
  onPrintPage,
  onNotify,
}) => {
  const [splitInput, setSplitInput] = useState(splitUrl);
  const [findQuery, setFindQuery] = useState('');
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [iframeFallback, setIframeFallback] = useState(false);
  const webviewRef = useRef<HTMLElement | null>(null);
  const inElectron = isElectronEnv();

  useEffect(() => {
    setIframeFallback(false);
  }, [tab.url]);

  useEffect(() => {
    const close = () => setContextMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  useEffect(() => {
    const el = webviewRef.current as
      | (HTMLElement & {
          addEventListener: (ev: string, cb: (e: Event & { title?: string; url?: string }) => void) => void;
        })
      | null;
    if (!inElectron || !el) return;

    const handleTitle = (e: Event & { title?: string }) => {
      if (e.title) onTitleUpdate(tab.id, e.title);
    };
    el.addEventListener('page-title-updated', handleTitle);
  }, [inElectron, tab.id, tab.url, onTitleUpdate]);

  const renderFrame = (url: string, label: string, primary = true) => {
    if (inElectron && primary) {
      return React.createElement('webview', {
        ref: webviewRef,
        src: url,
        className: 'w-full h-full bg-white',
        allowpopups: 'true',
      });
    }

    return (
      <div className="relative w-full h-full flex flex-col bg-white">
        {/* Top subtle preview banner for sites blocking iframes in web mode */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 text-slate-200 text-[11px] border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Globe size={12} className="text-violet-400 shrink-0" />
            <span className="truncate font-medium">{label}: {url}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIframeFallback((v) => !v)}
              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20"
            >
              {iframeFallback ? 'Canlı Çerçeveyi Göster' : 'Alternatif Görünüm'}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-600 hover:bg-violet-500 text-white"
            >
              <ExternalLink size={11} /> Dış Pencerede Aç
            </a>
          </div>
        </div>

        {!iframeFallback ? (
          <iframe
            src={url}
            title={label}
            style={{
              transform: `scale(${tab.zoom / 100})`,
              transformOrigin: 'top left',
              width: `${10000 / tab.zoom}%`,
              height: `${10000 / tab.zoom}%`,
            }}
            className="flex-1 w-full border-0 bg-white"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#090714] text-slate-100 p-6">
            <div className="max-w-md mog-glass rounded-2xl p-6 text-center space-y-3">
              <AlertTriangle size={28} className="mx-auto text-amber-400" />
              <h3 className="text-sm font-bold">Site Çerçeve Koruması (X-Frame-Options)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bazı web siteleri web tarayıcısı içindeki iframe yerleştirmelerini güvenlik politikası gereği engeller.
                MOG Browser masaüstü (.exe / Electron) sürümünde Chromium WebContents motoru sayesinde tüm siteler doğrudan açılır.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
                >
                  <ExternalLink size={13} /> Yeni Pencerede Aç
                </a>
                <button
                  onClick={() => setIframeFallback(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-xs"
                >
                  <RefreshCw size={13} /> Tekrar Dene
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="relative flex-1 h-full flex overflow-hidden bg-[var(--mog-bg)]"
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Find in Page Bar */}
      {findInPageOpen && (
        <div className="absolute top-3 right-5 z-40 flex items-center gap-2 mog-glass rounded-xl px-3 py-2 text-xs shadow-2xl">
          <Search size={13} className="text-[var(--mog-accent)]" />
          <input
            type="text"
            autoFocus
            value={findQuery}
            onChange={(e) => setFindQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && findQuery) {
                (window as unknown as { find?: (q: string) => boolean }).find?.(findQuery);
              }
            }}
            placeholder="Sayfada bul..."
            className="w-48 bg-transparent focus:outline-none"
          />
          <button
            onClick={() => (window as unknown as { find?: (q: string) => boolean }).find?.(findQuery)}
            className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20"
          >
            Bul
          </button>
          <button onClick={onCloseFindInPage} className="p-0.5 hover:bg-white/10 rounded">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Translation Notice */}
      {translatedNotice && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 mog-glass rounded-xl px-4 py-2 text-xs border border-[var(--mog-primary)]/50">
          <Languages size={14} className="text-[var(--mog-accent)]" />
          <span>{translatedNotice}</span>
          <a
            href={`https://translate.google.com/translate?sl=auto&tl=tr&u=${encodeURIComponent(tab.url)}`}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1 rounded-lg mog-btn-primary font-semibold"
          >
            Google Çeviri ile Aç
          </a>
          <button onClick={onClearTranslateNotice} className="p-0.5 hover:bg-white/10 rounded">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Primary Viewport (or Reading Mode) */}
      <div className="flex-1 h-full flex flex-col overflow-hidden">
        {readingMode ? (
          <div className="flex-1 overflow-y-auto mog-scrollbar p-8 bg-[var(--mog-bg)]">
            <div className="max-w-2xl mx-auto mog-glass rounded-3xl p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--mog-border)] pb-3">
                <div className="flex items-center gap-2 text-xs text-[var(--mog-accent)] font-semibold">
                  <BookOpen size={15} /> Okuma Modu Etkin
                </div>
                <button
                  onClick={onCloseReadingMode}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs"
                >
                  Normal Görünüme Dön
                </button>
              </div>
              <h1 className="text-2xl font-bold">{tab.title}</h1>
              <div className="text-xs text-[var(--mog-text-muted)]">{tab.url}</div>
              <p className="text-sm leading-7 text-[var(--mog-text)]">
                Dikkat dağıtıcı öğeler, yan reklamlar ve karmaşık menüler gizlendi. Odaklanmış okuma deneyimi için
                sayfa düzeni sadeleştirildi.
              </p>
              <button
                onClick={() => onNavigate(tab.url)}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--mog-accent)] hover:underline"
              >
                <ExternalLink size={13} /> Orijinal sayfayı yenile
              </button>
            </div>
          </div>
        ) : (
          renderFrame(tab.url, tab.title)
        )}
      </div>

      {/* Split View Second Pane */}
      {splitViewEnabled && (
        <div className="w-1/2 h-full flex flex-col border-l-2 border-[var(--mog-primary)]">
          <div className="h-9 flex items-center gap-2 px-2.5 bg-[var(--mog-surface)] border-b border-[var(--mog-border)]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = splitInput.startsWith('http') ? splitInput : `https://${splitInput}`;
                onChangeSplitUrl(target);
              }}
              className="flex-1 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={splitInput}
                onChange={(e) => setSplitInput(e.target.value)}
                placeholder="İkinci site URL'si..."
                className="flex-1 px-2.5 py-1 rounded-lg bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none"
              />
              <button type="submit" className="px-2.5 py-1 rounded-lg mog-btn-primary text-xs font-semibold">
                Git
              </button>
            </form>
            <button
              onClick={onCloseSplitView}
              title="Yan Yana Görünümü Kapat"
              className="p-1 rounded-lg hover:bg-white/10"
            >
              <X size={14} />
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            {renderFrame(splitUrl, 'Yan Panel', false)}
          </div>
        </div>
      )}

      {/* Picture-in-Picture Floating Window */}
      {pipActive && (
        <div className="fixed bottom-12 right-6 z-50 w-80 h-52 mog-glass rounded-2xl overflow-hidden shadow-2xl border border-[var(--mog-primary)]/60 flex flex-col">
          <div className="h-8 flex items-center justify-between px-3 bg-black/40 border-b border-[var(--mog-border)] text-[11px]">
            <div className="flex items-center gap-1.5 font-semibold truncate">
              <PictureInPicture2 size={12} className="text-[var(--mog-accent)]" />
              <span className="truncate">Resim İçinde Resim · {tab.title}</span>
            </div>
            <button onClick={onClosePip} className="p-0.5 hover:bg-white/10 rounded">
              <X size={12} />
            </button>
          </div>
          <iframe src={tab.url} title="PiP" className="flex-1 w-full border-0 bg-white" />
        </div>
      )}

      {/* Custom Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: Math.min(contextMenu.y, window.innerHeight - 260), left: Math.min(contextMenu.x, window.innerWidth - 220) }}
          className="fixed z-50 w-52 mog-glass rounded-2xl p-1.5 text-xs shadow-2xl space-y-0.5"
        >
          <button
            onClick={() => {
              navigator.clipboard.writeText(tab.url);
              onNotify('Bağlantı adresi kopyalandı');
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 text-left"
          >
            <Copy size={13} /> Bağlantıyı Kopyala
          </button>
          <button
            onClick={() => {
              onTakeScreenshot();
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 text-left"
          >
            <Camera size={13} /> Ekran Görüntüsü Al
          </button>
          <button
            onClick={() => {
              onSavePage();
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 text-left"
          >
            <FileDown size={13} /> Sayfayı Kaydet
          </button>
          <button
            onClick={() => {
              onPrintPage();
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 text-left"
          >
            <Printer size={13} /> Yazdır
          </button>
          <div className="my-1 border-t border-[var(--mog-border)]" />
          <button
            onClick={() => {
              onOpenDevTools();
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 text-left text-[var(--mog-accent)] font-semibold"
          >
            <Code2 size={13} /> Öğeyi İncele (DevCenter)
          </button>
        </div>
      )}
    </div>
  );
};
