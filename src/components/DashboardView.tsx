import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Code2,
  Download,
  GripVertical,
  LayoutTemplate,
  MapPin,
  MoreVertical,
  Newspaper,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import {
  BrowserStats,
  DashboardBackground,
  DashboardLayoutPreset,
  DashboardWidgetConfig,
  DownloadItem,
  HistoryItem,
  NoteItem,
  QuickAccessSite,
  SearchEngine,
  TodoItem,
  WidgetType,
} from '@/types/browser';
import mogIconImg from '@/assets/mog-icon.png';
import mogNebulaBg from '@/assets/mog-nebula-bg.jpg';

interface DashboardViewProps {
  searchEngine: SearchEngine;
  quickAccess: QuickAccessSite[];
  history: HistoryItem[];
  downloads: DownloadItem[];
  todos: TodoItem[];
  notes: NoteItem[];
  stats: BrowserStats;
  widgets: DashboardWidgetConfig[];
  layoutPresets: DashboardLayoutPreset[];
  dashboardBg: DashboardBackground;
  weatherCity: string;
  columns: 2 | 3;
  isDarkTheme: boolean;
  onSearchOrNavigate: (input: string) => void;
  onAddQuickAccess: (site: Omit<QuickAccessSite, 'id'>) => void;
  onRemoveQuickAccess: (id: string) => void;
  onToggleTodo: (id: string) => void;
  onAddTodo: (text: string) => void;
  onDeleteTodo: (id: string) => void;
  onToggleDownloadPause: (id: string) => void;
  onUpdateWidgets: (widgets: DashboardWidgetConfig[]) => void;
  onSaveLayoutPreset: (name: string) => void;
  onApplyLayoutPreset: (presetId: string) => void;
  onUpdateDashboardBg: (bg: DashboardBackground) => void;
  onUpdateWeatherCity: (city: string) => void;
  onOpenInternal: (page: string, subTool?: string) => void;
}

