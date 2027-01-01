import React, { useState } from 'react';
import {
  Copy,
  Layers,
  Minus,
  Moon,
  Pin,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Square,
  VolumeX,
  X,
} from 'lucide-react';
import { BrowserTab, TabGroup } from '@/types/browser';
import mogIconImg from '@/assets/mog-icon.png';

interface TabBarProps {
  tabs: BrowserTab[];
  activeTabId: string;
  closedTabs: BrowserTab[];
  tabGroups: TabGroup[];
  orientation: 'horizontal' | 'vertical';
  isIncognito: boolean;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onNewTab: (url?: string) => void;
  onDuplicateTab: (id: string) => void;
  onPinTab: (id: string) => void;
  onReorderTabs: (draggedId: string, targetId: string) => void;
  onReopenClosedTab: (id: string) => void;
  onAssignGroup: (tabId: string, groupId?: string) => void;
  onCreateGroup: (name: string, color: string, tabId: string) => void;
  onNewWindow: (incognito: boolean) => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  closedTabs,
  tabGroups,
  orientation,
  isIncognito,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onDuplicateTab,
  onPinTab,
  onReorderTabs,
  onReopenClosedTab,
  onAssignGroup,
  onCreateGroup,
  onNewWindow,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [showTabSearch, setShowTabSearch] = useState(false);
  const [tabQuery, setTabQuery] = useState('');
  const [showClosedMenu, setShowClosedMenu] = useState(false);
  const [tabContextId, setTabContextId] = useState<string | null>(null);

  const sortedTabs = [...tabs].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  const filteredTabs = sortedTabs.filter(
    (t) =>
      t.title.toLowerCase().includes(tabQuery.toLowerCase()) ||
      t.url.toLowerCase().includes(tabQuery.toLowerCase())
  );

  const handleMinimize = () => window.mogElectron?.window.minimize();
  const handleMaximize = () => window.mogElectron?.window.maximizeToggle();
  const handleCloseWin = () => window.mogElectron?.window.close();

