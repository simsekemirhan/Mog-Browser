export type InternalPageId =
  | 'dashboard'
  | 'bookmarks'
  | 'history'
  | 'downloads'
  | 'notes'
  | 'devcenter'
  | 'workspaces'
  | 'screenshots'
  | 'settings';

export interface BrowserTab {
  id: string;
  title: string;
  url: string; // e.g., 'mog://dashboard', 'https://github.com', etc.
  favicon?: string;
  workspaceId: string;
  pinned?: boolean;
  sleeping?: boolean;
  muted?: boolean;
  groupId?: string;
  zoom: number;
  historyStack: string[];
  historyIndex: number;
  lastActiveAt: number;
  loading?: boolean;
}

export interface TabGroup {
  id: string;
  name: string;
  color: string;
  collapsed?: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  icon: string;
  color: string;
  pinnedUrls: string[];
  preferredThemeId?: string;
  description?: string;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  folder: string;
  favicon?: string;
  createdAt: number;
}

export interface HistoryItem {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  workspaceId: string;
  visitedAt: number;
}

export interface DownloadItem {
  id: string;
  filename: string;
  url: string;
  savePath?: string;
  totalBytes: number;
  receivedBytes: number;
  state: 'progressing' | 'paused' | 'completed' | 'cancelled' | 'interrupted';
  mimeType?: string;
  startedAt: number;
  completedAt?: number;
  safetyStatus: 'safe' | 'verified' | 'checking';
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: string;
  updatedAt: number;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

export interface ScreenshotItem {
  id: string;
  title: string;
  url: string;
  dataUrl: string;
  fullPage: boolean;
  createdAt: number;
}

export interface QuickAccessSite {
  id: string;
  title: string;
  url: string;
  bgColor: string;
  letter: string;
  iconUrl?: string;
}

export type WidgetType =
  | 'stats'
  | 'recent'
  | 'weather'
  | 'downloads'
  | 'calendar'
  | 'todos'
  | 'notes'
  | 'devtools'
  | 'news';

export interface DashboardWidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  visible: boolean;
  size: '1x1' | '2x1' | '1x2';
  order: number;
}

export interface DashboardLayoutPreset {
  id: string;
  name: string;
  widgets: DashboardWidgetConfig[];
}

export interface ThemeDefinition {
  id: string;
  name: string;
  isDark: boolean;
  primary: string;
  accent: string;
  bg: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  textMuted: string;
  radius: number;
  blur: number;
  opacity: number;
  shadowIntensity: 'none' | 'soft' | 'medium' | 'strong';
  fontFamily: string;
  fontSize: number;
  iconStyle: 'modern' | 'rounded' | 'sharp';
  animationIntensity: 'full' | 'reduced' | 'none';
  uiDensity: 'compact' | 'comfortable' | 'spacious';
}

export interface LayoutPreferences {
  tabBarPosition: 'top' | 'bottom';
  tabOrientation: 'horizontal' | 'vertical';
  sidebarSide: 'left' | 'right';
  sidebarWidth: number;
  sidebarVisible: boolean;
  addressBarPosition: 'top' | 'bottom';
  showBookmarksBar: boolean;
  showWorkspaceBar: boolean;
  showStatusBar: boolean;
  toolbarButtonsOrder: string[];
  dashboardColumns: 2 | 3;
}

export interface SidebarToolItem {
  id: InternalPageId | 'ai' | string;
  label: string;
  iconName: string;
  visible: boolean;
  isCustomSite?: boolean;
  url?: string;
}

export interface SearchEngine {
  id: string;
  name: string;
  searchUrl: string;
  shortTag: string;
  color: string;
}

export type AIProvider = 'openai' | 'gemini' | 'claude' | 'openrouter';

export interface AISettings {
  enabled: boolean;
  provider: AIProvider;
  apiKey: string;
  endpointUrl: string;
  model: string;
  allowPageContext: boolean;
  panelOpen: boolean;
}

export interface KeyboardShortcut {
  id: string;
  action: string;
  keys: string;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarLetter: string;
  color: string;
  isGuest?: boolean;
}

export interface PrivacySecuritySettings {
  trackerProtection: boolean;
  blockThirdPartyCookies: boolean;
  httpsFirst: boolean;
  safeDownloadCheck: boolean;
  doNotTrack: boolean;
  sitePermissions: Record<string, { camera: boolean; mic: boolean; notifications: boolean; location: boolean }>;
}

export interface PerformanceSettings {
  tabSleepEnabled: boolean;
  tabSleepMinutes: number;
  hardwareAcceleration: boolean;
  lazyLoadWidgets: boolean;
  reduceBackgroundProcesses: boolean;
}

export interface DashboardBackground {
  type: 'nebula' | 'gradient' | 'solid' | 'custom';
  value: string;
  blurOverlay: number;
}

export interface BrowserSettings {
  language: 'tr' | 'en';
  startupBehavior: 'dashboard' | 'restore' | 'custom';
  startupUrl: string;
  defaultSearchEngineId: string;
  downloadLocation: string;
  askBeforeDownload: boolean;
  devCenterDefaultTool: string;
  devCenterMonospaceFont: string;
  weatherCity: string;
  privacy: PrivacySecuritySettings;
  performance: PerformanceSettings;
  ai: AISettings;
  dashboardBg: DashboardBackground;
}

export interface BrowserStats {
  visitedToday: number;
  searchesToday: number;
  downloadsToday: number;
  activeMinutesToday: number;
  hourlyActivity: number[];
}
