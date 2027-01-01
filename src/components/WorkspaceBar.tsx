import React, { useState } from 'react';
import { Home, Plus, Star, Trash2, X } from 'lucide-react';
import { BookmarkItem, Workspace } from '@/types/browser';
import { MogDynamicIcon } from './MogIcon';
import mogIconImg from '@/assets/mog-icon.png';

interface WorkspaceBarProps {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  showBookmarksBar: boolean;
  bookmarks: BookmarkItem[];
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: (ws: Omit<Workspace, 'id'>) => void;
  onDeleteWorkspace: (id: string) => void;
  onGoHome: () => void;
  onOpenUrl: (url: string) => void;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  workspaces,
  activeWorkspaceId,
  showBookmarksBar,
  bookmarks,
  onSelectWorkspace,
  onCreateWorkspace,
  onDeleteWorkspace,
  onGoHome,
  onOpenUrl,
}) => {
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('Code2');
  const [newColor, setNewColor] = useState('#8b5cf6');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateWorkspace({
      name: newName.trim(),
      icon: newIcon,
      color: newColor,
      pinnedUrls: [],
      description: 'Özel çalışma alanı',
    });
    setNewName('');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col bg-[var(--mog-surface)] border-b border-[var(--mog-border)]">
      <div className="h-10 flex items-center justify-between px-3 gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={onGoHome}
            title="Ana Sayfa / Dashboard"
            className="p-1.5 rounded-lg text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors shrink-0"
          >
            <Home size={15} />
          </button>

          {workspaces.map((ws) => {
            const active = ws.id === activeWorkspaceId;
            return (
              <div key={ws.id} className="relative group flex items-center shrink-0">
                <button
                  onClick={() => onSelectWorkspace(ws.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-[var(--mog-primary)]/20 text-[var(--mog-text)] border border-[var(--mog-primary)]/50 shadow-[0_0_16px_-6px_var(--mog-primary)]'
                      : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span style={{ color: active ? ws.color : undefined }}>
                    <MogDynamicIcon name={ws.icon} size={13} />
                  </span>
                  <span>{ws.name}</span>
                </button>
                {workspaces.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteWorkspace(ws.id);
                    }}
                    title="Çalışma alanını sil"
                    className="hidden group-hover:flex ml-0.5 p-1 rounded hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            );
          })}

          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors shrink-0"
          >
            <Plus size={13} />
            <span>Yeni Çalışma Alanı</span>
          </button>
        </div>

        {/* Right Brand Pro Pill */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <img src={mogIconImg} alt="" className="w-4 h-4 rounded" />
          <span className="text-xs font-semibold text-[var(--mog-text)]">MOG Browser</span>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--mog-primary)]/25 text-[var(--mog-accent)] border border-[var(--mog-primary)]/35">
            Pro
          </span>
        </div>
      </div>

      {/* Optional Bookmarks Bar */}
      {showBookmarksBar && (
        <div className="h-8 flex items-center gap-2 px-3 border-t border-[var(--mog-border)] bg-black/15 overflow-x-auto no-scrollbar">
          <Star size={12} className="text-amber-400 shrink-0" />
          {bookmarks.map((bm) => (
            <button
              key={bm.id}
              onClick={() => onOpenUrl(bm.url)}
              className="px-2.5 py-0.5 rounded-md text-[11px] text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/10 transition-colors truncate max-w-[170px] shrink-0"
            >
              {bm.title}
            </button>
          ))}
        </div>
      )}

      {/* New Workspace Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md mog-glass rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">Yeni Çalışma Alanı Oluştur</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[var(--mog-text-muted)] mb-1">
                Çalışma Alanı Adı
              </label>
              <input
                type="text"
                autoFocus
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Örn: Yapay Zeka Projeleri"
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[var(--mog-text-muted)] mb-1">İkon</label>
                <select
                  value={newIcon}
                  onChange={(e) => setNewIcon(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)] text-xs focus:outline-none"
                >
                  <option value="Code2">Kod</option>
                  <option value="Compass">Pusula</option>
                  <option value="BookOpen">Araştırma</option>
                  <option value="Briefcase">İş</option>
                  <option value="Gamepad2">Eğlence</option>
                  <option value="Globe">Web</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--mog-text-muted)] mb-1">Renk</label>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="w-full h-9 rounded-xl bg-transparent cursor-pointer"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-xl text-xs hover:bg-white/10"
              >
                İptal
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold mog-btn-primary">
                Oluştur
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
