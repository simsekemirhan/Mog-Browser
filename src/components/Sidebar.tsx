import React from 'react';
import { Rocket } from 'lucide-react';
import { SidebarToolItem } from '@/types/browser';
import { MogDynamicIcon } from './MogIcon';

interface SidebarProps {
  tools: SidebarToolItem[];
  activeUrl: string;
  aiPanelOpen: boolean;
  downloadBadgeCount: number;
  width: number;
  side: 'left' | 'right';
  onSelectTool: (tool: SidebarToolItem) => void;
  onShowAbout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  tools,
  activeUrl,
  aiPanelOpen,
  downloadBadgeCount,
  width,
  side,
  onSelectTool,
  onShowAbout,
}) => {
  const visibleTools = tools.filter((t) => t.visible);

  return (
    <aside
      style={{ width: `${width}px` }}
      className={`shrink-0 flex flex-col justify-between bg-[var(--mog-surface)]/90 backdrop-blur-xl py-3 px-2.5 select-none overflow-y-auto mog-scrollbar ${
        side === 'left' ? 'border-r border-[var(--mog-border)]' : 'border-l border-[var(--mog-border)]'
      }`}
    >
      <div className="space-y-1">
        {visibleTools.map((tool) => {
          const isActive =
            tool.id === 'ai'
              ? aiPanelOpen
              : tool.isCustomSite
              ? activeUrl === tool.url
              : activeUrl === `mog://${tool.id}`;

          return (
            <button
              key={tool.id}
              onClick={() => onSelectTool(tool)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'mog-btn-primary shadow-[0_6px_22px_-6px_var(--mog-primary)] font-semibold'
                  : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MogDynamicIcon name={tool.iconName} size={16} className="shrink-0" />
                <span className="truncate">{tool.label}</span>
              </div>

              {tool.id === 'downloads' && downloadBadgeCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-[var(--mog-primary)] text-white'
                  }`}
                >
                  {downloadBadgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom About Card */}
      <div className="mt-4 p-3.5 rounded-2xl border border-[var(--mog-border)] bg-gradient-to-b from-[var(--mog-primary)]/15 to-black/25 text-center space-y-2">
        <div className="w-8 h-8 mx-auto rounded-xl bg-[var(--mog-primary)]/20 border border-[var(--mog-primary)]/40 flex items-center justify-center text-[var(--mog-accent)]">
          <Rocket size={16} />
        </div>
        <div>
          <div className="text-xs font-bold text-[var(--mog-text)]">MOG Browser</div>
          <div className="text-[11px] text-[var(--mog-text-muted)]">Daha hızlı, daha güçlü!</div>
        </div>
        <button
          onClick={onShowAbout}
          className="w-full py-1.5 rounded-xl text-xs font-semibold mog-btn-primary"
        >
          Hakkında
        </button>
      </div>
    </aside>
  );
};
