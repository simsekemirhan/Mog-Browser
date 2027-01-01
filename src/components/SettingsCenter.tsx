import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Code2,
  Cpu,
  Database,
  Download,
  Globe,
  HardDrive,
  Keyboard,
  Layout,
  Layers,
  Lock,
  Palette,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  BrowserSettings,
  KeyboardShortcut,
  LayoutPreferences,
  SearchEngine,
  SidebarToolItem,
  ThemeDefinition,
  UserProfile,
} from '@/types/browser';

interface SettingsCenterProps {
  settings: BrowserSettings;
  theme: ThemeDefinition;
  allThemes: ThemeDefinition[];
  layout: LayoutPreferences;
  sidebarTools: SidebarToolItem[];
  searchEngines: SearchEngine[];
  shortcuts: KeyboardShortcut[];
  profiles: UserProfile[];
  activeProfileId: string;
  onUpdateSettings: (patch: Partial<BrowserSettings>) => void;
  onSelectTheme: (themeId: string) => void;
  onUpdateThemeTokens: (patch: Partial<ThemeDefinition>) => void;
  onSaveCustomTheme: (name: string) => void;
  onImportTheme: (json: string) => boolean;
  onUpdateLayout: (patch: Partial<LayoutPreferences>) => void;
  onUpdateSidebarTools: (tools: SidebarToolItem[]) => void;
  onAddSearchEngine: (engine: Omit<SearchEngine, 'id'>) => void;
  onUpdateShortcut: (id: string, keys: string) => void;
  onCreateProfile: (name: string) => void;
  onSelectProfile: (id: string) => void;
  onClearBrowsingData: (opts: { cookies: boolean; cache: boolean; history: boolean }) => void;
  onExportAllData: () => void;
  onImportAllData: (json: string) => void;
  onResetAllData: () => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES = [
  { id: 'general', label: 'Genel Ayarlar', icon: Settings },
  { id: 'appearance', label: 'Görünüm', icon: Sparkles },
  { id: 'themes', label: 'Temalar', icon: Palette },
  { id: 'layout', label: 'Arayüz Düzeni', icon: Layout },
  { id: 'tabs', label: 'Sekmeler', icon: Layers },
  { id: 'sidebar', label: 'Sidebar', icon: PanelLeft },
  { id: 'newtab', label: 'Yeni Sekme', icon: Globe },
  { id: 'search', label: 'Arama Motorları', icon: Search },
  { id: 'privacy', label: 'Gizlilik', icon: Shield },
  { id: 'security', label: 'Güvenlik', icon: Lock },
  { id: 'downloads', label: 'İndirmeler', icon: Download },
  { id: 'performance', label: 'Performans', icon: Cpu },
  { id: 'devcenter', label: 'Developer Center', icon: Code2 },
  { id: 'ai', label: 'AI', icon: Bot },
  { id: 'shortcuts', label: 'Klavye Kısayolları', icon: Keyboard },
  { id: 'profiles', label: 'Profiller', icon: User },
  { id: 'language', label: 'Dil', icon: Globe },
  { id: 'data', label: 'Veri Yönetimi', icon: Database },
] as const;

export const SettingsCenter: React.FC<SettingsCenterProps> = ({
  settings,
  theme,
  allThemes,
  layout,
  sidebarTools,
  searchEngines,
  shortcuts,
  profiles,
  activeProfileId,
  onUpdateSettings,
  onSelectTheme,
  onUpdateThemeTokens,
  onSaveCustomTheme,
  onImportTheme,
  onUpdateLayout,
  onUpdateSidebarTools,
  onAddSearchEngine,
  onUpdateShortcut,
  onCreateProfile,
  onSelectProfile,
  onClearBrowsingData,
  onExportAllData,
  onImportAllData,
  onResetAllData,
  onNotify,
}) => {
  const [activeCat, setActiveCat] = useState<string>('general');
  const [customThemeName, setCustomThemeName] = useState('');
  const [customSiteLabel, setCustomSiteLabel] = useState('');
  const [customSiteUrl, setCustomSiteUrl] = useState('');
  const [newEngineName, setNewEngineName] = useState('');
  const [newEngineUrl, setNewEngineUrl] = useState('');
  const [newProfileName, setNewProfileName] = useState('');
  const [clearOpts, setClearOpts] = useState({ cookies: true, cache: true, history: false });

  const moveSidebarTool = (idx: number, dir: -1 | 1) => {
    const next = [...sidebarTools];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onUpdateSidebarTools(next);
  };

  return (
    <div className="flex-1 h-full flex overflow-hidden bg-[var(--mog-bg)]">
      {/* Left Category Navigation */}
      <div className="w-64 shrink-0 border-r border-[var(--mog-border)] bg-[var(--mog-surface)]/75 p-3 overflow-y-auto mog-scrollbar space-y-1">
        <div className="px-3 py-2 text-sm font-bold flex items-center gap-2">
          <Settings size={16} className="text-[var(--mog-primary)]" />
          <span>Ayarlar Merkezi</span>
        </div>
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = activeCat === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                active
                  ? 'mog-btn-primary font-semibold'
                  : 'text-[var(--mog-text-muted)] hover:text-[var(--mog-text)] hover:bg-white/5'
              }`}
            >
              <Icon size={15} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Settings Content */}
      <div className="flex-1 overflow-y-auto mog-scrollbar p-6 md:p-8">
        <div className="max-w-3xl space-y-6">
          {activeCat === 'general' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Genel Ayarlar</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold">Başlangıç Davranışı</div>
                    <div className="text-[var(--mog-text-muted)]">
                      MOG Browser açıldığında hangi sayfaların yükleneceğini seçin
                    </div>
                  </div>
                  <select
                    value={settings.startupBehavior}
                    onChange={(e) =>
                      onUpdateSettings({
                        startupBehavior: e.target.value as BrowserSettings['startupBehavior'],
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value="restore">Son Oturumu Kurtar</option>
                    <option value="dashboard">Yeni Sekme (Dashboard)</option>
                    <option value="custom">Belirli Bir Sayfa</option>
                  </select>
                </div>

                {settings.startupBehavior === 'custom' && (
                  <div>
                    <label className="block mb-1 font-semibold">Başlangıç URL</label>
                    <input
                      type="text"
                      value={settings.startupUrl}
                      onChange={(e) => onUpdateSettings({ startupUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeCat === 'appearance' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Görünüm ve Görsel Özelleştirme</h2>
              <div className="mog-glass rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Ana Renk</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.primary}
                      onChange={(e) => onUpdateThemeTokens({ primary: e.target.value })}
                      className="w-10 h-9 rounded-lg cursor-pointer bg-transparent"
                    />
                    <span className="font-mono-code">{theme.primary}</span>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Vurgu Rengi</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.accent}
                      onChange={(e) => onUpdateThemeTokens({ accent: e.target.value })}
                      className="w-10 h-9 rounded-lg cursor-pointer bg-transparent"
                    />
                    <span className="font-mono-code">{theme.accent}</span>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Arka Plan Rengi</label>
                  <input
                    type="color"
                    value={theme.bg}
                    onChange={(e) => onUpdateThemeTokens({ bg: e.target.value })}
                    className="w-10 h-9 rounded-lg cursor-pointer bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Yüzey Rengi</label>
                  <input
                    type="color"
                    value={theme.surface}
                    onChange={(e) => onUpdateThemeTokens({ surface: e.target.value })}
                    className="w-10 h-9 rounded-lg cursor-pointer bg-transparent"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Yazı Tipi</label>
                  <select
                    value={theme.fontFamily}
                    onChange={(e) => onUpdateThemeTokens({ fontFamily: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value='"Plus Jakarta Sans", "Inter", system-ui, sans-serif'>Plus Jakarta Sans</option>
                    <option value='"Inter", system-ui, sans-serif'>Inter</option>
                    <option value='"JetBrains Mono", monospace'>JetBrains Mono</option>
                    <option value='system-ui, -apple-system, sans-serif'>Sistem Varsayılanı</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Yazı Boyutu ({theme.fontSize}px)</label>
                  <input
                    type="range"
                    min={11}
                    max={17}
                    value={theme.fontSize}
                    onChange={(e) => onUpdateThemeTokens({ fontSize: Number(e.target.value) })}
                    className="w-full accent-[var(--mog-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Köşe Yuvarlaklığı ({theme.radius}px)</label>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={theme.radius}
                    onChange={(e) => onUpdateThemeTokens({ radius: Number(e.target.value) })}
                    className="w-full accent-[var(--mog-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Bulanıklık ({theme.blur}px)</label>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={theme.blur}
                    onChange={(e) => onUpdateThemeTokens({ blur: Number(e.target.value) })}
                    className="w-full accent-[var(--mog-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Animasyon Yoğunluğu</label>
                  <select
                    value={theme.animationIntensity}
                    onChange={(e) =>
                      onUpdateThemeTokens({
                        animationIntensity: e.target.value as ThemeDefinition['animationIntensity'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value="full">Tam Pürüzsüz</option>
                    <option value="reduced">Azaltılmış</option>
                    <option value="none">Kapalı</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Gölge ve İkon Stili</label>
                  <div className="flex gap-2">
                    <select
                      value={theme.shadowIntensity}
                      onChange={(e) =>
                        onUpdateThemeTokens({
                          shadowIntensity: e.target.value as ThemeDefinition['shadowIntensity'],
                        })
                      }
                      className="flex-1 px-2.5 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="none">Gölge Yok</option>
                      <option value="soft">Yumuşak</option>
                      <option value="medium">Orta</option>
                      <option value="strong">Güçlü</option>
                    </select>
                    <select
                      value={theme.uiDensity}
                      onChange={(e) =>
                        onUpdateThemeTokens({
                          uiDensity: e.target.value as ThemeDefinition['uiDensity'],
                        })
                      }
                      className="flex-1 px-2.5 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="compact">Sıkı</option>
                      <option value="comfortable">Rahat</option>
                      <option value="spacious">Geniş</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'themes' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Hazır Temalar ve Özel Tema Stüdyosu</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {allThemes.map((t) => {
                  const active = t.id === theme.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => onSelectTheme(t.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        active
                          ? 'border-[var(--mog-primary)] ring-2 ring-[var(--mog-primary)]/40'
                          : 'border-[var(--mog-border)] hover:border-white/30'
                      }`}
                      style={{ backgroundColor: t.bg, color: t.text }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold">{t.name}</span>
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ background: `linear-gradient(135deg, ${t.primary}, ${t.accent})` }}
                        />
                      </div>
                      <div className="flex gap-1.5">
                        <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: t.primary }} />
                        <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: t.accent }} />
                        <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: t.surface }} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mog-glass rounded-2xl p-4 space-y-3 text-xs">
                <div className="font-semibold">Mevcut Özelleştirmeyi Yeni Tema Olarak Kaydet / Paylaş</div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={customThemeName}
                    onChange={(e) => setCustomThemeName(e.target.value)}
                    placeholder="Özel tema adı..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <button
                    onClick={() => {
                      if (!customThemeName.trim()) return;
                      onSaveCustomTheme(customThemeName.trim());
                      setCustomThemeName('');
                    }}
                    className="px-4 py-2 rounded-xl mog-btn-primary font-semibold"
                  >
                    Temayı Kaydet
                  </button>
                  <button
                    onClick={() => {
                      const json = JSON.stringify(theme, null, 2);
                      const blob = new Blob([json], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${theme.name.toLowerCase().replace(/\s+/g, '-')}-tema.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      onNotify('Tema JSON olarak dışa aktarıldı');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15"
                  >
                    Dışa Aktar (JSON)
                  </button>
                  <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer">
                    Tema İçe Aktar
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        file.text().then((txt) => {
                          if (onImportTheme(txt)) onNotify('Tema başarıyla içe aktarıldı');
                          else onNotify('Geçersiz tema JSON dosyası');
                        });
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'layout' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Arayüz Yerleşimi Özelleştirme</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-1">Sekme Yönü</label>
                    <select
                      value={layout.tabOrientation}
                      onChange={(e) =>
                        onUpdateLayout({ tabOrientation: e.target.value as 'horizontal' | 'vertical' })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="horizontal">Yatay Sekmeler</option>
                      <option value="vertical">Dikey Sekmeler</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Sekme Çubuğu Konumu</label>
                    <select
                      value={layout.tabBarPosition}
                      onChange={(e) =>
                        onUpdateLayout({ tabBarPosition: e.target.value as 'top' | 'bottom' })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="top">Üstte</option>
                      <option value="bottom">Altta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Sidebar Konumu</label>
                    <select
                      value={layout.sidebarSide}
                      onChange={(e) =>
                        onUpdateLayout({ sidebarSide: e.target.value as 'left' | 'right' })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="left">Sol</option>
                      <option value="right">Sağ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Sidebar Genişliği ({layout.sidebarWidth}px)
                    </label>
                    <input
                      type="range"
                      min={180}
                      max={300}
                      value={layout.sidebarWidth}
                      onChange={(e) => onUpdateLayout({ sidebarWidth: Number(e.target.value) })}
                      className="w-full accent-[var(--mog-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Adres Çubuğu Konumu</label>
                    <select
                      value={layout.addressBarPosition}
                      onChange={(e) =>
                        onUpdateLayout({ addressBarPosition: e.target.value as 'top' | 'bottom' })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value="top">Üstte</option>
                      <option value="bottom">Altta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Dashboard Sütun Sayısı</label>
                    <select
                      value={layout.dashboardColumns}
                      onChange={(e) =>
                        onUpdateLayout({ dashboardColumns: Number(e.target.value) as 2 | 3 })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                    >
                      <option value={3}>3 Sütunlu Izgara</option>
                      <option value={2}>2 Sütunlu Geniş Izgara</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--mog-border)]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layout.sidebarVisible}
                      onChange={(e) => onUpdateLayout({ sidebarVisible: e.target.checked })}
                      className="accent-[var(--mog-primary)]"
                    />
                    Sidebar Görünür
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layout.showBookmarksBar}
                      onChange={(e) => onUpdateLayout({ showBookmarksBar: e.target.checked })}
                      className="accent-[var(--mog-primary)]"
                    />
                    Yer İmleri Çubuğunu Göster
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layout.showWorkspaceBar}
                      onChange={(e) => onUpdateLayout({ showWorkspaceBar: e.target.checked })}
                      className="accent-[var(--mog-primary)]"
                    />
                    Çalışma Alanları Çubuğunu Göster
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layout.showStatusBar}
                      onChange={(e) => onUpdateLayout({ showStatusBar: e.target.checked })}
                      className="accent-[var(--mog-primary)]"
                    />
                    Alt Durum Çubuğunu Göster
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'tabs' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Sekme Yönetimi</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Boşta Kalan Sekmeleri Otomatik Uyut (Bellek Tasarrufu)</span>
                  <input
                    type="checkbox"
                    checked={settings.performance.tabSleepEnabled}
                    onChange={(e) =>
                      onUpdateSettings({
                        performance: { ...settings.performance, tabSleepEnabled: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
                <div>
                  <label className="block font-semibold mb-1">
                    Uyku Modu Süresi ({settings.performance.tabSleepMinutes} dakika)
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={60}
                    step={5}
                    value={settings.performance.tabSleepMinutes}
                    onChange={(e) =>
                      onUpdateSettings({
                        performance: {
                          ...settings.performance,
                          tabSleepMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-[var(--mog-primary)]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeCat === 'sidebar' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Sidebar Araçları ve Özel Siteler</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-3 text-xs">
                {sidebarTools.map((tool, idx) => (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/20 border border-[var(--mog-border)]"
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tool.visible}
                        onChange={() =>
                          onUpdateSidebarTools(
                            sidebarTools.map((t) =>
                              t.id === tool.id ? { ...t, visible: !t.visible } : t
                            )
                          )
                        }
                        className="accent-[var(--mog-primary)]"
                      />
                      <span className="font-medium">{tool.label}</span>
                      {tool.isCustomSite && (
                        <span className="text-[10px] text-[var(--mog-text-muted)]">({tool.url})</span>
                      )}
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveSidebarTool(idx, -1)}
                        className="p-1 rounded hover:bg-white/10"
                        title="Yukarı Taşı"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        onClick={() => moveSidebarTool(idx, 1)}
                        className="p-1 rounded hover:bg-white/10"
                        title="Aşağı Taşı"
                      >
                        <ArrowDown size={13} />
                      </button>
                      {tool.isCustomSite && (
                        <button
                          onClick={() =>
                            onUpdateSidebarTools(sidebarTools.filter((t) => t.id !== tool.id))
                          }
                          className="p-1 rounded hover:bg-rose-500/20 text-rose-400"
                          title="Kaldır"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <div className="pt-3 border-t border-[var(--mog-border)] flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={customSiteLabel}
                    onChange={(e) => setCustomSiteLabel(e.target.value)}
                    placeholder="Özel Site Adı (Örn: ChatGPT)"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <input
                    type="text"
                    value={customSiteUrl}
                    onChange={(e) => setCustomSiteUrl(e.target.value)}
                    placeholder="https://chatgpt.com"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <button
                    onClick={() => {
                      if (!customSiteLabel.trim() || !customSiteUrl.trim()) return;
                      onUpdateSidebarTools([
                        ...sidebarTools,
                        {
                          id: `custom-${Date.now()}`,
                          label: customSiteLabel.trim(),
                          iconName: 'Globe',
                          visible: true,
                          isCustomSite: true,
                          url: customSiteUrl.startsWith('http')
                            ? customSiteUrl.trim()
                            : `https://${customSiteUrl.trim()}`,
                        },
                      ]);
                      setCustomSiteLabel('');
                      setCustomSiteUrl('');
                    }}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl mog-btn-primary font-semibold"
                  >
                    <Plus size={14} /> Site Ekle
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'newtab' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Yeni Sekme (Dashboard) Ayarları</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Hava Durumu Şehri</label>
                  <select
                    value={settings.weatherCity}
                    onChange={(e) => onUpdateSettings({ weatherCity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    {['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-2">Arka Plan Tipi</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        onUpdateSettings({
                          dashboardBg: { type: 'nebula', value: 'nebula-default', blurOverlay: 0 },
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15"
                    >
                      Kozmik Nebula
                    </button>
                    <button
                      onClick={() =>
                        onUpdateSettings({
                          dashboardBg: {
                            type: 'gradient',
                            value: 'linear-gradient(135deg, #100626 0%, #2b1055 50%, #090612 100%)',
                            blurOverlay: 0,
                          },
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15"
                    >
                      Mor Gradient
                    </button>
                    <button
                      onClick={() =>
                        onUpdateSettings({
                          dashboardBg: { type: 'solid', value: theme.bg, blurOverlay: 0 },
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15"
                    >
                      Tema Arka Planı
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'search' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Arama Motorları</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-3 text-xs">
                {searchEngines.map((eng) => (
                  <label
                    key={eng.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-[var(--mog-border)] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-6 h-6 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: eng.color }}
                      >
                        {eng.shortTag}
                      </span>
                      <div>
                        <div className="font-semibold">{eng.name}</div>
                        <div className="text-[10px] text-[var(--mog-text-muted)]">{eng.searchUrl}</div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="defaultSearchEngine"
                      checked={settings.defaultSearchEngineId === eng.id}
                      onChange={() => onUpdateSettings({ defaultSearchEngineId: eng.id })}
                      className="accent-[var(--mog-primary)]"
                    />
                  </label>
                ))}

                <div className="pt-3 border-t border-[var(--mog-border)] flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newEngineName}
                    onChange={(e) => setNewEngineName(e.target.value)}
                    placeholder="Motor Adı (Örn: Ecosia)"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <input
                    type="text"
                    value={newEngineUrl}
                    onChange={(e) => setNewEngineUrl(e.target.value)}
                    placeholder="https://www.ecosia.org/search?q={query}"
                    className="flex-[2] px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <button
                    onClick={() => {
                      if (!newEngineName.trim() || !newEngineUrl.trim()) return;
                      onAddSearchEngine({
                        name: newEngineName.trim(),
                        searchUrl: newEngineUrl.trim(),
                        shortTag: newEngineName.trim().slice(0, 2).toUpperCase(),
                        color: '#7c3aed',
                      });
                      setNewEngineName('');
                      setNewEngineUrl('');
                    }}
                    className="px-4 py-2 rounded-xl mog-btn-primary font-semibold"
                  >
                    Ekle
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'privacy' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Gizlilik Kontrolleri</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="font-semibold">İzleyici Koruması</div>
                    <div className="text-[var(--mog-text-muted)]">
                      Bilinen izleme betiklerini ve telemetri isteklerini engeller
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.privacy.trackerProtection}
                    onChange={(e) =>
                      onUpdateSettings({
                        privacy: { ...settings.privacy, trackerProtection: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="font-semibold">Üçüncü Taraf Çerezlerini Engelle</div>
                    <div className="text-[var(--mog-text-muted)]">
                      Siteler arası takip çerezlerinin depolanmasını kısıtlar
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.privacy.blockThirdPartyCookies}
                    onChange={(e) =>
                      onUpdateSettings({
                        privacy: { ...settings.privacy, blockThirdPartyCookies: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>

                <div className="pt-3 border-t border-[var(--mog-border)] space-y-3">
                  <div className="font-semibold">Tarama Verilerini Temizle</div>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clearOpts.cookies}
                        onChange={(e) => setClearOpts({ ...clearOpts, cookies: e.target.checked })}
                      />
                      Çerezler ve Site Verileri
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clearOpts.cache}
                        onChange={(e) => setClearOpts({ ...clearOpts, cache: e.target.checked })}
                      />
                      Önbellek
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={clearOpts.history}
                        onChange={(e) => setClearOpts({ ...clearOpts, history: e.target.checked })}
                      />
                      Tarama Geçmişi
                    </label>
                  </div>
                  <button
                    onClick={() => onClearBrowsingData(clearOpts)}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                  >
                    Seçili Verileri Temizle
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'security' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Güvenlik ve Site İzinleri</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Her Zaman HTTPS Bağlantısına Yükselt</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.httpsFirst}
                    onChange={(e) =>
                      onUpdateSettings({
                        privacy: { ...settings.privacy, httpsFirst: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Güvenli İndirme Kontrolleri</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.safeDownloadCheck}
                    onChange={(e) =>
                      onUpdateSettings({
                        privacy: { ...settings.privacy, safeDownloadCheck: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>

                <div className="pt-3 border-t border-[var(--mog-border)] space-y-2">
                  <div className="font-semibold">Kayıtlı Site İzinleri</div>
                  {Object.entries(settings.privacy.sitePermissions).map(([domain, perms]) => (
                    <div
                      key={domain}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-black/20 border border-[var(--mog-border)]"
                    >
                      <span className="font-semibold">{domain}</span>
                      <div className="flex gap-3">
                        {(['camera', 'mic', 'notifications', 'location'] as const).map((k) => (
                          <label key={k} className="flex items-center gap-1 capitalize">
                            <input
                              type="checkbox"
                              checked={perms[k]}
                              onChange={(e) =>
                                onUpdateSettings({
                                  privacy: {
                                    ...settings.privacy,
                                    sitePermissions: {
                                      ...settings.privacy.sitePermissions,
                                      [domain]: { ...perms, [k]: e.target.checked },
                                    },
                                  },
                                })
                              }
                            />
                            {k === 'camera'
                              ? 'Kamera'
                              : k === 'mic'
                              ? 'Mikrofon'
                              : k === 'notifications'
                              ? 'Bildirim'
                              : 'Konum'}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeCat === 'downloads' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">İndirme Ayarları</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Varsayılan İndirme Klasörü</label>
                  <input
                    type="text"
                    value={settings.downloadLocation}
                    onChange={(e) => onUpdateSettings({ downloadLocation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code"
                  />
                </div>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>İndirmeden Önce Dosyanın Nereye Kaydedileceğini Sor</span>
                  <input
                    type="checkbox"
                    checked={settings.askBeforeDownload}
                    onChange={(e) => onUpdateSettings({ askBeforeDownload: e.target.checked })}
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
              </div>
            </div>
          )}

          {activeCat === 'performance' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Performans ve Kaynak Yönetimi</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Donanım Hızlandırmayı Kullan</span>
                  <input
                    type="checkbox"
                    checked={settings.performance.hardwareAcceleration}
                    onChange={(e) =>
                      onUpdateSettings({
                        performance: { ...settings.performance, hardwareAcceleration: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Widget'ları Gerektiğinde Yükle (Lazy Load)</span>
                  <input
                    type="checkbox"
                    checked={settings.performance.lazyLoadWidgets}
                    onChange={(e) =>
                      onUpdateSettings({
                        performance: { ...settings.performance, lazyLoadWidgets: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Arka Plan İşlemlerini Azalt</span>
                  <input
                    type="checkbox"
                    checked={settings.performance.reduceBackgroundProcesses}
                    onChange={(e) =>
                      onUpdateSettings({
                        performance: {
                          ...settings.performance,
                          reduceBackgroundProcesses: e.target.checked,
                        },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
              </div>
            </div>
          )}

          {activeCat === 'devcenter' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Developer Center Tercihleri</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Varsayılan Başlangıç Aracı</label>
                  <select
                    value={settings.devCenterDefaultTool}
                    onChange={(e) => onUpdateSettings({ devCenterDefaultTool: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value="json-formatter">JSON Biçimlendirici</option>
                    <option value="api-tester">API İstek Test Aracı</option>
                    <option value="jwt-decoder">JWT Çözücü</option>
                    <option value="regex-tester">Regex Test Aracı</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'ai' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">MOG AI Asistanı Yapılandırması</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">AI Sağlayıcısı</label>
                  <select
                    value={settings.ai.provider}
                    onChange={(e) => {
                      const p = e.target.value as BrowserSettings['ai']['provider'];
                      const defaults: Record<typeof p, { endpoint: string; model: string }> = {
                        openai: { endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
                        gemini: { endpoint: '', model: 'gemini-2.0-flash' },
                        claude: { endpoint: 'https://api.anthropic.com/v1/messages', model: 'claude-3-5-sonnet-latest' },
                        openrouter: { endpoint: 'https://openrouter.ai/api/v1/chat/completions', model: 'openai/gpt-4o-mini' },
                      };
                      onUpdateSettings({
                        ai: {
                          ...settings.ai,
                          provider: p,
                          endpointUrl: defaults[p].endpoint,
                          model: defaults[p].model,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value="openai">OpenAI Uyumlu API</option>
                    <option value="gemini">Google Gemini</option>
                    <option value="claude">Anthropic Claude</option>
                    <option value="openrouter">OpenRouter</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Model Adı</label>
                  <input
                    type="text"
                    value={settings.ai.model}
                    onChange={(e) =>
                      onUpdateSettings({ ai: { ...settings.ai, model: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code"
                  />
                </div>

                {(settings.ai.provider === 'openai' || settings.ai.provider === 'openrouter') && (
                  <div>
                    <label className="block font-semibold mb-1">API Uç Noktası (Endpoint)</label>
                    <input
                      type="text"
                      value={settings.ai.endpointUrl}
                      onChange={(e) =>
                        onUpdateSettings({ ai: { ...settings.ai, endpointUrl: e.target.value } })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold mb-1">API Anahtarı (Yerel Olarak Şifreli Saklanır)</label>
                  <input
                    type="password"
                    value={settings.ai.apiKey}
                    onChange={(e) =>
                      onUpdateSettings({ ai: { ...settings.ai, apiKey: e.target.value } })
                    }
                    placeholder="sk-..."
                    className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] font-mono-code"
                  />
                </div>

                <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-[var(--mog-border)]">
                  <span>Yalnızca Açık İzinde Aktif Sayfa İçeriğini AI ile Paylaş</span>
                  <input
                    type="checkbox"
                    checked={settings.ai.allowPageContext}
                    onChange={(e) =>
                      onUpdateSettings({
                        ai: { ...settings.ai, allowPageContext: e.target.checked },
                      })
                    }
                    className="accent-[var(--mog-primary)]"
                  />
                </label>
              </div>
            </div>
          )}

          {activeCat === 'shortcuts' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Klavye Kısayolları Düzenleyicisi</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-2.5 text-xs">
                {shortcuts.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 border border-[var(--mog-border)]"
                  >
                    <span className="font-medium">{sc.action}</span>
                    <input
                      type="text"
                      value={sc.keys}
                      onChange={(e) => onUpdateShortcut(sc.id, e.target.value)}
                      className="w-36 px-2.5 py-1 rounded-lg bg-black/40 border border-[var(--mog-border)] text-center font-mono-code"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeCat === 'profiles' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Kullanıcı Profilleri</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-3 text-xs">
                {profiles.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-[var(--mog-border)]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white"
                        style={{ backgroundColor: p.color }}
                      >
                        {p.avatarLetter}
                      </span>
                      <div>
                        <div className="font-semibold">{p.name}</div>
                        <div className="text-[10px] text-[var(--mog-text-muted)]">
                          {p.isGuest ? 'Geçici Misafir Oturumu' : 'Kalıcı Yerel Profil'}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectProfile(p.id)}
                      className={`px-3 py-1.5 rounded-xl font-semibold ${
                        p.id === activeProfileId ? 'mog-btn-primary' : 'bg-white/10 hover:bg-white/15'
                      }`}
                    >
                      {p.id === activeProfileId ? 'Aktif Profil' : 'Geçiş Yap'}
                    </button>
                  </div>
                ))}

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    placeholder="Yeni profil adı..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)]"
                  />
                  <button
                    onClick={() => {
                      if (!newProfileName.trim()) return;
                      onCreateProfile(newProfileName.trim());
                      setNewProfileName('');
                    }}
                    className="px-4 py-2 rounded-xl mog-btn-primary font-semibold"
                  >
                    Profil Oluştur
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'language' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Dil ve Bölge</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Arayüz Dili</label>
                  <select
                    value={settings.language}
                    onChange={(e) => onUpdateSettings({ language: e.target.value as 'tr' | 'en' })}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-[var(--mog-border)]"
                  >
                    <option value="tr">Türkçe (Varsayılan — Tam Destek)</option>
                    <option value="en">İngilizce (Genişletilebilir Dil Paketi)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeCat === 'data' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Veri Yönetimi ve Yedekleme</h2>
              <div className="mog-glass rounded-2xl p-5 space-y-4 text-xs">
                <div className="flex items-center gap-2 text-[var(--mog-text-muted)]">
                  <HardDrive size={15} />
                  <span>Tüm verileriniz yerel SQLite / tarayıcı deposunda güvenle saklanır.</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={onExportAllData}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl mog-btn-primary font-semibold"
                  >
                    <Download size={14} /> Tüm Verileri Dışa Aktar
                  </button>
                  <label className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer font-semibold">
                    <Upload size={14} /> Yedekten İçe Aktar
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        f.text().then(onImportAllData);
                      }}
                    />
                  </label>
                  <button
                    onClick={onResetAllData}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white font-semibold"
                  >
                    <Trash2 size={14} /> Fabrika Ayarlarına Sıfırla
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
