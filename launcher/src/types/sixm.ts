// Типы данных экосистемы SixM и клиентского лаунчера SixMp

export type NavSectionId =
  | 'play'
  | 'direct-ip'
  | 'host'
  | 'news'
  | 'forum'
  | 'discord'
  | 'topup'
  | 'merch'
  | 'wiki'
  | 'mods'
  | 'admin'
  | 'settings';

export type ServerCategory = 'all' | 'favorites' | 'rp' | 'freeroam' | 'dev';

export type SixMRuntime = 'native' | 'larp' | 'gimzzy';

export type LauncherBootPhase = 'checking' | 'updating' | 'loading-info' | 'ready';

export interface LauncherUpdaterStatus {
  state:
    | 'idle'
    | 'unsupported'
    | 'checking'
    | 'up-to-date'
    | 'available'
    | 'downloading'
    | 'downloaded'
    | 'installing'
    | 'error';
  currentVersion: string;
  version?: string;
  downloadedBytes?: number;
  totalBytes?: number;
  progress?: number;
  releaseUrl?: string;
  releaseNotes?: string;
  error?: string | null;
}

export type DiscordRpcStatus = 'disabled' | 'idle' | 'launching' | 'in-game';

export interface DiscordPresenceState {
  enabled: boolean;
  status: DiscordRpcStatus;
  clientId: string;
  nickname: string;
  details: string;
  state: string;
  serverName: string | null;
  serverIp: string | null;
  runtime: SixMRuntime;
  sessionStartedAt: number | null;
  lastSyncedAt: string | null;
}

export interface SixMServerInfoPayload {
  server: string;
  version: string;
  vars: {
    sv_projectName: string;
    sv_projectDesc?: string;
    gametype?: string;
    mapname?: string;
    runtime?: string;
    sixm_luaVersion?: string;
  };
  resources: string[];
  players: number;
  maxPlayers: number;
  icon?: string;
}

export interface SixMPlayerEntry {
  id: number;
  name: string;
  ping: number;
  identifiers?: string[];
}

export interface SixMServer {
  id: string;
  name: string;
  address: string; // формат host:port, по умолчанию порт 30120
  status: 'online' | 'offline';
  players: number;
  maxPlayers: number;
  pingMs: number;
  multiplier?: string; // например "1,5" как на референсе
  category: 'rp' | 'freeroam' | 'dev';
  runtime: SixMRuntime;
  description: string;
  resources: string[];
  version: string;
  isFavorite?: boolean;
  emblemType: 'leonida' | 'vice' | 'larp' | 'gimzzy' | 'core';
}

export interface NewsArticle {
  id: string;
  tag: 'Обновления' | 'Важное' | 'SixM Core';
  date: string;
  sortTs: number;
  title: string;
  summary: string;
  content: string[];
  imageUrl: string;
  version?: string;
  likes: number;
  views: number;
}

export type NewsSortOrder = 'newest' | 'oldest' | 'popular';

export interface IpHistoryEntry {
  id: string;
  address: string;
  serverName: string;
  lastConnectedAt: string;
  runtime: SixMRuntime;
  players?: number;
  maxPlayers?: number;
}

export type ModCategory = 'Все' | 'Графика' | 'Звуки' | 'HUD и UI' | 'Lua 5.4';

export interface LuaResourceMod {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  enabled: boolean;
  installed?: boolean;
  isNew?: boolean;
  category?: Exclude<ModCategory, 'Все'>;
  downloads?: number;
  likes?: number;
  sizeMb?: number;
  features?: string[];
  artType?: 'reshade' | 'sound' | 'wave' | 'aurora' | 'lua' | 'hud';
  runtimeTarget: 'all' | SixMRuntime;
  manifestSource: string;
}

export interface HostLobbyState {
  isRunning: boolean;
  lobbyCode: string;
  port: number;
  maxPlayers: number;
  connectedPlayers: string[];
  startedAt: string | null;
  externalIpHint: string;
}

export interface LauncherSettings {
  nickname: string;
  clientBinaryPath: string;
  serverBinaryPath: string;
  gtaLegacyPath: string;
  sixmpInstallPath: string;
  masterListUrl: string;
  defaultPort: number;
  activeRuntime: SixMRuntime;
  launchArgs: string;
  enableF8Console: boolean;
  autoProbeInfoJson: boolean;
  enableDiscordRpc: boolean;
  cacheSizeMb: number;
  region: string;
  language: string;
  uiVolume: number;
  disableUiSounds?: boolean;
  minimizeOnLaunch: boolean;
  showHiddenServers: boolean;
}

export interface ConsoleLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'cmd' | 'net';
  text: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  author: string;
  category: string;
  replies: number;
  updatedAt: string;
  excerpt: string;
}

export interface MerchItem {
  id: string;
  title: string;
  category: string;
  priceRub: number;
  sizes: string[];
  description: string;
}

export interface TopUpTransaction {
  id: string;
  date: string;
  amountRub: number;
  method: string;
  status: 'Выполнено';
}

export interface WikiSection {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  codeTitle?: string;
  codeSnippet?: string;
  bullets: string[];
}

export interface ExternalLinksConfig {
  forumUrl: string;
  discordUrl: string;
}

export interface AdminLauncherBanner {
  enabled: boolean;
  text: string;
  maintenanceMode: boolean;
}

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
}
