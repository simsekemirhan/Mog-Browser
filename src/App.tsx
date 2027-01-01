import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Code2,
  Columns2,
  PanelLeft,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BookmarkItem,
  BrowserSettings,
  BrowserStats,
  BrowserTab,
  DashboardLayoutPreset,
  DashboardWidgetConfig,
  DownloadItem,
  HistoryItem,
  KeyboardShortcut,
  LayoutPreferences,
  NoteItem,
  QuickAccessSite,
  ScreenshotItem,
  SearchEngine,
  SidebarToolItem,
  TabGroup,
  ThemeDefinition,
  TodoItem,
  UserProfile,
  Workspace,
} from '@/types/browser';
import { applyThemeToDom, PRESET_THEMES } from '@/data/themes';
import {
  DEFAULT_BOOKMARKS,
  DEFAULT_DOWNLOADS,
  DEFAULT_HISTORY,
  DEFAULT_LAYOUT_PREFS,
  DEFAULT_LAYOUT_PRESETS,
  DEFAULT_NOTES,
  DEFAULT_PROFILES,
  DEFAULT_QUICK_ACCESS,
  DEFAULT_SEARCH_ENGINES,
  DEFAULT_SETTINGS,
  DEFAULT_SHORTCUTS,
  DEFAULT_SIDEBAR_TOOLS,
  DEFAULT_STATS,
  DEFAULT_TODOS,
  DEFAULT_WIDGETS,
  DEFAULT_WORKSPACES,
} from '@/data/defaults';
import {
  clearAllPersistedData,
  exportAllBrowserData,
  importAllBrowserData,
  loadPersistedJSON,
  savePersistedJSON,
} from '@/services/storage';
import { TabBar } from '@/components/TabBar';
import { AddressToolbar } from '@/components/AddressToolbar';
import { WorkspaceBar } from '@/components/WorkspaceBar';
import { Sidebar } from '@/components/Sidebar';
import { DashboardView } from '@/components/DashboardView';
import { DeveloperCenter } from '@/components/DeveloperCenter';
import { SettingsCenter } from '@/components/SettingsCenter';
import { AIAssistantPanel } from '@/components/AIAssistantPanel';
import { WebViewport } from '@/components/WebViewport';
import {
  BookmarksView,
  DownloadsView,
  HistoryView,
  NotesView,
  ScreenshotsView,
  WorkspacesView,
} from '@/components/FeatureViews';
import mogIconImg from '@/assets/mog-icon.png';

const createTab = (
  url = 'mog://dashboard',
  workspaceId = 'ws-dev',
  title = 'Yeni Sekme'
): BrowserTab => ({
  id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title,
  url,
  workspaceId,
  zoom: 100,
  historyStack: [url],
  historyIndex: 0,
  lastActiveAt: Date.now(),
});

const INTERNAL_TITLES: Record<string, string> = {
  'mog://dashboard': 'Yeni Sekme',
  'mog://bookmarks': 'Yer İmleri',
  'mog://history': 'Tarama Geçmişi',
  'mog://downloads': 'İndirilenler',
  'mog://notes': 'Notlar',
  'mog://devcenter': 'Developer Center',
  'mog://workspaces': 'Çalışma Alanları',
  'mog://screenshots': 'Ekran Görüntüleri',
  'mog://settings': 'Ayarlar',
};

