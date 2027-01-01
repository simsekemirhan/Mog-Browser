import {
  BookmarkItem,
  BrowserSettings,
  BrowserStats,
  DashboardLayoutPreset,
  DashboardWidgetConfig,
  DownloadItem,
  HistoryItem,
  KeyboardShortcut,
  LayoutPreferences,
  NoteItem,
  QuickAccessSite,
  SearchEngine,
  SidebarToolItem,
  TodoItem,
  UserProfile,
  Workspace,
} from '@/types/browser';

export const DEFAULT_WORKSPACES: Workspace[] = [
  {
    id: 'ws-dev',
    name: 'Yazılım Geliştirme',
    icon: 'Code2',
    color: '#8b5cf6',
    pinnedUrls: ['https://github.com', 'https://developer.mozilla.org'],
    description: 'Kod geliştirme, API testleri ve dokümantasyon',
  },
  {
    id: 'ws-daily',
    name: 'Günlük Kullanım',
    icon: 'Compass',
    color: '#06b6d4',
    pinnedUrls: ['https://youtube.com'],
    description: 'Günlük gezinme, haberler ve sosyal medya',
  },
  {
    id: 'ws-research',
    name: 'Araştırma',
    icon: 'BookOpen',
    color: '#10b981',
    pinnedUrls: ['https://tr.wikipedia.org'],
    description: 'Akademik ve teknik araştırmalar',
  },
  {
    id: 'ws-work',
    name: 'İş',
    icon: 'Briefcase',
    color: '#f59e0b',
    pinnedUrls: [],
    description: 'Toplantılar, görevler ve iş akışları',
  },
  {
    id: 'ws-fun',
    name: 'Eğlence',
    icon: 'Gamepad2',
    color: '#ec4899',
    pinnedUrls: ['https://netflix.com'],
    description: 'Video, müzik ve oyun platformları',
  },
];

export const DEFAULT_QUICK_ACCESS: QuickAccessSite[] = [
  { id: 'qa-yt', title: 'YouTube', url: 'https://www.youtube.com', bgColor: '#dc2626', letter: '▶' },
  { id: 'qa-gh', title: 'GitHub', url: 'https://github.com', bgColor: '#1f2937', letter: 'GH' },
  { id: 'qa-dc', title: 'Discord', url: 'https://discord.com', bgColor: '#5865f2', letter: 'DC' },
  { id: 'qa-x', title: 'X', url: 'https://x.com', bgColor: '#09090b', letter: '𝕏' },
  { id: 'qa-ig', title: 'Instagram', url: 'https://www.instagram.com', bgColor: '#c026d3', letter: 'IG' },
  { id: 'qa-nf', title: 'Netflix', url: 'https://www.netflix.com', bgColor: '#991b1b', letter: 'N' },
  { id: 'qa-ty', title: 'Trendyol', url: 'https://www.trendyol.com', bgColor: '#ea580c', letter: 'T' },
  { id: 'qa-hb', title: 'Hepsiburada', url: 'https://www.hepsiburada.com', bgColor: '#f97316', letter: 'HB' },
];

export const DEFAULT_SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google',
    name: 'Google',
    searchUrl: 'https://www.google.com/search?q={query}',
    shortTag: 'G',
    color: '#4285f4',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    searchUrl: 'https://duckduckgo.com/?q={query}',
    shortTag: 'D',
    color: '#de5833',
  },
  {
    id: 'bing',
    name: 'Bing',
    searchUrl: 'https://www.bing.com/search?q={query}',
    shortTag: 'B',
    color: '#00809d',
  },
  {
    id: 'yandex',
    name: 'Yandex',
    searchUrl: 'https://yandex.com.tr/search/?text={query}',
    shortTag: 'Y',
    color: '#fc3f1d',
  },
  {
    id: 'brave',
    name: 'Brave Search',
    searchUrl: 'https://search.brave.com/search?q={query}',
    shortTag: 'Br',
    color: '#fb542b',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia (TR)',
    searchUrl: 'https://tr.wikipedia.org/wiki/Special:Search?search={query}',
    shortTag: 'W',
    color: '#64748b',
  },
  {
    id: 'github',
    name: 'GitHub',
    searchUrl: 'https://github.com/search?q={query}',
    shortTag: 'GH',
    color: '#334155',
  },
];

