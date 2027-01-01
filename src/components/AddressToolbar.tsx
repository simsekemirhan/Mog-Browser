import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Code2,
  Columns2,
  Download,
  Eye,
  FileDown,
  Home,
  Languages,
  Lock,
  MoreVertical,
  PictureInPicture2,
  Printer,
  RotateCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BookmarkItem,
  BrowserTab,
  HistoryItem,
  SearchEngine,
  UserProfile,
} from '@/types/browser';

interface AddressToolbarProps {
  activeTab: BrowserTab;
  searchEngines: SearchEngine[];
  defaultEngineId: string;
  bookmarks: BookmarkItem[];
  history: HistoryItem[];
  profiles: UserProfile[];
  activeProfile: UserProfile;
  activeDownloadCount: number;
  splitViewEnabled: boolean;
  readingMode: boolean;
  focusMode: boolean;
  pipActive: boolean;
  toolbarOrder: string[];
  trackerProtection: boolean;
  onNavigate: (input: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onHome: () => void;
  onToggleBookmark: () => void;
  onToggleSplitView: () => void;
  onTogglePip: () => void;
  onTakeScreenshot: (fullPage?: boolean) => void;
  onOpenDevCenter: () => void;
  onOpenDownloads: () => void;
  onToggleReadingMode: () => void;
  onTranslatePage: () => void;
  onToggleFocusMode: () => void;
  onOpenFindInPage: () => void;
  onZoomChange: (delta: number) => void;
  onSelectProfile: (profileId: string) => void;
  onNewWindow: (incognito: boolean) => void;
  onPrintPage: () => void;
  onSavePage: () => void;
  onOpenSettings: () => void;
}

export const AddressToolbar: React.FC<AddressToolbarProps> = ({
  activeTab,
  searchEngines,
  defaultEngineId,
  bookmarks,
  history,
  profiles,
  activeProfile,
  activeDownloadCount,
  splitViewEnabled,
  readingMode,
  focusMode,
  pipActive,
  toolbarOrder,
  trackerProtection,
  onNavigate,
  onBack,
  onForward,
  onReload,
  onHome,
  onToggleBookmark,
  onToggleSplitView,
  onTogglePip,
  onTakeScreenshot,
  onOpenDevCenter,
  onOpenDownloads,
  onToggleReadingMode,
  onTranslatePage,
  onToggleFocusMode,
  onOpenFindInPage,
  onZoomChange,
  onSelectProfile,
  onNewWindow,
  onPrintPage,
  onSavePage,
  onOpenSettings,
}) => {
  const [addressInput, setAddressInput] = useState(
    activeTab.url.startsWith('mog://dashboard') ? '' : activeTab.url
  );
  const [focused, setFocused] = useState(false);
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(false);

  React.useEffect(() => {
    if (!focused) {
      setAddressInput(activeTab.url === 'mog://dashboard' ? '' : activeTab.url);
    }
  }, [activeTab.id, activeTab.url, focused]);

  const isBookmarked = bookmarks.some((b) => b.url === activeTab.url);
  const isHttps = activeTab.url.startsWith('https://');
  const isInternal = activeTab.url.startsWith('mog://');
  const activeEngine = searchEngines.find((e) => e.id === defaultEngineId) || searchEngines[0];

  const suggestions = useMemo(() => {
    const q = addressInput.trim().toLowerCase();
    if (!q || !focused) return [];
    const matchedBookmarks = bookmarks
      .filter((b) => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q))
      .slice(0, 3)
      .map((b) => ({ type: 'Yer İmi', title: b.title, url: b.url }));

    const matchedHistory = history
      .filter((h) => h.title.toLowerCase().includes(q) || h.url.toLowerCase().includes(q))
      .slice(0, 4)
      .map((h) => ({ type: 'Geçmiş', title: h.title, url: h.url }));

    const combined = [...matchedBookmarks, ...matchedHistory];
    const unique = combined.filter(
      (item, idx, arr) => arr.findIndex((x) => x.url === item.url) === idx
    );
    return unique.slice(0, 6);
  }, [addressInput, focused, bookmarks, history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) return;
    setFocused(false);
    onNavigate(addressInput.trim());
  };

  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.historyStack.length - 1;