  const renderTabItem = (tab: BrowserTab, vertical = false) => {
    const isActive = tab.id === activeTabId;
    const group = tabGroups.find((g) => g.id === tab.groupId);

    return (
      <div
        key={tab.id}
        draggable
        onDragStart={() => setDraggedId(tab.id)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (draggedId && draggedId !== tab.id) {
            onReorderTabs(draggedId, tab.id);
          }
          setDraggedId(null);
        }}
        onClick={() => onSelectTab(tab.id)}
        onContextMenu={(e) => {
          e.preventDefault();
          setTabContextId(tabContextId === tab.id ? null : tab.id);
        }}
        className={`group relative flex items-center gap-2 select-none cursor-pointer transition-all ${
          vertical ? 'w-full px-2.5 py-2 rounded-lg' : tab.pinned ? 'px-2.5 py-1.5 rounded-t-xl' : 'min-w-[148px] max-w-[215px] px-3 py-1.5 rounded-t-xl'
        } ${
          isActive
            ? 'bg-[var(--mog-surface)] text-[var(--mog-text)] border border-[var(--mog-primary)]/50 shadow-[0_0_16px_-4px_var(--mog-primary)]'
            : 'text-[var(--mog-text-muted)] hover:bg-white/5 hover:text-[var(--mog-text)] border border-transparent'
        }`}
      >
        {group && (
          <span
            className="w-1.5 h-3.5 rounded-full shrink-0"
            style={{ backgroundColor: group.color }}
            title={`Grup: ${group.name}`}
          />
        )}
        <img
          src={tab.favicon || mogIconImg}
          alt=""
          className="w-4 h-4 rounded-sm object-cover shrink-0"
        />
        {!tab.pinned && (
          <span className="truncate text-xs font-medium flex-1">
            {tab.title || 'Yeni Sekme'}
          </span>
        )}
        {tab.sleeping && (
          <Moon size={11} className="text-amber-400 shrink-0" />
        )}
        {tab.muted && <VolumeX size={11} className="text-rose-400 shrink-0" />}
        {tab.pinned && <Pin size={11} className="text-[var(--mog-primary)] shrink-0" />}

        {!tab.pinned && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCloseTab(tab.id);
            }}
            title="Sekmeyi Kapat"
            className="opacity-60 group-hover:opacity-100 hover:bg-white/10 rounded p-0.5 transition-opacity"
          >
            <X size={12} />
          </button>
        )}

        {tabContextId === tab.id && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-full left-0 mt-1 z-50 w-52 mog-glass rounded-xl p-1.5 text-xs shadow-2xl"
          >
            <button
              onClick={() => {
                onPinTab(tab.id);
                setTabContextId(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left"
            >
              <Pin size={13} /> {tab.pinned ? 'Sabitlemeyi Kaldır' : 'Sekmeyi Sabitle'}
            </button>
            <button
              onClick={() => {
                onDuplicateTab(tab.id);
                setTabContextId(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left"
            >
              <Copy size={13} /> Sekmeyi Çoğalt
            </button>
            <button
              onClick={() => {
                const groupName = window.prompt('Sekme grubu adı:', 'Araştırma');
                if (groupName) {
                  onCreateGroup(groupName, '#8b5cf6', tab.id);
                }
                setTabContextId(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left"
            >
              <Layers size={13} /> Yeni Gruba Ekle
            </button>
            {tab.groupId && (
              <button
                onClick={() => {
                  onAssignGroup(tab.id, undefined);
                  setTabContextId(null);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-amber-300"
              >
                <X size={13} /> Gruptan Çıkar
              </button>
            )}
            <div className="my-1 border-t border-[var(--mog-border)]" />
            <button
              onClick={() => {
                onCloseTab(tab.id);
                setTabContextId(null);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 text-left"
            >
              <X size={13} /> Sekmeyi Kapat
            </button>
          </div>
        )}
      </div>
    );
  };

  if (orientation === 'vertical') {
    return (
      <div className="w-56 shrink-0 flex flex-col bg-[var(--mog-bg)] border-r border-[var(--mog-border)] p-2 gap-2">
        <div className="flex items-center justify-between px-1.5 py-1">
          <div className="flex items-center gap-2">
            <img src={mogIconImg} alt="MOG" className="w-5 h-5 rounded-md" />
            <span className="font-bold text-xs tracking-wide">MOG Browser</span>
          </div>
          <button
            onClick={() => onNewTab()}
            title="Yeni Sekme"
            className="p-1 rounded-lg hover:bg-white/10 text-[var(--mog-text)]"
          >
            <Plus size={15} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto mog-scrollbar space-y-1">
          {sortedTabs.map((t) => renderTabItem(t, true))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-10 flex items-center justify-between px-2.5 bg-[var(--mog-bg)] border-b border-[var(--mog-border)] select-none relative z-40"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* Left Brand + Tabs */}
      <div
        className="flex items-center gap-2 flex-1 min-w-0"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2 pr-2 shrink-0">
          <img src={mogIconImg} alt="MOG Browser" className="w-6 h-6 rounded-lg shadow-md" />
          <span className="font-bold text-xs tracking-tight text-[var(--mog-text)]">
            MOG Browser
          </span>
          {isIncognito && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
              <ShieldAlert size={10} /> Gizli
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1">
          {sortedTabs.map((t) => renderTabItem(t, false))}
          <button
            onClick={() => onNewTab()}
            title="Yeni Sekme (Ctrl+T)"
            className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors shrink-0"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Right Tab Utilities & Window Controls */}
      <div
        className="flex items-center gap-1 shrink-0 pl-2"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <div className="relative">
          <button
            onClick={() => setShowTabSearch((v) => !v)}
            title="Sekmelerde Ara (Ctrl+Shift+A)"
            className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10"
          >
            <Search size={14} />
          </button>
          {showTabSearch && (
            <div className="absolute right-0 top-full mt-1.5 w-72 mog-glass rounded-xl p-2 z-50">
              <input
                type="text"
                autoFocus
                value={tabQuery}
                onChange={(e) => setTabQuery(e.target.value)}
                placeholder="Açık sekmelerde ara..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
              />
              <div className="mt-2 max-h-56 overflow-y-auto mog-scrollbar space-y-1">
                {filteredTabs.map((ft) => (
                  <button
                    key={ft.id}
                    onClick={() => {
                      onSelectTab(ft.id);
                      setShowTabSearch(false);
                      setTabQuery('');
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs"
                  >
                    <img src={ft.favicon || mogIconImg} alt="" className="w-3.5 h-3.5 rounded" />
                    <span className="truncate flex-1">{ft.title}</span>
                  </button>
                ))}
                {filteredTabs.length === 0 && (
                  <p className="text-[11px] text-[var(--mog-text-muted)] text-center py-2">
                    Eşleşen sekme bulunamadı
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowClosedMenu((v) => !v)}
            title="Son Kapatılan Sekmeler"
            className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10"
          >
            <RotateCcw size={14} />
          </button>
          {showClosedMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-64 mog-glass rounded-xl p-2 z-50">
              <div className="text-[11px] font-semibold text-[var(--mog-text-muted)] px-2 pb-1.5 border-b border-[var(--mog-border)]">
                Son Kapatılan Sekmeler
              </div>
              <div className="mt-1.5 max-h-52 overflow-y-auto mog-scrollbar space-y-1">
                {closedTabs.length === 0 ? (
                  <p className="text-[11px] text-[var(--mog-text-muted)] px-2 py-2">
                    Kapatılmış sekme yok
                  </p>
                ) : (
                  closedTabs.map((ct) => (
                    <button
                      key={ct.id}
                      onClick={() => {
                        onReopenClosedTab(ct.id);
                        setShowClosedMenu(false);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs"
                    >
                      <span className="truncate">{ct.title}</span>
                      <span className="text-[10px] text-[var(--mog-primary)] shrink-0">Aç</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => onNewWindow(true)}
          title="Yeni Gizli Pencere (Ctrl+Shift+N)"
          className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-violet-300 hover:bg-white/10"
        >
          <ShieldAlert size={14} />
        </button>

        {/* Desktop Window Controls */}
        <div className="flex items-center ml-1 border-l border-[var(--mog-border)] pl-1.5">
          <button
            onClick={handleMinimize}
            title="Simge Durumuna Küçült"
            className="p-1.5 rounded-md text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10"
          >
            <Minus size={13} />
          </button>
          <button
            onClick={handleMaximize}
            title="Ekranı Kapla / Geri Yükle"
            className="p-1.5 rounded-md text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10"
          >
            <Square size={11} />
          </button>
          <button
            onClick={handleCloseWin}
            title="Pencereyi Kapat"
            className="p-1.5 rounded-md text-[var(--mog-text-muted)] hover:text-white hover:bg-rose-600 transition-colors"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