export const DEFAULT_WIDGETS: DashboardWidgetConfig[] = [
  { id: 'w-stats', type: 'stats', title: 'Tarayıcı İstatistikleri', visible: true, size: '1x1', order: 0 },
  { id: 'w-recent', type: 'recent', title: 'Son Ziyaret Edilenler', visible: true, size: '1x1', order: 1 },
  { id: 'w-weather', type: 'weather', title: 'Hava Durumu', visible: true, size: '1x1', order: 2 },
  { id: 'w-downloads', type: 'downloads', title: 'Son İndirmeler', visible: true, size: '1x1', order: 3 },
  { id: 'w-calendar', type: 'calendar', title: 'Takvim', visible: true, size: '1x1', order: 4 },
  { id: 'w-todos', type: 'todos', title: 'Yapılacaklar Listesi', visible: true, size: '1x1', order: 5 },
  { id: 'w-notes', type: 'notes', title: 'Hızlı Notlar', visible: false, size: '1x1', order: 6 },
  { id: 'w-devtools', type: 'devtools', title: 'Geliştirici Araçları', visible: false, size: '1x1', order: 7 },
  { id: 'w-news', type: 'news', title: 'Haber Akışı', visible: false, size: '2x1', order: 8 },
];

export const DEFAULT_LAYOUT_PRESETS: DashboardLayoutPreset[] = [
  { id: 'preset-default', name: 'MOG Varsayılan', widgets: DEFAULT_WIDGETS },
  {
    id: 'preset-developer',
    name: 'Yazılımcı Odaklı',
    widgets: DEFAULT_WIDGETS.map((w) => ({
      ...w,
      visible: ['stats', 'devtools', 'notes', 'todos', 'recent'].includes(w.type),
    })),
  },
  {
    id: 'preset-minimal',
    name: 'Sade Başlangıç',
    widgets: DEFAULT_WIDGETS.map((w) => ({
      ...w,
      visible: ['weather', 'todos'].includes(w.type),
    })),
  },
];

export const DEFAULT_SIDEBAR_TOOLS: SidebarToolItem[] = [
  { id: 'dashboard', label: 'Ana Sayfa', iconName: 'Home', visible: true },
  { id: 'bookmarks', label: 'Yer İmleri', iconName: 'Star', visible: true },
  { id: 'history', label: 'Geçmiş', iconName: 'History', visible: true },
  { id: 'downloads', label: 'İndirilenler', iconName: 'Download', visible: true },
  { id: 'notes', label: 'Notlar', iconName: 'StickyNote', visible: true },
  { id: 'devcenter', label: 'Developer Center', iconName: 'Code2', visible: true },
  { id: 'ai', label: 'AI Asistanı', iconName: 'Bot', visible: true },
  { id: 'workspaces', label: 'Çalışma Alanları', iconName: 'LayoutGrid', visible: true },
  { id: 'screenshots', label: 'Ekran Görüntüleri', iconName: 'Camera', visible: true },
  { id: 'settings', label: 'Ayarlar', iconName: 'Settings', visible: true },
];

export const DEFAULT_LAYOUT_PREFS: LayoutPreferences = {
  tabBarPosition: 'top',
  tabOrientation: 'horizontal',
  sidebarSide: 'left',
  sidebarWidth: 224,
  sidebarVisible: true,
  addressBarPosition: 'top',
  showBookmarksBar: false,
  showWorkspaceBar: true,
  showStatusBar: true,
  toolbarButtonsOrder: ['split', 'pip', 'screenshot', 'devcenter', 'downloads', 'reading', 'translate', 'focus'],
  dashboardColumns: 3,
};

export const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  { id: 'bm-1', title: 'MOG Software — Resmi Portal', url: 'https://mog.software', folder: 'Genel', createdAt: Date.now() - 86400000 },
  { id: 'bm-2', title: 'GitHub — Kod Depoları', url: 'https://github.com', folder: 'Yazılım', createdAt: Date.now() - 72000000 },
  { id: 'bm-3', title: 'MDN Web Docs', url: 'https://developer.mozilla.org', folder: 'Yazılım', createdAt: Date.now() - 50000000 },
  { id: 'bm-4', title: 'Wikipedia Türkçe', url: 'https://tr.wikipedia.org', folder: 'Araştırma', createdAt: Date.now() - 32000000 },
];

export const DEFAULT_HISTORY: HistoryItem[] = [
  { id: 'hi-1', title: 'MOG Software - Ana Sayfa', url: 'https://mog.software', workspaceId: 'ws-dev', visitedAt: Date.now() - 180000 },
  { id: 'hi-2', title: 'GitHub — mog-software/mog-browser', url: 'https://github.com', workspaceId: 'ws-dev', visitedAt: Date.now() - 480000 },
  { id: 'hi-3', title: 'YouTube', url: 'https://youtube.com', workspaceId: 'ws-daily', visitedAt: Date.now() - 960000 },
  { id: 'hi-4', title: 'MDN Web Docs — Web APIs', url: 'https://developer.mozilla.org', workspaceId: 'ws-dev', visitedAt: Date.now() - 1800000 },
];