export function App() {
  const isIncognito = useMemo(
    () => new URLSearchParams(window.location.search).get('incognito') === '1',
    []
  );

  const [hydrated, setHydrated] = useState(false);
  const [profiles, setProfiles] = useState<UserProfile[]>(DEFAULT_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string>('prof-main');
  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const isTransientSession = isIncognito || Boolean(activeProfile?.isGuest);

  const [settings, setSettings] = useState<BrowserSettings>(DEFAULT_SETTINGS);
  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>([]);
  const [activeThemeId, setActiveThemeId] = useState<string>('mog-purple');
  const [layout, setLayout] = useState<LayoutPreferences>(DEFAULT_LAYOUT_PREFS);
  const [sidebarTools, setSidebarTools] = useState<SidebarToolItem[]>(DEFAULT_SIDEBAR_TOOLS);

  const [workspaces, setWorkspaces] = useState<Workspace[]>(DEFAULT_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('ws-dev');
  const [tabs, setTabs] = useState<BrowserTab[]>([createTab('mog://dashboard', 'ws-dev', 'Yeni Sekme')]);
  const [activeTabId, setActiveTabId] = useState<string>('');
  const [closedTabs, setClosedTabs] = useState<BrowserTab[]>([]);
  const [tabGroups, setTabGroups] = useState<TabGroup[]>([]);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(DEFAULT_BOOKMARKS);
  const [history, setHistory] = useState<HistoryItem[]>(DEFAULT_HISTORY);
  const [downloads, setDownloads] = useState<DownloadItem[]>(DEFAULT_DOWNLOADS);
  const [notes, setNotes] = useState<NoteItem[]>(DEFAULT_NOTES);
  const [todos, setTodos] = useState<TodoItem[]>(DEFAULT_TODOS);
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
  const [quickAccess, setQuickAccess] = useState<QuickAccessSite[]>(DEFAULT_QUICK_ACCESS);
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>(DEFAULT_WIDGETS);
  const [layoutPresets, setLayoutPresets] = useState<DashboardLayoutPreset[]>(DEFAULT_LAYOUT_PRESETS);
  const [searchEngines, setSearchEngines] = useState<SearchEngine[]>(DEFAULT_SEARCH_ENGINES);
  const [shortcuts, setShortcuts] = useState<KeyboardShortcut[]>(DEFAULT_SHORTCUTS);
  const [stats, setStats] = useState<BrowserStats>(DEFAULT_STATS);

  // Productivity & UI states
  const [splitViewEnabled, setSplitViewEnabled] = useState(false);
  const [splitUrl, setSplitUrl] = useState('https://developer.mozilla.org');
  const [readingMode, setReadingMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [pipActive, setPipActive] = useState(false);
  const [findInPageOpen, setFindInPageOpen] = useState(false);
  const [translatedNotice, setTranslatedNotice] = useState<string | null>(null);
  const [devCenterInitialTool, setDevCenterInitialTool] = useState<string | undefined>(undefined);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [incognitoLocal, setIncognitoLocal] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Hydrate persistent state
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const [
        savedProfiles,
        savedProfileId,
        savedSettings,
        savedCustomThemes,
        savedThemeId,
        savedLayout,
        savedSidebar,
        savedWorkspaces,
        savedTabs,
        savedActiveTabId,
        savedBookmarks,
        savedHistory,
        savedDownloads,
        savedNotes,
        savedTodos,
        savedScreenshots,
        savedQuickAccess,
        savedWidgets,
        savedPresets,
        savedEngines,
        savedShortcuts,
        savedStats,
      ] = await Promise.all([
        loadPersistedJSON('profiles', DEFAULT_PROFILES),
        loadPersistedJSON('activeProfileId', 'prof-main'),
        loadPersistedJSON('settings', DEFAULT_SETTINGS),
        loadPersistedJSON<ThemeDefinition[]>('customThemes', []),
        loadPersistedJSON('activeThemeId', 'mog-purple'),
        loadPersistedJSON('layout', DEFAULT_LAYOUT_PREFS),
        loadPersistedJSON('sidebarTools', DEFAULT_SIDEBAR_TOOLS),
        loadPersistedJSON('workspaces', DEFAULT_WORKSPACES),
        loadPersistedJSON<BrowserTab[]>('tabs', []),
        loadPersistedJSON('activeTabId', ''),
        loadPersistedJSON('bookmarks', DEFAULT_BOOKMARKS),
        loadPersistedJSON('history', DEFAULT_HISTORY),
        loadPersistedJSON('downloads', DEFAULT_DOWNLOADS),
        loadPersistedJSON('notes', DEFAULT_NOTES),
        loadPersistedJSON('todos', DEFAULT_TODOS),
        loadPersistedJSON<ScreenshotItem[]>('screenshots', []),
        loadPersistedJSON('quickAccess', DEFAULT_QUICK_ACCESS),
        loadPersistedJSON('widgets', DEFAULT_WIDGETS),
        loadPersistedJSON('layoutPresets', DEFAULT_LAYOUT_PRESETS),
        loadPersistedJSON('searchEngines', DEFAULT_SEARCH_ENGINES),
        loadPersistedJSON('shortcuts', DEFAULT_SHORTCUTS),
        loadPersistedJSON('stats', DEFAULT_STATS),
      ]);

      if (!mounted) return;
      setProfiles(savedProfiles);
      setActiveProfileId(savedProfileId);
      setSettings(savedSettings);
      setCustomThemes(savedCustomThemes);
      setActiveThemeId(savedThemeId);
      setLayout(savedLayout);
      setSidebarTools(savedSidebar);
      setWorkspaces(savedWorkspaces);
      setBookmarks(savedBookmarks);
      setHistory(savedHistory);
      setDownloads(savedDownloads);
      setNotes(savedNotes);
      setTodos(savedTodos);
      setScreenshots(savedScreenshots);
      setQuickAccess(savedQuickAccess);
      setWidgets(savedWidgets);
      setLayoutPresets(savedPresets);
      setSearchEngines(savedEngines);
      setShortcuts(savedShortcuts);
      setStats(savedStats);

      if (savedSettings.startupBehavior === 'restore' && savedTabs.length > 0 && !isIncognito) {
        setTabs(savedTabs);
        setActiveTabId(savedActiveTabId || savedTabs[0].id);
        setActiveWorkspaceId(savedTabs[0].workspaceId || 'ws-dev');
      } else {
        const startUrl =
          savedSettings.startupBehavior === 'custom' && savedSettings.startupUrl
            ? savedSettings.startupUrl
            : 'mog://dashboard';
        const initial = createTab(startUrl, 'ws-dev', INTERNAL_TITLES[startUrl] || 'Yeni Sekme');
        setTabs([initial]);
        setActiveTabId(initial.id);
      }
      setHydrated(true);
    };
    init();
    return () => {
      mounted = false;
    };
  }, [isIncognito]);

  // Apply theme CSS variables live
  const allThemes = useMemo(() => [...PRESET_THEMES, ...customThemes], [customThemes]);
  const activeTheme = useMemo(
    () => allThemes.find((t) => t.id === activeThemeId) || PRESET_THEMES[0],
    [allThemes, activeThemeId]
  );

  useEffect(() => {
    applyThemeToDom(activeTheme);
  }, [activeTheme]);

  // Persist changes when hydrated
  useEffect(() => {
    if (!hydrated || isTransientSession) return;
    savePersistedJSON('settings', settings);
    savePersistedJSON('customThemes', customThemes);
    savePersistedJSON('activeThemeId', activeThemeId);
    savePersistedJSON('layout', layout);
    savePersistedJSON('sidebarTools', sidebarTools);
    savePersistedJSON('workspaces', workspaces);
    savePersistedJSON('tabs', tabs);
    savePersistedJSON('activeTabId', activeTabId);
    savePersistedJSON('bookmarks', bookmarks);
    savePersistedJSON('history', history);
    savePersistedJSON('downloads', downloads);
    savePersistedJSON('notes', notes);
    savePersistedJSON('todos', todos);
    savePersistedJSON('screenshots', screenshots);
    savePersistedJSON('quickAccess', quickAccess);
    savePersistedJSON('widgets', widgets);
    savePersistedJSON('layoutPresets', layoutPresets);
    savePersistedJSON('searchEngines', searchEngines);
    savePersistedJSON('shortcuts', shortcuts);
    savePersistedJSON('stats', stats);
    savePersistedJSON('profiles', profiles);
    savePersistedJSON('activeProfileId', activeProfileId);
  }, [
    hydrated,
    isTransientSession,
    settings,
    customThemes,
    activeThemeId,
    layout,
    sidebarTools,
    workspaces,
    tabs,
    activeTabId,
    bookmarks,
    history,
    downloads,
    notes,
    todos,
    screenshots,
    quickAccess,
    widgets,
    layoutPresets,
    searchEngines,
    shortcuts,
    stats,
    profiles,
    activeProfileId,
  ]);

  // Idle Tab Sleep Check
  useEffect(() => {
    if (!settings.performance.tabSleepEnabled) return;
    const interval = setInterval(() => {
      const limitMs = settings.performance.tabSleepMinutes * 60 * 1000;
      const now = Date.now();
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id === activeTabId || t.pinned || t.url.startsWith('mog://')) return t;
          if (now - t.lastActiveAt > limitMs && !t.sleeping) {
            return { ...t, sleeping: true };
          }
          return t;
        })
      );
    }, 30000);
    return () => clearInterval(interval);
  }, [settings.performance.tabSleepEnabled, settings.performance.tabSleepMinutes, activeTabId]);

  // Electron live download events
  useEffect(() => {
    if (!window.mogElectron?.browser?.onDownloadUpdate) return;
    return window.mogElectron.browser.onDownloadUpdate((raw) => {
      const payload = raw as DownloadItem;
      setDownloads((prev) => {
        const exists = prev.some((d) => d.id === payload.id);
        if (exists) {
          return prev.map((d) => (d.id === payload.id ? { ...d, ...payload } : d));
        }
        return [{ ...payload, safetyStatus: 'verified' }, ...prev];
      });
    });
  }, []);

  const workspaceTabs = useMemo(() => {
    const filtered = tabs.filter((t) => t.workspaceId === activeWorkspaceId);
    return filtered.length > 0 ? filtered : tabs;
  }, [tabs, activeWorkspaceId]);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || workspaceTabs[0] || tabs[0],
    [tabs, activeTabId, workspaceTabs]
  );

  const activeSearchEngine = useMemo(
    () => searchEngines.find((e) => e.id === settings.defaultSearchEngineId) || searchEngines[0],
    [searchEngines, settings.defaultSearchEngineId]
  );

  // Navigation resolver
  const navigateTo = useCallback(
    (rawInput: string, targetTabId?: string) => {
      const input = rawInput.trim();
      if (!input) return;

      let resolvedUrl = input;
      let isSearch = false;

      if (!input.startsWith('mog://')) {
        const looksLikeUrl =
          /^https?:\/\//i.test(input) ||
          (/^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/.test(input) && !input.includes(' '));

        if (looksLikeUrl) {
          resolvedUrl = /^https?:\/\//i.test(input)
            ? input
            : `${settings.privacy.httpsFirst ? 'https' : 'http'}://${input}`;
        } else {
          isSearch = true;
          resolvedUrl = activeSearchEngine.searchUrl.replace('{query}', encodeURIComponent(input));
        }
      }

      const title =
        INTERNAL_TITLES[resolvedUrl] ||
        (isSearch ? `${input} — ${activeSearchEngine.name}` : resolvedUrl.replace(/^https?:\/\//, '').split('/')[0]);

      const tId = targetTabId || activeTab?.id;
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== tId) return t;
          const nextStack = [...t.historyStack.slice(0, t.historyIndex + 1), resolvedUrl];
          return {
            ...t,
            url: resolvedUrl,
            title,
            sleeping: false,
            lastActiveAt: Date.now(),
            historyStack: nextStack,
            historyIndex: nextStack.length - 1,
          };
        })
      );

      if (!resolvedUrl.startsWith('mog://') && !isTransientSession) {
        setHistory((prev) => [
          {
            id: `hi-${Date.now()}`,
            title,
            url: resolvedUrl,
            workspaceId: activeWorkspaceId,
            visitedAt: Date.now(),
          },
          ...prev.slice(0, 199),
        ]);
        setStats((s) => ({
          ...s,
          visitedToday: s.visitedToday + 1,
          searchesToday: s.searchesToday + (isSearch ? 1 : 0),
        }));
      }
    },
    [activeSearchEngine, activeTab?.id, activeWorkspaceId, isTransientSession, settings.privacy.httpsFirst]
  );

  const handleNewTab = useCallback(
    (url = 'mog://dashboard') => {
      const nt = createTab(url, activeWorkspaceId, INTERNAL_TITLES[url] || 'Yeni Sekme');
      setTabs((prev) => [...prev, nt]);
      setActiveTabId(nt.id);
    },
    [activeWorkspaceId]
  );

  const handleCloseTab = useCallback(
    (id: string) => {
      setTabs((prev) => {
        const target = prev.find((t) => t.id === id);
        if (target && !target.url.startsWith('mog://dashboard')) {
          setClosedTabs((c) => [target, ...c.slice(0, 14)]);
        }
        const remaining = prev.filter((t) => t.id !== id);
        if (remaining.length === 0) {
          const fresh = createTab('mog://dashboard', activeWorkspaceId, 'Yeni Sekme');
          setActiveTabId(fresh.id);
          return [fresh];
        }
        if (id === activeTabId) {
          const sameWs = remaining.filter((t) => t.workspaceId === activeWorkspaceId);
          setActiveTabId((sameWs[sameWs.length - 1] || remaining[remaining.length - 1]).id);
        }
        return remaining;
      });
    },
    [activeTabId, activeWorkspaceId]
  );

  const handleTakeScreenshot = useCallback(
    async (fullPage = false) => {
      let dataUrl = '';
      if (window.mogElectron?.browser?.captureScreenshot) {
        dataUrl = await window.mogElectron.browser.captureScreenshot(fullPage);
      }
      if (!dataUrl) {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const grad = ctx.createLinearGradient(0, 0, 1280, 720);
          grad.addColorStop(0, activeTheme.bg);
          grad.addColorStop(1, activeTheme.primary);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 1280, 720);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 34px sans-serif';
          ctx.fillText(`MOG Browser — ${activeTab?.title || 'Ekran Görüntüsü'}`, 60, 120);
          ctx.font = '20px monospace';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(activeTab?.url || 'mog://dashboard', 60, 165);
          ctx.fillText(`Tarih: ${new Date().toLocaleString('tr-TR')}`, 60, 205);
          dataUrl = canvas.toDataURL('image/png');
        }
      }
      if (dataUrl) {
        setScreenshots((prev) => [
          {
            id: `sc-${Date.now()}`,
            title: activeTab?.title || 'Ekran Görüntüsü',
            url: activeTab?.url || 'mog://dashboard',
            dataUrl,
            fullPage,
            createdAt: Date.now(),
          },
          ...prev,
        ]);
        notify(fullPage ? 'Tam sayfa ekran görüntüsü kaydedildi' : 'Ekran görüntüsü kaydedildi');
      }
    },
    [activeTab, activeTheme.bg, activeTheme.primary, notify]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleNewTab();
      } else if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        if (activeTab && !activeTab.pinned) handleCloseTab(activeTab.id);
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        if (closedTabs[0]) {
          const ct = closedTabs[0];
          setClosedTabs((prev) => prev.slice(1));
          setTabs((prev) => [...prev, ct]);
          setActiveTabId(ct.id);
        }
      } else if (e.ctrlKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFindInPageOpen((v) => !v);
      } else if (e.key === 'F12') {
        e.preventDefault();
        navigateTo('mog://devcenter');
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusMode((v) => !v);
      } else if (e.ctrlKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setLayout((prev) => ({ ...prev, sidebarVisible: !prev.sidebarVisible }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, closedTabs, handleCloseTab, handleNewTab, navigateTo]);

  const handleBack = () => {
    if (!activeTab || activeTab.historyIndex <= 0) return;
    const nextIdx = activeTab.historyIndex - 1;
    const targetUrl = activeTab.historyStack[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              url: targetUrl,
              title: INTERNAL_TITLES[targetUrl] || targetUrl,
            }
          : t
      )
    );
  };

  const handleForward = () => {
    if (!activeTab || activeTab.historyIndex >= activeTab.historyStack.length - 1) return;
    const nextIdx = activeTab.historyIndex + 1;
    const targetUrl = activeTab.historyStack[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              url: targetUrl,
              title: INTERNAL_TITLES[targetUrl] || targetUrl,
            }
          : t
      )
    );
  };

  const handleStartDownload = (url: string) => {
    if (window.mogElectron?.browser?.downloadUrl) {
      window.mogElectron.browser.downloadUrl(url);
      notify('İndirme başlatıldı');
      return;
    }
    const filename = url.split('/').pop()?.split('?')[0] || `dosya-${Date.now()}.bin`;
    const newId = `dl-${Date.now()}`;
    const total = 18 * 1024 * 1024;
    setDownloads((prev) => [
      {
        id: newId,
        filename,
        url,
        totalBytes: total,
        receivedBytes: 0,
        state: 'progressing',
        startedAt: Date.now(),
        safetyStatus: 'safe',
      },
      ...prev,
    ]);
    setStats((s) => ({ ...s, downloadsToday: s.downloadsToday + 1 }));
    notify(`İndirme başlatıldı: ${filename}`);

    // Simulate progressive stream completion
    let progress = 0;
    const timer = setInterval(() => {
      progress += total / 5;
      setDownloads((prev) =>
        prev.map((d) => {
          if (d.id !== newId || d.state === 'paused' || d.state === 'cancelled') return d;
          if (progress >= total) {
            clearInterval(timer);
            return { ...d, receivedBytes: total, state: 'completed', completedAt: Date.now() };
          }
          return { ...d, receivedBytes: Math.round(progress) };
        })
      );
    }, 450);
  };

  const handleNewWindow = (incognito: boolean) => {
    if (window.mogElectron?.window?.newWindow) {
      window.mogElectron.window.newWindow({ incognito });
      return;
    }
    if (incognito) {
      setIncognitoLocal((v) => !v);
      notify(incognitoLocal ? 'Normal pencere moduna dönüldü' : 'Gizli gezinme modu etkinleştirildi');
    } else {
      handleNewTab();
    }
  };

  const renderViewport = () => {
    if (!activeTab) return null;
    const url = activeTab.url;

    if (url === 'mog://dashboard') {
      return (
        <DashboardView
          searchEngine={activeSearchEngine}
          quickAccess={quickAccess}
          history={history}
          downloads={downloads}
          todos={todos}
          notes={notes}
          stats={stats}
          widgets={widgets}
          layoutPresets={layoutPresets}
          dashboardBg={settings.dashboardBg}
          weatherCity={settings.weatherCity}
          columns={layout.dashboardColumns}
          isDarkTheme={activeTheme.isDark}
          onSearchOrNavigate={(inp) => navigateTo(inp)}
          onAddQuickAccess={(site) =>
            setQuickAccess((prev) => [...prev, { ...site, id: `qa-${Date.now()}` }])
          }
          onRemoveQuickAccess={(id) =>
            setQuickAccess((prev) => prev.filter((s) => s.id !== id))
          }
          onToggleTodo={(id) =>
            setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
          }
          onAddTodo={(text) =>
            setTodos((prev) => [
              ...prev,
              { id: `td-${Date.now()}`, text, done: false, createdAt: Date.now() },
            ])
          }
          onDeleteTodo={(id) => setTodos((prev) => prev.filter((t) => t.id !== id))}
          onToggleDownloadPause={(id) =>
            setDownloads((prev) =>
              prev.map((d) =>
                d.id === id
                  ? { ...d, state: d.state === 'paused' ? 'progressing' : 'paused' }
                  : d
              )
            )
          }
          onUpdateWidgets={setWidgets}
          onSaveLayoutPreset={(name) => {
            setLayoutPresets((prev) => [
              ...prev,
              { id: `preset-${Date.now()}`, name, widgets },
            ]);
            notify(`"${name}" düzeni kaydedildi`);
          }}
          onApplyLayoutPreset={(presetId) => {
            const p = layoutPresets.find((x) => x.id === presetId);
            if (p) {
              setWidgets(p.widgets);
              notify(`"${p.name}" düzeni uygulandı`);
            }
          }}
          onUpdateDashboardBg={(bg) => setSettings((s) => ({ ...s, dashboardBg: bg }))}
          onUpdateWeatherCity={(city) => setSettings((s) => ({ ...s, weatherCity: city }))}
          onOpenInternal={(page, subTool) => {
            if (subTool) setDevCenterInitialTool(subTool);
            navigateTo(`mog://${page}`);
          }}
        />
      );
    }

    if (url === 'mog://devcenter') {
      return (
        <DeveloperCenter
          initialToolId={devCenterInitialTool || settings.devCenterDefaultTool}
          onNotify={notify}
          onOpenChromiumDevTools={() => {
            if (window.mogElectron?.browser?.openDevTools) {
              window.mogElectron.browser.openDevTools();
            } else {
              notify('Masaüstü sürümünde Chromium DevTools açılır (Web önizlemede F12 kullanabilirsiniz)');
            }
          }}
        />
      );
    }

    if (url === 'mog://bookmarks') {
      return (
        <BookmarksView
          bookmarks={bookmarks}
          onOpenUrl={(u) => navigateTo(u)}
          onAddBookmark={(title, bUrl, folder) => {
            setBookmarks((prev) => [
              { id: `bm-${Date.now()}`, title, url: bUrl, folder, createdAt: Date.now() },
              ...prev,
            ]);
            notify('Yer imlerine eklendi');
          }}
          onDeleteBookmark={(id) => setBookmarks((prev) => prev.filter((b) => b.id !== id))}
        />
      );
    }

    if (url === 'mog://history') {
      return (
        <HistoryView
          history={history}
          onOpenUrl={(u) => navigateTo(u)}
          onDeleteItem={(id) => setHistory((prev) => prev.filter((h) => h.id !== id))}
          onClearAll={() => {
            setHistory([]);
            notify('Tarama geçmişi temizlendi');
          }}
        />
      );
    }

    if (url === 'mog://downloads') {
      return (
        <DownloadsView
          downloads={downloads}
          onStartDownload={handleStartDownload}
          onTogglePause={(id) =>
            setDownloads((prev) =>
              prev.map((d) =>
                d.id === id
                  ? { ...d, state: d.state === 'paused' ? 'progressing' : 'paused' }
                  : d
              )
            )
          }
          onCancel={(id) =>
            setDownloads((prev) =>
              prev.map((d) => (d.id === id ? { ...d, state: 'cancelled' } : d))
            )
          }
          onRemove={(id) => setDownloads((prev) => prev.filter((d) => d.id !== id))}
        />
      );
    }

    if (url === 'mog://notes') {
      return (
        <NotesView
          notes={notes}
          onAddNote={(title, content) =>
            setNotes((prev) => [
              { id: `note-${Date.now()}`, title, content, color: '#8b5cf6', updatedAt: Date.now() },
              ...prev,
            ])
          }
          onUpdateNote={(id, patch) =>
            setNotes((prev) =>
              prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
            )
          }
          onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
        />
      );
    }

    if (url === 'mog://screenshots') {
      return (
        <ScreenshotsView
          screenshots={screenshots}
          onCaptureNow={(fp) => handleTakeScreenshot(fp)}
          onDeleteScreenshot={(id) =>
            setScreenshots((prev) => prev.filter((s) => s.id !== id))
          }
        />
      );
    }

    if (url === 'mog://workspaces') {
      return (
        <WorkspacesView
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
          onSelectWorkspace={(wsId) => {
            setActiveWorkspaceId(wsId);
            const match = tabs.find((t) => t.workspaceId === wsId);
            if (match) setActiveTabId(match.id);
            else {
              const nt = createTab('mog://dashboard', wsId, 'Yeni Sekme');
              setTabs((prev) => [...prev, nt]);
              setActiveTabId(nt.id);
            }
          }}
          onOpenUrl={(u) => navigateTo(u)}
        />
      );
    }

    if (url === 'mog://settings') {
      return (
        <SettingsCenter
          settings={settings}
          theme={activeTheme}
          allThemes={allThemes}
          layout={layout}
          sidebarTools={sidebarTools}
          searchEngines={searchEngines}
          shortcuts={shortcuts}
          profiles={profiles}
          activeProfileId={activeProfileId}
          onUpdateSettings={(patch) => {
            setSettings((prev) => ({ ...prev, ...patch }));
            notify('Ayarlar kalıcı olarak kaydedildi');
          }}
          onSelectTheme={(id) => {
            setActiveThemeId(id);
            notify('Tema uygulandı');
          }}
          onUpdateThemeTokens={(patch) => {
            const existsCustom = customThemes.some((t) => t.id === activeTheme.id);
            if (existsCustom) {
              setCustomThemes((prev) =>
                prev.map((t) => (t.id === activeTheme.id ? { ...t, ...patch } : t))
              );
            } else {
              const customId = `custom-live-${activeTheme.id}`;
              const already = customThemes.find((t) => t.id === customId);
              if (already) {
                setCustomThemes((prev) =>
                  prev.map((t) => (t.id === customId ? { ...t, ...patch } : t))
                );
              } else {
                setCustomThemes((prev) => [
                  ...prev,
                  { ...activeTheme, ...patch, id: customId, name: `${activeTheme.name} (Özel)` },
                ]);
              }
              setActiveThemeId(customId);
            }
          }}
          onSaveCustomTheme={(name) => {
            const id = `theme-${Date.now()}`;
            setCustomThemes((prev) => [...prev, { ...activeTheme, id, name }]);
            setActiveThemeId(id);
            notify(`"${name}" teması kaydedildi`);
          }}
          onImportTheme={(json) => {
            try {
              const parsed = JSON.parse(json) as ThemeDefinition;
              if (!parsed.primary || !parsed.bg) return false;
              const id = `imported-${Date.now()}`;
              setCustomThemes((prev) => [...prev, { ...parsed, id }]);
              setActiveThemeId(id);
              return true;
            } catch {
              return false;
            }
          }}
          onUpdateLayout={(patch) => setLayout((prev) => ({ ...prev, ...patch }))}
          onUpdateSidebarTools={setSidebarTools}
          onAddSearchEngine={(eng) =>
            setSearchEngines((prev) => [...prev, { ...eng, id: `eng-${Date.now()}` }])
          }
          onUpdateShortcut={(id, keys) =>
            setShortcuts((prev) => prev.map((s) => (s.id === id ? { ...s, keys } : s)))
          }
          onCreateProfile={(name) => {
            const np: UserProfile = {
              id: `prof-${Date.now()}`,
              name,
              avatarLetter: name.charAt(0).toUpperCase(),
              color: '#8b5cf6',
            };
            setProfiles((prev) => [...prev, np]);
            setActiveProfileId(np.id);
            notify(`"${name}" profili oluşturuldu`);
          }}
          onSelectProfile={(id) => {
            setActiveProfileId(id);
            notify('Profil değiştirildi');
          }}
          onClearBrowsingData={async (opts) => {
            if (opts.history) setHistory([]);
            if (window.mogElectron?.browser?.clearBrowsingData) {
              await window.mogElectron.browser.clearBrowsingData(opts);
            }
            notify('Seçilen tarama verileri temizlendi');
          }}
          onExportAllData={() => {
            const json = exportAllBrowserData();
            const blob = new Blob([json], { type: 'application/json' });
            const u = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = u;
            a.download = `mog-browser-yedek-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(u);
            notify('Tüm veriler dışa aktarıldı');
          }}
          onImportAllData={(json) => {
            if (importAllBrowserData(json)) {
              notify('Yedek içe aktarıldı, sayfa yenileniyor...');
              setTimeout(() => window.location.reload(), 900);
            } else {
              notify('Geçersiz yedek dosyası');
            }
          }}
          onResetAllData={async () => {
            await clearAllPersistedData();
            notify('Fabrika ayarlarına dönülüyor...');
            setTimeout(() => window.location.reload(), 800);
          }}
          onNotify={notify}
        />
      );
    }

    return (
      <WebViewport
        tab={activeTab}
        splitViewEnabled={splitViewEnabled}
        splitUrl={splitUrl}
        readingMode={readingMode}
        pipActive={pipActive}
        findInPageOpen={findInPageOpen}
        translatedNotice={translatedNotice}
        onChangeSplitUrl={setSplitUrl}
        onCloseSplitView={() => setSplitViewEnabled(false)}
        onClosePip={() => setPipActive(false)}
        onCloseReadingMode={() => setReadingMode(false)}
        onCloseFindInPage={() => setFindInPageOpen(false)}
        onClearTranslateNotice={() => setTranslatedNotice(null)}
        onNavigate={(u) => navigateTo(u)}
        onTitleUpdate={(id, title) =>
          setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)))
        }
        onOpenDevTools={() => navigateTo('mog://devcenter')}
        onTakeScreenshot={() => handleTakeScreenshot(false)}
        onSavePage={() => {
          if (window.mogElectron?.browser?.savePage) window.mogElectron.browser.savePage();
          else notify('Sayfa HTML olarak kaydedilmeye hazır');
        }}
        onPrintPage={() => {
          if (window.mogElectron?.browser?.printPage) window.mogElectron.browser.printPage();
          else window.print();
        }}
        onNotify={notify}
      />
    );
  };

  const tabBarNode = !focusMode && (
    <TabBar
      tabs={workspaceTabs}
      activeTabId={activeTab?.id || ''}
      closedTabs={closedTabs}
      tabGroups={tabGroups}
      orientation={layout.tabOrientation}
      isIncognito={isIncognito || incognitoLocal}
      onSelectTab={(id) => {
        setActiveTabId(id);
        setTabs((prev) =>
          prev.map((t) => (t.id === id ? { ...t, sleeping: false, lastActiveAt: Date.now() } : t))
        );
      }}
      onCloseTab={handleCloseTab}
      onNewTab={handleNewTab}
      onDuplicateTab={(id) => {
        const src = tabs.find((t) => t.id === id);
        if (!src) return;
        const dup = createTab(src.url, src.workspaceId, src.title);
        setTabs((prev) => [...prev, dup]);
        setActiveTabId(dup.id);
      }}
      onPinTab={(id) =>
        setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)))
      }
      onReorderTabs={(draggedId, targetId) => {
        setTabs((prev) => {
          const list = [...prev];
          const from = list.findIndex((t) => t.id === draggedId);
          const to = list.findIndex((t) => t.id === targetId);
          if (from === -1 || to === -1) return prev;
          const [moved] = list.splice(from, 1);
          list.splice(to, 0, moved);
          return list;
        });
      }}
      onReopenClosedTab={(id) => {
        const target = closedTabs.find((t) => t.id === id);
        if (!target) return;
        setClosedTabs((prev) => prev.filter((t) => t.id !== id));
        setTabs((prev) => [...prev, target]);
        setActiveTabId(target.id);
      }}
      onAssignGroup={(tabId, groupId) =>
        setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, groupId } : t)))
      }
      onCreateGroup={(name, color, tabId) => {
        const gid = `grp-${Date.now()}`;
        setTabGroups((prev) => [...prev, { id: gid, name, color }]);
        setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, groupId: gid } : t)));
      }}
      onNewWindow={handleNewWindow}
    />
  );

  const addressBarNode = !focusMode && activeTab && (
    <AddressToolbar
      activeTab={activeTab}
      searchEngines={searchEngines}
      defaultEngineId={settings.defaultSearchEngineId}
      bookmarks={bookmarks}
      history={history}
      profiles={profiles}
      activeProfile={activeProfile}
      activeDownloadCount={downloads.filter((d) => d.state === 'progressing').length}
      splitViewEnabled={splitViewEnabled}
      readingMode={readingMode}
      focusMode={focusMode}
      pipActive={pipActive}
      toolbarOrder={layout.toolbarButtonsOrder}
      trackerProtection={settings.privacy.trackerProtection}
      onNavigate={(inp) => navigateTo(inp)}
      onBack={handleBack}
      onForward={handleForward}
      onReload={() => {
        setTabs((prev) =>
          prev.map((t) => (t.id === activeTab.id ? { ...t, loading: true } : t))
        );
        setTimeout(
          () =>
            setTabs((prev) =>
              prev.map((t) => (t.id === activeTab.id ? { ...t, loading: false } : t))
            ),
          500
        );
      }}
      onHome={() => navigateTo('mog://dashboard')}
      onToggleBookmark={() => {
        const exists = bookmarks.find((b) => b.url === activeTab.url);
        if (exists) {
          setBookmarks((prev) => prev.filter((b) => b.id !== exists.id));
          notify('Yer imlerinden kaldırıldı');
        } else {
          setBookmarks((prev) => [
            {
              id: `bm-${Date.now()}`,
              title: activeTab.title,
              url: activeTab.url,
              folder: 'Genel',
              createdAt: Date.now(),
            },
            ...prev,
          ]);
          notify('Yer imlerine eklendi');
        }
      }}
      onToggleSplitView={() => setSplitViewEnabled((v) => !v)}
      onTogglePip={() => setPipActive((v) => !v)}
      onTakeScreenshot={(fp) => handleTakeScreenshot(fp)}
      onOpenDevCenter={() => navigateTo('mog://devcenter')}
      onOpenDownloads={() => navigateTo('mog://downloads')}
      onToggleReadingMode={() => setReadingMode((v) => !v)}
      onTranslatePage={() =>
        setTranslatedNotice('Bu sayfayı Türkçeye çevirmek için hazır:')
      }
      onToggleFocusMode={() => setFocusMode((v) => !v)}
      onOpenFindInPage={() => setFindInPageOpen((v) => !v)}
      onZoomChange={(delta) =>
        setTabs((prev) =>
          prev.map((t) =>
            t.id === activeTab.id
              ? { ...t, zoom: Math.min(200, Math.max(50, t.zoom + delta)) }
              : t
          )
        )
      }
      onSelectProfile={(id) => {
        setActiveProfileId(id);
        notify('Profil değiştirildi');
      }}
      onNewWindow={handleNewWindow}
      onPrintPage={() => {
        if (window.mogElectron?.browser?.printPage) window.mogElectron.browser.printPage();
        else window.print();
      }}
      onSavePage={() => {
        if (window.mogElectron?.browser?.savePage) window.mogElectron.browser.savePage();
        else notify('Sayfa dışa aktarılmaya hazır');
      }}
      onOpenSettings={() => navigateTo('mog://settings')}
    />
  );

  const sidebarNode = !focusMode && layout.sidebarVisible && (
    <Sidebar
      tools={sidebarTools}
      activeUrl={activeTab?.url || ''}
      aiPanelOpen={settings.ai.panelOpen}
      downloadBadgeCount={downloads.length}
      width={layout.sidebarWidth}
      side={layout.sidebarSide}
      onSelectTool={(tool) => {
        if (tool.id === 'ai') {
          setSettings((s) => ({ ...s, ai: { ...s.ai, panelOpen: !s.ai.panelOpen } }));
          return;
        }
        if (tool.isCustomSite && tool.url) {
          navigateTo(tool.url);
          return;
        }
        navigateTo(`mog://${tool.id}`);
      }}
      onShowAbout={() => setShowAboutModal(true)}
    />
  );

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--mog-bg)] text-[var(--mog-text)]">
      {/* Top Bars */}
      {layout.tabOrientation === 'horizontal' && layout.tabBarPosition === 'top' && tabBarNode}
      {layout.addressBarPosition === 'top' && addressBarNode}

      {!focusMode && layout.showWorkspaceBar && (
        <WorkspaceBar
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
          showBookmarksBar={layout.showBookmarksBar}
          bookmarks={bookmarks}
          onSelectWorkspace={(id) => {
            setActiveWorkspaceId(id);
            const existing = tabs.find((t) => t.workspaceId === id);
            if (existing) {
              setActiveTabId(existing.id);
            } else {
              const nt = createTab('mog://dashboard', id, 'Yeni Sekme');
              setTabs((prev) => [...prev, nt]);
              setActiveTabId(nt.id);
            }
          }}
          onCreateWorkspace={(ws) => {
            const newWs: Workspace = { ...ws, id: `ws-${Date.now()}` };
            setWorkspaces((prev) => [...prev, newWs]);
            setActiveWorkspaceId(newWs.id);
            const nt = createTab('mog://dashboard', newWs.id, 'Yeni Sekme');
            setTabs((prev) => [...prev, nt]);
            setActiveTabId(nt.id);
            notify(`"${ws.name}" çalışma alanı oluşturuldu`);
          }}
          onDeleteWorkspace={(id) => {
            if (workspaces.length <= 1) return;
            const remaining = workspaces.filter((w) => w.id !== id);
            setWorkspaces(remaining);
            if (activeWorkspaceId === id) setActiveWorkspaceId(remaining[0].id);
          }}
          onGoHome={() => navigateTo('mog://dashboard')}
          onOpenUrl={(u) => navigateTo(u)}
        />
      )}

      {/* Middle Area: Vertical Tabs + Sidebar + Viewport + AI Assistant */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {layout.tabOrientation === 'vertical' && !focusMode && tabBarNode}
        {layout.sidebarSide === 'left' && sidebarNode}

        <main className="flex-1 flex min-w-0 min-h-0 overflow-hidden relative">
          {renderViewport()}
          {settings.ai.panelOpen && !focusMode && activeTab && (
            <AIAssistantPanel
              aiSettings={settings.ai}
              activeTab={activeTab}
              onClose={() =>
                setSettings((s) => ({ ...s, ai: { ...s.ai, panelOpen: false } }))
              }
              onOpenAISettings={() => navigateTo('mog://settings')}
              onUpdateAISettings={(patch) =>
                setSettings((s) => ({ ...s, ai: { ...s.ai, ...patch } }))
              }
            />
          )}
        </main>

        {layout.sidebarSide === 'right' && sidebarNode}
      </div>

      {/* Bottom Positioned Bars if customized */}
      {layout.addressBarPosition === 'bottom' && addressBarNode}
      {layout.tabOrientation === 'horizontal' && layout.tabBarPosition === 'bottom' && tabBarNode}

      {/* Focus Mode Exit Floating Pill */}
      {focusMode && (
        <button
          onClick={() => setFocusMode(false)}
          className="fixed top-3 right-3 z-50 px-3 py-1.5 rounded-full mog-glass text-xs font-semibold border border-[var(--mog-primary)]/50"
        >
          Odak Modundan Çık (Ctrl+Shift+F)
        </button>
      )}

      {/* Bottom Status Bar */}
      {!focusMode && layout.showStatusBar && (
        <footer className="h-7 flex items-center justify-between px-3 bg-[var(--mog-bg)] border-t border-[var(--mog-border)] text-[11px] text-[var(--mog-text-muted)] select-none shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Hazır
            </span>
            {settings.privacy.trackerProtection && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px]">
                <ShieldCheck size={11} className="text-emerald-400" /> İzleyici Koruması Etkin
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  activeTab &&
                  setTabs((prev) =>
                    prev.map((t) =>
                      t.id === activeTab.id ? { ...t, zoom: Math.max(50, t.zoom - 10) } : t
                    )
                  )
                }
                className="hover:text-[var(--mog-text)]"
                title="Uzaklaştır"
              >
                <ZoomOut size={12} />
              </button>
              <span className="w-9 text-center font-mono">%{activeTab?.zoom ?? 100}</span>
              <button
                onClick={() =>
                  activeTab &&
                  setTabs((prev) =>
                    prev.map((t) =>
                      t.id === activeTab.id ? { ...t, zoom: Math.min(200, t.zoom + 10) } : t
                    )
                  )
                }
                className="hover:text-[var(--mog-text)]"
                title="Yakınlaştır"
              >
                <ZoomIn size={12} />
              </button>
            </div>

            <button
              onClick={() => setSplitViewEnabled((v) => !v)}
              title="Yan Yana Görünüm"
              className="hover:text-[var(--mog-text)]"
            >
              <Columns2 size={13} />
            </button>
            <button
              onClick={() => handleTakeScreenshot(false)}
              title="Ekran Görüntüsü Al"
              className="hover:text-[var(--mog-text)]"
            >
              <Camera size={13} />
            </button>
            <button
              onClick={() => navigateTo('mog://devcenter')}
              title="Developer Center"
              className="hover:text-[var(--mog-text)]"
            >
              <Code2 size={13} />
            </button>
            <button
              onClick={() => setLayout((l) => ({ ...l, sidebarVisible: !l.sidebarVisible }))}
              title="Kenar Çubuğunu Aç/Kapat (Ctrl+B)"
              className="hover:text-[var(--mog-text)]"
            >
              <PanelLeft size={13} />
            </button>
          </div>
        </footer>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full mog-glass border border-[var(--mog-primary)]/60 text-xs font-semibold shadow-2xl mog-animate-in">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md mog-glass rounded-3xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={mogIconImg} alt="MOG" className="w-11 h-11 rounded-2xl shadow-lg" />
                <div>
                  <h3 className="text-base font-extrabold">MOG Browser</h3>
                  <p className="text-[var(--mog-text-muted)]">Sürüm 2.0.0 · MOG Software</p>
                </div>
              </div>
              <button
                onClick={() => setShowAboutModal(false)}
                className="p-1.5 rounded-xl hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-[var(--mog-text-muted)] leading-relaxed">
              MOG Browser; Chromium motoru, Electron Context Isolation & Sandbox güvenliği, yerel SQLite
              kalıcı veri altyapısı, 23 araçlı Developer Center ve tam kişiselleştirilebilir arayüzüyle
              hem günlük kullanım hem de profesyonel yazılım geliştirme için tasarlanmıştır.
            </p>
            <div className="p-3 rounded-2xl bg-black/25 border border-[var(--mog-border)] space-y-1 font-mono-code text-[11px]">
              <div>Platform: Windows 10 / 11 x64 & Web</div>
              <div>Çalışma Ortamı: {window.mogElectron ? `Electron ${window.mogElectron.versions.electron}` : 'Web Önizleme Modu'}</div>
              <div>Varsayılan Dil: Türkçe (TR)</div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowAboutModal(false)}
                className="px-4 py-2 rounded-xl mog-btn-primary font-semibold"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