  const actionButtonMap: Record<string, React.ReactNode> = {
    split: (
      <button
        key="split"
        onClick={onToggleSplitView}
        title="İki Siteyi Yan Yana Görüntüle"
        className={`p-1.5 rounded-lg transition-colors ${
          splitViewEnabled
            ? 'bg-[var(--mog-primary)]/25 text-[var(--mog-primary)]'
            : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10'
        }`}
      >
        <Columns2 size={16} />
      </button>
    ),
    pip: (
      <button
        key="pip"
        onClick={onTogglePip}
        title="Resim İçinde Resim"
        className={`p-1.5 rounded-lg transition-colors ${
          pipActive
            ? 'bg-[var(--mog-primary)]/25 text-[var(--mog-primary)]'
            : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10'
        }`}
      >
        <PictureInPicture2 size={16} />
      </button>
    ),
    screenshot: (
      <button
        key="screenshot"
        onClick={() => onTakeScreenshot(false)}
        title="Ekran Görüntüsü Al"
        className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors"
      >
        <Camera size={16} />
      </button>
    ),
    devcenter: (
      <button
        key="devcenter"
        onClick={onOpenDevCenter}
        title="MOG Developer Center (F12)"
        className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-primary)] hover:bg-white/10 transition-colors"
      >
        <Code2 size={16} />
      </button>
    ),
    downloads: (
      <button
        key="downloads"
        onClick={onOpenDownloads}
        title="İndirilenler"
        className="relative p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors"
      >
        <Download size={16} />
        {activeDownloadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--mog-primary)] text-[9px] font-bold text-white flex items-center justify-center">
            {activeDownloadCount}
          </span>
        )}
      </button>
    ),
    reading: (
      <button
        key="reading"
        onClick={onToggleReadingMode}
        title="Okuma Modu"
        className={`p-1.5 rounded-lg transition-colors ${
          readingMode
            ? 'bg-[var(--mog-primary)]/25 text-[var(--mog-primary)]'
            : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10'
        }`}
      >
        <BookOpen size={16} />
      </button>
    ),
    translate: (
      <button
        key="translate"
        onClick={onTranslatePage}
        title="Sayfayı Türkçeye Çevir"
        className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors"
      >
        <Languages size={16} />
      </button>
    ),
    focus: (
      <button
        key="focus"
        onClick={onToggleFocusMode}
        title="Odak Modu (Ctrl+Shift+F)"
        className={`p-1.5 rounded-lg transition-colors ${
          focusMode
            ? 'bg-[var(--mog-primary)]/25 text-[var(--mog-primary)]'
            : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10'
        }`}
      >
        <Eye size={16} />
      </button>
    ),
  };

  return (
    <div className="h-12 flex items-center gap-2.5 px-3 bg-[var(--mog-surface)] border-b border-[var(--mog-border)] relative z-30">
      {/* Navigation Controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onBack}
          disabled={!canGoBack}
          title="Geri"
          className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <button
          onClick={onForward}
          disabled={!canGoForward}
          title="İleri"
          className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ArrowRight size={16} />
        </button>
        <button
          onClick={onReload}
          title="Sayfayı Yenile"
          className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors"
        >
          <RotateCw size={15} className={activeTab.loading ? 'animate-spin' : ''} />
        </button>
        <button
          onClick={onHome}
          title="Ana Sayfa"
          className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors"
        >
          <Home size={16} />
        </button>
      </div>

      {/* Omnibox / Address & Search Bar */}
      <form onSubmit={handleSubmit} className="relative flex-1 min-w-0">
        <div
          className={`flex items-center gap-2 h-9 px-3 rounded-full border transition-all ${
            focused
              ? 'bg-black/45 border-[var(--mog-primary)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--mog-primary)_25%,transparent)]'
              : 'bg-black/25 border-[var(--mog-border)] hover:border-white/20'
          }`}
        >
          <button
            type="button"
            onClick={() => setShowSecurityInfo((v) => !v)}
            title="Bağlantı Güvenliği ve İzinler"
            className="text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] shrink-0"
          >
            {isInternal ? (
              <Sparkles size={14} className="text-[var(--mog-primary)]" />
            ) : isHttps ? (
              <Lock size={14} className="text-emerald-400" />
            ) : (
              <Search size={14} />
            )}
          </button>

          <input
            type="text"
            value={addressInput}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder="Arama yapmak veya bir URL girmek için yazın..."
            className="flex-1 bg-transparent text-xs text-[var(--mog-text)] placeholder:text-[var(--mog-text-muted)] focus:outline-none min-w-0"
          />

          {activeTab.zoom !== 100 && (
            <button
              type="button"
              onClick={() => onZoomChange(100 - activeTab.zoom)}
              className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-[var(--mog-text-muted)] hover:text-white"
              title="Yakınlaştırmayı Sıfırla"
            >
              %{activeTab.zoom}
            </button>
          )}

          {!isInternal && (
            <button
              type="button"
              onClick={onToggleBookmark}
              title={isBookmarked ? 'Yer imlerinden kaldır' : 'Yer imlerine ekle'}
              className={`p-1 rounded-full transition-colors ${
                isBookmarked ? 'text-amber-400' : 'text-[var(--mog-text-muted)] hover:text-amber-300'
              }`}
            >
              <Star size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        {/* Security / SSL Popover */}
        {showSecurityInfo && (
          <div className="absolute left-0 top-full mt-2 w-80 mog-glass rounded-2xl p-3.5 z-50 text-xs">
            <div className="flex items-center gap-2 font-semibold mb-2">
              <ShieldCheck size={16} className={isHttps || isInternal ? 'text-emerald-400' : 'text-amber-400'} />
              {isInternal
                ? 'MOG Browser Güvenli Dahili Sayfa'
                : isHttps
                ? 'Bağlantı Güvenli (HTTPS / TLS)'
                : 'Şifrelenmemiş HTTP Bağlantısı'}
            </div>
            <p className="text-[var(--mog-text-muted)] text-[11px] leading-relaxed mb-2.5">
              {isInternal
                ? 'Bu sayfa yerel MOG Browser motoru içinde izole edilmiş şekilde çalışmaktadır.'
                : isHttps
                ? 'Bu site ile aranızdaki veri trafiği modern TLS şifrelemesi ile korunmaktadır.'
                : 'Dikkat: Bu site HTTPS kullanmıyor. Hassas bilgilerinizi paylaşırken dikkatli olun.'}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--mog-border)] text-[11px]">
              <span>İzleyici Koruması</span>
              <span className={trackerProtection ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                {trackerProtection ? 'Etkin' : 'Devre Dışı'}
              </span>
            </div>
          </div>
        )}

        {/* Omnibox Autocomplete Dropdown */}
        {focused && (addressInput.trim().length > 0 || suggestions.length > 0) && (
          <div className="absolute left-0 right-0 top-full mt-1.5 mog-glass rounded-2xl p-1.5 z-50 shadow-2xl">
            <button
              type="button"
              onMouseDown={() => onNavigate(addressInput.trim())}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs"
            >
              <span
                className="w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeEngine.color }}
              >
                {activeEngine.shortTag}
              </span>
              <span className="truncate flex-1">
                <strong>{addressInput}</strong> — {activeEngine.name} ile ara veya git
              </span>
              <span className="text-[10px] text-[var(--mog-text-muted)]">Enter</span>
            </button>

            {suggestions.map((s, idx) => (
              <button
                key={`${s.url}-${idx}`}
                type="button"
                onMouseDown={() => onNavigate(s.url)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs"
              >
                <div className="truncate">
                  <div className="font-medium truncate">{s.title}</div>
                  <div className="text-[10px] text-[var(--mog-text-muted)] truncate">{s.url}</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-[var(--mog-text-muted)] shrink-0">
                  {s.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Right Toolbar Action Buttons */}
      <div className="flex items-center gap-1 shrink-0">
        {toolbarOrder.map((btnKey) => actionButtonMap[btnKey] || null)}

        {/* Profile Selector */}
        <div className="relative ml-1">
          <button
            onClick={() => setShowProfileMenu((v) => !v)}
            title={`Profil: ${activeProfile.name}`}
            className="w-7 h-7 rounded-full text-xs font-bold text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            style={{ backgroundColor: activeProfile.color }}
          >
            {activeProfile.avatarLetter}
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-60 mog-glass rounded-2xl p-2 z-50 text-xs">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[var(--mog-text-muted)] border-b border-[var(--mog-border)]">
                Profiller ve Oturumlar
              </div>
              <div className="mt-1.5 space-y-1">
                {profiles.map((prof) => (
                  <button
                    key={prof.id}
                    onClick={() => {
                      onSelectProfile(prof.id);
                      setShowProfileMenu(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                      prof.id === activeProfile.id ? 'bg-[var(--mog-primary)]/20 text-white' : 'hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: prof.color }}
                    >
                      {prof.avatarLetter}
                    </span>
                    <div className="flex-1 truncate">
                      <div className="font-medium truncate">{prof.name}</div>
                      {prof.isGuest && (
                        <div className="text-[10px] text-[var(--mog-text-muted)]">Geçmiş kaydedilmez</div>
                      )}
                    </div>
                    {prof.id === activeProfile.id && <UserCheck size={14} className="text-[var(--mog-primary)]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Browser Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMainMenu((v) => !v)}
            title="Tarayıcı Menüsü"
            className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10"
          >
            <MoreVertical size={16} />
          </button>

          {showMainMenu && (
            <div className="absolute right-0 top-full mt-2 w-64 mog-glass rounded-2xl p-2 z-50 text-xs space-y-1 shadow-2xl">
              <button
                onClick={() => {
                  onNewWindow(false);
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <span>Yeni Pencere</span>
                <span className="text-[10px] text-[var(--mog-text-muted)]">Ctrl+N</span>
              </button>
              <button
                onClick={() => {
                  onNewWindow(true);
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <span>Yeni Gizli Pencere</span>
                <span className="text-[10px] text-[var(--mog-text-muted)]">Ctrl+Shift+N</span>
              </button>

              <div className="border-t border-[var(--mog-border)] my-1" />

              <div className="flex items-center justify-between px-3 py-1.5">
                <span>Yakınlaştırma</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onZoomChange(-10)}
                    className="p-1 rounded-lg hover:bg-white/10"
                    title="Uzaklaştır"
                  >
                    <ZoomOut size={13} />
                  </button>
                  <span className="w-10 text-center font-mono">%{activeTab.zoom}</span>
                  <button
                    onClick={() => onZoomChange(10)}
                    className="p-1 rounded-lg hover:bg-white/10"
                    title="Yakınlaştır"
                  >
                    <ZoomIn size={13} />
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  onOpenFindInPage();
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <span>Sayfada Bul</span>
                <span className="text-[10px] text-[var(--mog-text-muted)]">Ctrl+F</span>
              </button>
              <button
                onClick={() => {
                  onTakeScreenshot(true);
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <Camera size={14} /> Tam Sayfa Ekran Görüntüsü
              </button>
              <button
                onClick={() => {
                  onSavePage();
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <FileDown size={14} /> Sayfayı Kaydet
              </button>
              <button
                onClick={() => {
                  onPrintPage();
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10"
              >
                <Printer size={14} /> Yazdır
              </button>

              <div className="border-t border-[var(--mog-border)] my-1" />

              <button
                onClick={() => {
                  onOpenSettings();
                  setShowMainMenu(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 text-[var(--mog-primary)] font-semibold"
              >
                <span>Tarayıcı Ayarları</span>
                <span>→</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