const CITY_COORDS: Record<string, { lat: number; lon: number; fallbackTemp: number }> = {
  İstanbul: { lat: 41.0082, lon: 28.9784, fallbackTemp: 12 },
  Ankara: { lat: 39.9334, lon: 32.8597, fallbackTemp: 8 },
  İzmir: { lat: 38.4237, lon: 27.1428, fallbackTemp: 16 },
  Antalya: { lat: 36.8969, lon: 30.7133, fallbackTemp: 18 },
  Bursa: { lat: 40.1885, lon: 29.061, fallbackTemp: 11 },
};

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  searchEngine,
  quickAccess,
  history,
  downloads,
  todos,
  notes,
  stats,
  widgets,
  layoutPresets,
  dashboardBg,
  weatherCity,
  columns,
  isDarkTheme,
  onSearchOrNavigate,
  onAddQuickAccess,
  onRemoveQuickAccess,
  onToggleTodo,
  onAddTodo,
  onDeleteTodo,
  onToggleDownloadPause,
  onUpdateWidgets,
  onSaveLayoutPreset,
  onApplyLayoutPreset,
  onUpdateDashboardBg,
  onUpdateWeatherCity,
  onOpenInternal,
}) => {
  const [now, setNow] = useState(new Date());
  const [query, setQuery] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);
  const [showAddSiteModal, setShowAddSiteModal] = useState(false);
  const [newSiteTitle, setNewSiteTitle] = useState('');
  const [newSiteUrl, setNewSiteUrl] = useState('');
  const [newTodoText, setNewTodoText] = useState('');
  const [presetNameInput, setPresetNameInput] = useState('');
  const [calMonthOffset, setCalMonthOffset] = useState(0);
  const [statsRange, setStatsRange] = useState<'today' | 'week'>('today');

  const [weatherData, setWeatherData] = useState<{
    temp: number;
    high: number;
    low: number;
    condition: string;
  }>({
    temp: CITY_COORDS[weatherCity]?.fallbackTemp ?? 12,
    high: 15,
    low: 8,
    condition: 'Parçalı Bulutlu',
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const coords = CITY_COORDS[weatherCity] || CITY_COORDS['İstanbul'];
    let cancelled = false;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
    )
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.current) return;
        const code = d.current.weather_code as number;
        const cond =
          code === 0
            ? 'Açık Güneşli'
            : code <= 3
            ? 'Parçalı Bulutlu'
            : code <= 67
            ? 'Yağmurlu'
            : 'Bulutlu';
        setWeatherData({
          temp: Math.round(d.current.temperature_2m),
          high: Math.round(d.daily?.temperature_2m_max?.[0] ?? coords.fallbackTemp + 3),
          low: Math.round(d.daily?.temperature_2m_min?.[0] ?? coords.fallbackTemp - 4),
          condition: cond,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setWeatherData({
            temp: coords.fallbackTemp,
            high: coords.fallbackTemp + 3,
            low: coords.fallbackTemp - 4,
            condition: 'Parçalı Bulutlu',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [weatherCity]);

  const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = `${now.getDate()} ${TR_MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const dayStr = TR_DAYS[now.getDay()];

  const sortedWidgets = useMemo(
    () => [...widgets].sort((a, b) => a.order - b.order),
    [widgets]
  );

  const visibleWidgets = sortedWidgets.filter((w) => w.visible);

  const handleWidgetDrop = (targetId: string) => {
    if (!draggedWidgetId || draggedWidgetId === targetId) return;
    const list = [...sortedWidgets];
    const fromIdx = list.findIndex((w) => w.id === draggedWidgetId);
    const toIdx = list.findIndex((w) => w.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    onUpdateWidgets(list.map((w, i) => ({ ...w, order: i })));
    setDraggedWidgetId(null);
  };

  const toggleWidgetVisible = (id: string) => {
    onUpdateWidgets(widgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)));
  };

  const cycleWidgetSize = (id: string) => {
    const order: Array<'1x1' | '2x1' | '1x2'> = ['1x1', '2x1', '1x2'];
    onUpdateWidgets(
      widgets.map((w) => {
        if (w.id !== id) return w;
        const next = order[(order.indexOf(w.size) + 1) % order.length];
        return { ...w, size: next };
      })
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateDashboardBg({ type: 'custom', value: reader.result, blurOverlay: 4 });
      }
    };
    reader.readAsDataURL(file);
  };

  const bgStyle: React.CSSProperties = useMemo(() => {
    if (dashboardBg.type === 'nebula') {
      return {
        backgroundImage: isDarkTheme
          ? `linear-gradient(180deg, rgba(8,6,18,0.45) 0%, rgba(8,6,18,0.82) 100%), url(${mogNebulaBg})`
          : `linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(241,245,249,0.92) 100%), url(${mogNebulaBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (dashboardBg.type === 'custom' && dashboardBg.value) {
      return {
        backgroundImage: `linear-gradient(180deg, rgba(8,6,18,0.4) 0%, rgba(8,6,18,0.85) 100%), url(${dashboardBg.value})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (dashboardBg.type === 'gradient') {
      return { backgroundImage: dashboardBg.value };
    }
    return { backgroundColor: dashboardBg.value || 'var(--mog-bg)' };
  }, [dashboardBg, isDarkTheme]);

  // Calendar calculation
  const calDate = new Date(now.getFullYear(), now.getMonth() + calMonthOffset, 1);
  const calMonthName = `${TR_MONTHS[calDate.getMonth()]} ${calDate.getFullYear()}`;
  const daysInMonth = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate();
  const startDayIndex = (calDate.getDay() + 6) % 7; // Monday = 0
  const calCells = useMemo(() => {
    const cells: Array<{ day: number; currentMonth: boolean }> = [];
    const prevDays = new Date(calDate.getFullYear(), calDate.getMonth(), 0).getDate();
    for (let i = startDayIndex - 1; i >= 0; i--) {
      cells.push({ day: prevDays - i, currentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, currentMonth: true });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: cells.length - (startDayIndex + daysInMonth) + 1, currentMonth: false });
    }
    return cells;
  }, [calDate, daysInMonth, startDayIndex]);

  const renderWidgetContent = (type: WidgetType) => {
    switch (type) {
      case 'stats': {
        const multiplier = statsRange === 'week' ? 6 : 1;
        const hours = ((stats.activeMinutesToday * multiplier) / 60).toFixed(1);
        const visited = stats.visitedToday * multiplier;
        const dlCount = stats.downloadsToday * multiplier;
        const searches = stats.searchesToday * multiplier;

        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[var(--mog-primary)]" />
                <span>Tarayıcı İstatistikleri</span>
              </div>
              <select
                value={statsRange}
                onChange={(e) => setStatsRange(e.target.value as 'today' | 'week')}
                className="px-2 py-0.5 rounded-lg bg-white/10 border border-[var(--mog-border)] text-[11px] focus:outline-none"
              >
                <option value="today">Bugün</option>
                <option value="week">Bu Hafta</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="7"
                    fill="none"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    stroke="var(--mog-primary)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="207"
                    strokeDashoffset="52"
                    fill="none"
                  />
                </svg>
                <div className="absolute text-center leading-tight">
                  <div className="text-base font-bold">{hours}</div>
                  <div className="text-[10px] text-[var(--mog-text-muted)]">saat</div>
                </div>
              </div>

              <div className="flex-1 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--mog-text-muted)]">• Ziyaret Edilen Sayfa</span>
                  <span className="font-bold">{visited}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--mog-text-muted)]">• İndirilen Dosya</span>
                  <span className="font-bold">{dlCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--mog-text-muted)]">• Arama Sayısı</span>
                  <span className="font-bold">{searches}</span>
                </div>
              </div>
            </div>

            {/* Area Sparkline */}
            <svg viewBox="0 0 240 36" className="w-full h-9 overflow-visible">
              <defs>
                <linearGradient id="mogSparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--mog-primary)" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="var(--mog-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,32 L22,26 L44,29 L66,18 L88,22 L110,12 L132,19 L154,10 L176,16 L198,6 L220,14 L240,8 L240,36 L0,36 Z"
                fill="url(#mogSparkGrad)"
              />
              <polyline
                fill="none"
                stroke="var(--mog-accent)"
                strokeWidth="2"
                points="0,32 22,26 44,29 66,18 88,22 110,12 132,19 154,10 176,16 198,6 220,14 240,8"
              />
            </svg>
          </div>
        );
      }

      case 'recent':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Son Ziyaret Edilenler</span>
              <button
                onClick={() => onOpenInternal('history')}
                className="text-[11px] text-[var(--mog-accent)] hover:underline flex items-center gap-0.5"
              >
                Tümünü Gör <ArrowRight size={11} />
              </button>
            </div>
            <div className="space-y-2">
              {history.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSearchOrNavigate(item.url)}
                  className="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold shrink-0">
                      {item.title.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{item.title}</div>
                      <div className="text-[10px] text-[var(--mog-text-muted)] truncate">
                        {item.url}
                      </div>
                    </div>
                  </div>
                  <MoreVertical size={13} className="text-[var(--mog-text-muted)] shrink-0" />
                </div>
              ))}
              {history.length === 0 && (
                <p className="text-xs text-[var(--mog-text-muted)] py-4 text-center">
                  Henüz ziyaret geçmişi yok.
                </p>
              )}
            </div>
          </div>
        );

      case 'weather':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <CloudSun size={15} className="text-amber-400" />
                <span>Hava Durumu</span>
              </div>
              <select
                value={weatherCity}
                onChange={(e) => onUpdateWeatherCity(e.target.value)}
                className="px-2 py-0.5 rounded-lg bg-white/10 border border-[var(--mog-border)] text-[11px] focus:outline-none"
              >
                {Object.keys(CITY_COORDS).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <div className="flex items-center gap-1 text-xs text-[var(--mog-text-muted)]">
                  <span>{weatherCity}</span>
                  <MapPin size={11} className="text-[var(--mog-accent)]" />
                </div>
                <div className="text-3xl font-bold mt-1">{weatherData.temp}°C</div>
                <div className="text-xs text-[var(--mog-text-muted)] mt-0.5">
                  {weatherData.condition}
                </div>
              </div>
              <CloudSun size={54} className="text-amber-300 drop-shadow-lg" />
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--mog-text-muted)] pt-2 border-t border-[var(--mog-border)]">
              <span>En Yüksek: {weatherData.high}°C</span>
              <span>En Düşük: {weatherData.low}°C</span>
            </div>
          </div>
        );

      case 'downloads': {
        const latest = downloads[0];
        const pct =
          latest && latest.totalBytes > 0
            ? Math.round((latest.receivedBytes / latest.totalBytes) * 100)
            : 0;
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Download size={14} className="text-[var(--mog-accent)]" />
                <span>Son İndirmeler</span>
              </div>
              <button
                onClick={() => onOpenInternal('downloads')}
                className="text-[11px] text-[var(--mog-accent)] hover:underline flex items-center gap-0.5"
              >
                Tümünü Gör <ArrowRight size={11} />
              </button>
            </div>

            {latest ? (
              <div className="p-3 rounded-xl bg-black/25 border border-[var(--mog-border)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={mogIconImg} alt="" className="w-7 h-7 rounded-lg shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{latest.filename}</div>
                      <div className="text-[10px] text-[var(--mog-text-muted)]">
                        {formatBytes(latest.receivedBytes)} / {formatBytes(latest.totalBytes)}
                      </div>
                    </div>
                  </div>
                  {latest.state !== 'completed' && (
                    <button
                      onClick={() => onToggleDownloadPause(latest.id)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
                      title={latest.state === 'paused' ? 'Devam Et' : 'Duraklat'}
                    >
                      {latest.state === 'paused' ? <Play size={13} /> : <Pause size={13} />}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--mog-primary)] to-[var(--mog-accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold">%{pct}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--mog-text-muted)] py-4 text-center">
                Aktif veya geçmiş indirme yok.
              </p>
            )}
          </div>
        );
      }

      case 'calendar':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <CalendarIcon size={14} className="text-[var(--mog-accent)]" />
                <span>Takvim</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  onClick={() => setCalMonthOffset((o) => o - 1)}
                  className="p-0.5 rounded hover:bg-white/10"
                >
                  <ChevronLeft size={13} />
                </button>
                <span className="font-medium">{calMonthName}</span>
                <button
                  onClick={() => setCalMonthOffset((o) => o + 1)}
                  className="p-0.5 rounded hover:bg-white/10"
                >
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[var(--mog-text-muted)] font-semibold">
              {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {calCells.slice(0, 21).map((cell, idx) => {
                const isToday =
                  calMonthOffset === 0 && cell.currentMonth && cell.day === now.getDate();
                return (
                  <div
                    key={idx}
                    className={`py-1 rounded-lg ${
                      isToday
                        ? 'mog-btn-primary font-bold'
                        : cell.currentMonth
                        ? 'hover:bg-white/10'
                        : 'opacity-30'
                    }`}
                  >
                    {cell.day}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'todos':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Check size={14} className="text-[var(--mog-accent)]" />
                <span>Yapılacaklar Listesi</span>
              </div>
              <span className="text-[11px] text-[var(--mog-text-muted)]">
                {todos.filter((t) => t.done).length}/{todos.length}
              </span>
            </div>

            <div className="space-y-1.5 max-h-28 overflow-y-auto mog-scrollbar">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-white/5"
                >
                  <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={todo.done}
                      onChange={() => onToggleTodo(todo.id)}
                      className="accent-[var(--mog-primary)] rounded"
                    />
                    <span
                      className={`text-xs truncate ${
                        todo.done ? 'line-through text-[var(--mog-text-muted)]' : ''
                      }`}
                    >
                      {todo.text}
                    </span>
                  </label>
                  <button
                    onClick={() => onDeleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300"
                    title="Sil"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTodoText.trim()) return;
                onAddTodo(newTodoText.trim());
                setNewTodoText('');
              }}
              className="flex items-center gap-1.5 pt-1"
            >
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="Yeni görev ekle..."
                className="flex-1 px-2.5 py-1 rounded-lg bg-black/25 border border-[var(--mog-border)] text-[11px] focus:outline-none focus:border-[var(--mog-primary)]"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg mog-btn-primary text-[11px] font-semibold"
              >
                Ekle
              </button>
            </form>
          </div>
        );

      case 'notes':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <StickyNote size={14} className="text-[var(--mog-accent)]" />
                <span>Hızlı Notlar</span>
              </div>
              <button
                onClick={() => onOpenInternal('notes')}
                className="text-[11px] text-[var(--mog-accent)] hover:underline"
              >
                Notları Aç →
              </button>
            </div>
            {notes[0] ? (
              <div className="p-2.5 rounded-xl bg-black/20 border border-[var(--mog-border)] text-xs space-y-1">
                <div className="font-semibold">{notes[0].title}</div>
                <div className="text-[11px] text-[var(--mog-text-muted)] line-clamp-3 whitespace-pre-line">
                  {notes[0].content}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--mog-text-muted)]">Not bulunmuyor.</p>
            )}
          </div>
        );

      case 'devtools':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Code2 size={14} className="text-[var(--mog-accent)]" />
                <span>Geliştirici Araçları</span>
              </div>
              <button
                onClick={() => onOpenInternal('devcenter')}
                className="text-[11px] text-[var(--mog-accent)] hover:underline"
              >
                Merkezi Aç →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {[
                { id: 'json-formatter', label: 'JSON Biçimlendir' },
                { id: 'jwt-decoder', label: 'JWT Çözücü' },
                { id: 'api-tester', label: 'API Test Aracı' },
                { id: 'regex-tester', label: 'Regex Test' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => onOpenInternal('devcenter', item.id)}
                  className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-[var(--mog-primary)]/20 border border-[var(--mog-border)] text-left font-medium transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        );

      case 'news':
        return (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Newspaper size={14} className="text-[var(--mog-accent)]" />
              <span>Teknoloji ve Yazılım Akışı</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { title: 'TypeScript 5.9 ile Yeni Performans İyileştirmeleri', src: 'Geliştirici Bülteni', url: 'https://devblogs.microsoft.com/typescript/' },
                { title: 'Chromium Motoru Güvenlik ve Bellek Optimizasyonları', src: 'Web Platformu', url: 'https://developer.chrome.com/blog' },
              ].map((n, i) => (
                <button
                  key={i}
                  onClick={() => onSearchOrNavigate(n.url)}
                  className="p-2.5 rounded-xl bg-black/20 hover:bg-white/10 border border-[var(--mog-border)] text-left transition-colors"
                >
                  <div className="text-xs font-medium line-clamp-1">{n.title}</div>
                  <div className="text-[10px] text-[var(--mog-text-muted)] mt-1">{n.src}</div>
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      style={bgStyle}
      className="flex-1 h-full overflow-y-auto mog-scrollbar relative p-5 md:p-7"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Row: Brand + Big Clock + Weather Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={mogIconImg}
              alt="MOG Browser"
              className="w-12 h-12 rounded-2xl shadow-[0_0_24px_-4px_var(--mog-primary)]"
            />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">MOG Browser</h1>
              <p className="text-xs text-[var(--mog-text-muted)]">
                Sınırsız keşif, sınırsız olasılık.
              </p>
            </div>
          </div>

          {/* Center Digital Clock */}
          <div className="flex items-center gap-4">
            <span className="text-5xl font-bold tracking-tight tabular-nums">{timeStr}</span>
            <div className="text-xs leading-relaxed">
              <div className="font-semibold">{dateStr}</div>
              <div className="text-[var(--mog-text-muted)]">{dayStr}</div>
            </div>
          </div>

          {/* Right Quick Weather & Edit Button */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <CloudSun size={28} className="text-amber-300" />
              <div className="text-xs">
                <div className="text-lg font-bold leading-none">{weatherData.temp}°C</div>
                <div className="text-[11px] text-[var(--mog-text-muted)]">
                  {weatherCity} · {weatherData.condition}
                </div>
              </div>
            </div>
            <button
              onClick={() => setEditMode((e) => !e)}
              title="Dashboard'ı Özelleştir"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                editMode
                  ? 'mog-btn-primary'
                  : 'mog-glass hover:border-[var(--mog-primary)]/60'
              }`}
            >
              <SlidersHorizontal size={13} />
              <span>{editMode ? 'Düzenlemeyi Bitir' : 'Özelleştir'}</span>
            </button>
          </div>
        </div>

        {/* Center Search Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            onSearchOrNavigate(query.trim());
            setQuery('');
          }}
          className="max-w-2xl mx-auto"
        >
          <div className="flex items-center gap-3 h-12 px-3 rounded-full mog-glass border border-[var(--mog-primary)]/40 focus-within:border-[var(--mog-primary)] shadow-[0_8px_36px_-10px_rgba(0,0,0,0.65)] transition-all">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow"
              style={{ backgroundColor: searchEngine.color }}
              title={`Aktif Arama Motoru: ${searchEngine.name}`}
            >
              {searchEngine.shortTag}
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`${searchEngine.name}'da arama yap veya bir URL girin...`}
              className="flex-1 bg-transparent text-sm placeholder:text-[var(--mog-text-muted)] focus:outline-none"
            />
            <button
              type="submit"
              title="Ara veya Git"
              className="w-8 h-8 rounded-full mog-btn-primary flex items-center justify-center shrink-0"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </form>

        {/* Quick Access Grid */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {quickAccess.map((site) => (
            <div
              key={site.id}
              onClick={() => onSearchOrNavigate(site.url)}
              className="group relative w-[86px] h-[82px] mog-glass rounded-2xl flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-[var(--mog-primary)]/60 hover:-translate-y-0.5 transition-all"
            >
              {editMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveQuickAccess(site.id);
                  }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                  title="Kaldır"
                >
                  <X size={11} />
                </button>
              )}
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-md"
                style={{ backgroundColor: site.bgColor }}
              >
                {site.letter}
              </div>
              <span className="text-[11px] font-medium truncate max-w-[74px]">{site.title}</span>
            </div>
          ))}

          <button
            onClick={() => setShowAddSiteModal(true)}
            className="w-[86px] h-[82px] mog-glass rounded-2xl flex flex-col items-center justify-center gap-1.5 hover:border-[var(--mog-primary)]/60 hover:-translate-y-0.5 transition-all text-[var(--mog-text-muted)] hover:text-[var(--mog-text)]"
          >
            <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
              <Plus size={18} />
            </div>
            <span className="text-[11px] font-medium">Ekle</span>
          </button>
        </div>

        {/* Customization Drawer when editMode is active */}
        {editMode && (
          <div className="mog-glass rounded-2xl p-4 space-y-4 border border-[var(--mog-primary)]/50 mog-animate-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold">
                <LayoutTemplate size={15} className="text-[var(--mog-accent)]" />
                <span>Dashboard Düzeni ve Arka Plan Özelleştirme</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {layoutPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => onApplyLayoutPreset(preset.id)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[var(--mog-primary)]/25 text-[11px] font-medium"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Widget toggles */}
            <div>
              <div className="text-[11px] text-[var(--mog-text-muted)] mb-2">
                Widget'ları ekleyin/gizleyin (sürükle-bırak ile sıralayın):
              </div>
              <div className="flex flex-wrap gap-2">
                {sortedWidgets.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => toggleWidgetVisible(w.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      w.visible
                        ? 'bg-[var(--mog-primary)]/25 border-[var(--mog-primary)] text-white'
                        : 'bg-black/20 border-[var(--mog-border)] text-[var(--mog-text-muted)]'
                    }`}
                  >
                    {w.visible ? '✓ ' : '+ '}
                    {w.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Background Picker + Save Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--mog-border)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[var(--mog-text-muted)]">Arka Plan:</span>
                <button
                  onClick={() =>
                    onUpdateDashboardBg({ type: 'nebula', value: 'nebula-default', blurOverlay: 0 })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px]"
                >
                  Kozmik Nebula
                </button>
                <button
                  onClick={() =>
                    onUpdateDashboardBg({
                      type: 'gradient',
                      value: 'linear-gradient(135deg, #0f0728 0%, #1e1044 50%, #090612 100%)',
                      blurOverlay: 0,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px]"
                >
                  Mor Gradient
                </button>
                <button
                  onClick={() =>
                    onUpdateDashboardBg({ type: 'solid', value: '#050509', blurOverlay: 0 })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px]"
                >
                  Düz Koyu
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-[var(--mog-primary)]/25 hover:bg-[var(--mog-primary)]/40 text-[11px] cursor-pointer">
                  Görsel Yükle
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!presetNameInput.trim()) return;
                  onSaveLayoutPreset(presetNameInput.trim());
                  setPresetNameInput('');
                }}
                className="flex items-center gap-2 justify-end"
              >
                <input
                  type="text"
                  value={presetNameInput}
                  onChange={(e) => setPresetNameInput(e.target.value)}
                  placeholder="Yeni düzen adı..."
                  className="px-2.5 py-1 rounded-lg bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none"
                />
                <button type="submit" className="px-3 py-1 rounded-lg mog-btn-primary text-xs font-semibold">
                  Düzeni Kaydet
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Draggable Widget Grid */}
        <div
          className={`grid gap-4 ${
            columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          {visibleWidgets.map((widget) => (
            <div
              key={widget.id}
              draggable={editMode}
              onDragStart={() => setDraggedWidgetId(widget.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleWidgetDrop(widget.id)}
              className={`mog-glass rounded-2xl p-4 transition-all ${
                widget.size === '2x1' ? 'md:col-span-2' : widget.size === '1x2' ? 'md:row-span-2' : ''
              } ${editMode ? 'ring-1 ring-[var(--mog-primary)]/60 cursor-grab' : ''}`}
            >
              {editMode && (
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--mog-border)] text-[11px]">
                  <div className="flex items-center gap-1.5 text-[var(--mog-accent)] font-semibold">
                    <GripVertical size={13} />
                    <span>{widget.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => cycleWidgetSize(widget.id)}
                      className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20"
                      title="Boyut Değiştir"
                    >
                      {widget.size}
                    </button>
                    <button
                      onClick={() => toggleWidgetVisible(widget.id)}
                      className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                      title="Gizle"
                    >
                      Gizle
                    </button>
                  </div>
                </div>
              )}

              {renderWidgetContent(widget.type)}
            </div>
          ))}
        </div>

        {visibleWidgets.length === 0 && (
          <div className="mog-glass rounded-2xl p-8 text-center space-y-2">
            <Sparkles size={24} className="mx-auto text-[var(--mog-accent)]" />
            <p className="text-sm font-semibold">Tüm widget'lar gizlenmiş durumda</p>
            <button
              onClick={() => onApplyLayoutPreset('preset-default')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl mog-btn-primary text-xs font-semibold"
            >
              <RotateCcw size={13} /> Varsayılan Düzeni Geri Yükle
            </button>
          </div>
        )}
      </div>

      {/* Add Quick Access Modal */}
      {showAddSiteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSiteTitle.trim() || !newSiteUrl.trim()) return;
              const formattedUrl = newSiteUrl.startsWith('http')
                ? newSiteUrl.trim()
                : `https://${newSiteUrl.trim()}`;
              onAddQuickAccess({
                title: newSiteTitle.trim(),
                url: formattedUrl,
                bgColor: '#7c3aed',
                letter: newSiteTitle.trim().slice(0, 2).toUpperCase(),
              });
              setNewSiteTitle('');
              setNewSiteUrl('');
              setShowAddSiteModal(false);
            }}
            className="w-full max-w-sm mog-glass rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Hızlı Erişim Sitesi Ekle</h3>
              <button
                type="button"
                onClick={() => setShowAddSiteModal(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X size={15} />
              </button>
            </div>
            <input
              type="text"
              required
              autoFocus
              value={newSiteTitle}
              onChange={(e) => setNewSiteTitle(e.target.value)}
              placeholder="Site Adı (Örn: Stack Overflow)"
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
            />
            <input
              type="text"
              required
              value={newSiteUrl}
              onChange={(e) => setNewSiteUrl(e.target.value)}
              placeholder="URL (Örn: https://stackoverflow.com)"
              className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[var(--mog-border)] text-xs focus:outline-none focus:border-[var(--mog-primary)]"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddSiteModal(false)}
                className="px-3 py-1.5 rounded-xl text-xs hover:bg-white/10"
              >
                İptal
              </button>
              <button type="submit" className="px-4 py-1.5 rounded-xl mog-btn-primary text-xs font-semibold">
                Ekle
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