export const DEFAULT_DOWNLOADS: DownloadItem[] = [
  {
    id: 'dl-1',
    filename: 'mog-browser-2.0.0-x64-nsis.exe',
    url: 'https://releases.mog.software/mog-browser-2.0.0-x64-nsis.exe',
    savePath: 'C:\\Users\\Kullanıcı\\Downloads\\mog-browser-2.0.0-x64-nsis.exe',
    totalBytes: 125829120,
    receivedBytes: 91750400,
    state: 'paused',
    mimeType: 'application/x-msdownload',
    startedAt: Date.now() - 120000,
    safetyStatus: 'verified',
  },
  {
    id: 'dl-2',
    filename: 'mog-theme-pack-pro.json',
    url: 'https://releases.mog.software/mog-theme-pack-pro.json',
    savePath: 'C:\\Users\\Kullanıcı\\Downloads\\mog-theme-pack-pro.json',
    totalBytes: 48120,
    receivedBytes: 48120,
    state: 'completed',
    mimeType: 'application/json',
    startedAt: Date.now() - 3600000,
    completedAt: Date.now() - 3598000,
    safetyStatus: 'safe',
  },
];

export const DEFAULT_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'MOG Browser Sürüm Notları',
    content: '• Chromium motoru & Context Isolation\n• 23 araçlı Developer Center\n• Özelleştirilebilir Dashboard widget sistemi\n• 9 hazır tema + canlı tema editörü',
    color: '#8b5cf6',
    updatedAt: Date.now() - 600000,
  },
];

export const DEFAULT_TODOS: TodoItem[] = [
  { id: 'td-1', text: 'MOG Browser\'ı test et', done: false, createdAt: Date.now() - 900000 },
  { id: 'td-2', text: 'GitHub\'a yükle', done: false, createdAt: Date.now() - 600000 },
  { id: 'td-3', text: 'Yeni tema ekle', done: false, createdAt: Date.now() - 300000 },
];

export const DEFAULT_SHORTCUTS: KeyboardShortcut[] = [
  { id: 'sc-new-tab', action: 'Yeni Sekme Aç', keys: 'Ctrl+T' },
  { id: 'sc-close-tab', action: 'Aktif Sekmeyi Kapat', keys: 'Ctrl+W' },
  { id: 'sc-reopen-tab', action: 'Son Kapatılan Sekmeyi Aç', keys: 'Ctrl+Shift+T' },
  { id: 'sc-search-tab', action: 'Sekmelerde Ara', keys: 'Ctrl+Shift+A' },
  { id: 'sc-find', action: 'Sayfada Bul', keys: 'Ctrl+F' },
  { id: 'sc-devtools', action: 'Developer Center', keys: 'F12' },
  { id: 'sc-incognito', action: 'Gizli Pencere Aç', keys: 'Ctrl+Shift+N' },
  { id: 'sc-focus', action: 'Odak Modu', keys: 'Ctrl+Shift+F' },
  { id: 'sc-sidebar', action: 'Kenar Çubuğunu Aç/Kapat', keys: 'Ctrl+B' },
];

export const DEFAULT_PROFILES: UserProfile[] = [
  { id: 'prof-main', name: 'Emre (Yönetici)', avatarLetter: 'E', color: '#8b5cf6' },
  { id: 'prof-dev', name: 'Geliştirici Profili', avatarLetter: 'G', color: '#06b6d4' },
  { id: 'prof-guest', name: 'Misafir Profili', avatarLetter: 'M', color: '#64748b', isGuest: true },
];

export const DEFAULT_SETTINGS: BrowserSettings = {
  language: 'tr',
  startupBehavior: 'restore',
  startupUrl: 'mog://dashboard',
  defaultSearchEngineId: 'google',
  downloadLocation: 'C:\\Users\\Kullanıcı\\Downloads',
  askBeforeDownload: false,
  devCenterDefaultTool: 'json-formatter',
  devCenterMonospaceFont: 'JetBrains Mono',
  weatherCity: 'İstanbul',
  privacy: {
    trackerProtection: true,
    blockThirdPartyCookies: true,
    httpsFirst: true,
    safeDownloadCheck: true,
    doNotTrack: true,
    sitePermissions: {
      'github.com': { camera: false, mic: false, notifications: true, location: false },
      'youtube.com': { camera: false, mic: false, notifications: false, location: false },
    },
  },
  performance: {
    tabSleepEnabled: true,
    tabSleepMinutes: 15,
    hardwareAcceleration: true,
    lazyLoadWidgets: true,
    reduceBackgroundProcesses: true,
  },
  ai: {
    enabled: true,
    provider: 'openai',
    apiKey: '',
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    allowPageContext: false,
    panelOpen: true,
  },
  dashboardBg: {
    type: 'nebula',
    value: 'nebula-default',
    blurOverlay: 0,
  },
};

export const DEFAULT_STATS: BrowserStats = {
  visitedToday: 24,
  searchesToday: 18,
  downloadsToday: 3,
  activeMinutesToday: 144,
  hourlyActivity: [4, 7, 5, 11, 16, 12, 19, 24, 18, 22, 27, 21],
};
