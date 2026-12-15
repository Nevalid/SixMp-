import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Download, Maximize2, Megaphone, RefreshCw, Terminal, Wrench, X } from 'lucide-react';
import type {
  AdminAuditEntry,
  AdminLauncherBanner,
  ConsoleLogEntry,
  DiscordPresenceState,
  ExternalLinksConfig,
  ForumTopic,
  HostLobbyState,
  IpHistoryEntry,
  LauncherUpdaterStatus,
  LauncherSettings,
  LuaResourceMod,
  MerchItem,
  NavSectionId,
  NewsArticle,
  SixMRuntime,
  SixMServer,
  TopUpTransaction,
  WikiSection,
} from './types/sixm';
import {
  DEFAULT_SETTINGS,
  INITIAL_FORUM_TOPICS,
  INITIAL_NEWS,
  INITIAL_RESOURCES,
  INITIAL_SERVERS,
  INITIAL_TRANSACTIONS,
  WIKI_SECTIONS,
} from './data/sixmSeedData';
import {
  executeF8Command,
  generateLobbyCode,
  resolveRecentServer,
  toggleLikedId,
} from './utils/sixmLogic';
import { playUiFeedback } from './utils/uiSound';
import {
  buildDiscordIpcPayload,
  createIdlePresence,
  createInGamePresence,
  createLaunchingPresence,
  formatSessionElapsed,
} from './utils/discordRpc';
import { WindowTitleBar } from './components/WindowTitleBar';
import { Sidebar } from './components/Sidebar';
import { PlayView } from './components/PlayView';
import { DirectConnectView } from './components/DirectConnectView';
import { HostView } from './components/HostView';
import { NewsView } from './components/NewsView';
import { DiscordView, ForumView } from './components/CommunityViews';
import { MerchView, TopUpView } from './components/StoreViews';
import { WikiView } from './components/WikiView';
import { ModsView } from './components/ModsView';
import { SettingsModal } from './components/SettingsView';
import { F8ConsoleModal } from './components/F8ConsoleModal';
import {
  ServerInspectModal,
  UpdateDetailModal,
  VideoGuideModal,
} from './components/LauncherModals';
import { LaunchProgressModal } from './components/LaunchProgressModal';
import {
  NotificationCenter,
  type NotificationItem,
} from './components/NotificationCenter';
import { AuthView, type AuthSession } from './components/AuthView';
import { AdminPanelView } from './components/AdminPanelView';
import { ExternalLinkConfirmModal } from './components/LinkModals';
import { LanguageProvider } from './i18n/LanguageContext';
import {
  MESSAGES,
  formatNumberLocale,
  pickText,
  resolveLocale,
} from './i18n/translations';

const STORAGE_KEYS = {
  favorites: 'sixmp_favorites_v1',
  history: 'sixmp_ip_history_v1',
  resources: 'sixmp_resources_v2',
  settings: 'sixmp_settings_v2',
  forum: 'sixmp_forum_v1',
  balance: 'sixmp_balance_v1',
  transactions: 'sixmp_tx_v1',
  auth: 'sixmp_auth_v1',
  newsLikes: 'sixmp_news_likes_v1',
  host: 'sixmp_host_v1',
  servers: 'sixmp_servers_v1',
  news: 'sixmp_news_v1',
  wiki: 'sixmp_wiki_v1',
  links: 'sixmp_links_v1',
  banner: 'sixmp_banner_v1',
  audit: 'sixmp_audit_v1',
  recentServer: 'sixmp_recent_server_v1',
};

const DEFAULT_EXTERNAL_LINKS: ExternalLinksConfig = {
  forumUrl: 'https://forum.sixmp.dev',
  discordUrl: 'https://discord.gg/sixm-community',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimeStr(): string {
  const d = new Date();
  return d.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('play');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [updaterStatus, setUpdaterStatus] = useState<LauncherUpdaterStatus>({
    state: 'idle',
    currentVersion: '0.4.0',
  });
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);

  // Авторизация / регистрация SixMp ID
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    readStorage<AuthSession | null>(STORAGE_KEYS.auth, null)
  );
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(() => {
    if (isAutostart) return false;
    return readStorage<AuthSession | null>(STORAGE_KEYS.auth, null) === null;
  });

  // Система всплывающих уведомлений
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (type: 'success' | 'error', title: string, subtitle?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [...prev.slice(-3), { id, type, title, subtitle }]);
      setTimeout(() => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  // Состояние окна десктопного лаунчера
  const [isMaximized, setIsMaximized] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showClosePrompt, setShowClosePrompt] = useState(false);

  // Данные экосистемы SixM (управляемые в т.ч. через Админ-панель)
  const [servers, setServers] = useState<SixMServer[]>(() =>
    readStorage(STORAGE_KEYS.servers, INITIAL_SERVERS)
  );
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>(() =>
    readStorage(STORAGE_KEYS.news, INITIAL_NEWS)
  );
  const [wikiSections, setWikiSections] = useState<WikiSection[]>(() =>
    readStorage(STORAGE_KEYS.wiki, WIKI_SECTIONS)
  );
  const [externalLinks, setExternalLinks] = useState<ExternalLinksConfig>(() =>
    readStorage(STORAGE_KEYS.links, DEFAULT_EXTERNAL_LINKS)
  );
  const [pendingLinkTarget, setPendingLinkTarget] = useState<'forum' | 'discord' | null>(
    null
  );
  const [adminBanner, setAdminBanner] = useState<AdminLauncherBanner>(() =>
    readStorage(STORAGE_KEYS.banner, {
      enabled: false,
      text: 'Добро пожаловать в обновлённый лаунчер SixMp v0.4.0!',
      maintenanceMode: false,
    })
  );
  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>(() =>
    readStorage(STORAGE_KEYS.audit, [])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.favorites, ['leonida-rp'])
  );
  const [ipHistory, setIpHistory] = useState<IpHistoryEntry[]>(() =>
    readStorage(STORAGE_KEYS.history, [
      {
        id: 'hist-1',
        address: '127.0.0.1:30120',
        serverName: 'LARP Testbed (Local)',
        lastConnectedAt: 'Сегодня, 12:10',
        runtime: 'larp',
      },
    ])
  );
  const [resources, setResources] = useState<LuaResourceMod[]>(() =>
    readStorage(STORAGE_KEYS.resources, INITIAL_RESOURCES)
  );
  const [settings, setSettings] = useState<LauncherSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<LauncherSettings>>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  }));
  const locale = resolveLocale(settings.language);
  const m = MESSAGES[locale];

  const checkLauncherUpdates = useCallback(async (showNoUpdateNotice = false) => {
    if (!window.sixm) return;
    setUpdateBannerDismissed(false);
    try {
      const status = await window.sixm.checkForUpdates();
      setUpdaterStatus(status);
      if (showNoUpdateNotice && status.state === 'up-to-date') {
        notify(
          'success',
          pickText(locale, 'Обновлений нет', 'Launcher is up to date', 'Launcher ist aktuell'),
          `${pickText(locale, 'Установлена версия', 'Installed version', 'Installierte Version')} ${status.currentVersion}`
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setUpdaterStatus((current) => ({ ...current, state: 'error', error: message }));
      if (showNoUpdateNotice) {
        notify('error', m.common.error, message);
      }
    }
  }, [locale, m.common.error, notify]);

  const installLauncherUpdate = useCallback(async () => {
    if (!window.sixm) return;
    const result = await window.sixm.installUpdate();
    if (!result.ok) {
      notify('error', m.common.error, result.error);
    }
  }, [m.common.error, notify]);

  useEffect(() => {
    if (!window.sixm) return;
    const unsubscribe = window.sixm.onUpdaterStatus(setUpdaterStatus);
    void window.sixm.updaterStatus().then(setUpdaterStatus);
    void checkLauncherUpdates();
    return unsubscribe;
  }, [checkLauncherUpdates]);

  const [forumTopics, setForumTopics] = useState<ForumTopic[]>(() =>
    readStorage(STORAGE_KEYS.forum, INITIAL_FORUM_TOPICS)
  );
  const [balanceRub, setBalanceRub] = useState<number>(() =>
    readStorage(STORAGE_KEYS.balance, 4500)
  );
  const [transactions, setTransactions] = useState<TopUpTransaction[]>(() =>
    readStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [likedArticleIds, setLikedArticleIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.newsLikes, [])
  );
  const [recentServerId, setRecentServerId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.recentServer, 'leonida-rp')
  );
  const [selectedNewsArticleId, setSelectedNewsArticleId] = useState<string | null>(null);
  const [hostState, setHostState] = useState<HostLobbyState>(() =>
    readStorage(STORAGE_KEYS.host, {
      isRunning: false,
      lobbyCode: generateLobbyCode(),
      port: 30120,
      maxPlayers: 30,
      connectedPlayers: [],
      startedAt: null,
      externalIpHint: '95.165.42.18',
    })
  );

  // Discord Rich Presence
  const [discordPresence, setDiscordPresence] = useState<DiscordPresenceState>(() =>
    createIdlePresence(
      settings.enableDiscordRpc ?? true,
      settings.nickname,
      settings.activeRuntime,
      nowTimeStr(),
      resolveLocale(settings.language)
    )
  );
  const [sessionNowMs, setSessionNowMs] = useState(() => Date.now());

  // Состояние модала запуска игры
  const [launchModalState, setLaunchModalState] = useState<{
    open: boolean;
    serverName: string;
    serverAddress: string;
    stageLabel: string;
    progressPct: number;
  }>({
    open: false,
    serverName: '',
    serverAddress: '',
    stageLabel: m.launch.checkingFiles,
    progressPct: 12,
  });
  const launchCancelTokenRef = useRef<number>(0);

  // Состояние подключения и консоли F8
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [activeServerAddress, setActiveServerAddress] = useState<string | null>(null);
  const [activeServerName, setActiveServerName] = useState<string | null>(null);
  const [launchingServerId, setLaunchingServerId] = useState<string | null>(null);
  const [launchBanner, setLaunchBanner] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogEntry[]>([
    {
      id: 'init-1',
      timestamp: '00:00:01',
      level: 'info',
      text: '[sixm-launcher] Инициализация SixMp v0.4.0 (ядро Rust + Lua 5.4 / mlua)',
    },
    {
      id: 'init-2',
      timestamp: '00:00:01',
      level: 'info',
      text: '[discord-rpc] Подключен сокет \\\\.\\pipe\\discord-ipc-0 (App ID: 1294827105928374272)',
    },
    {
      id: 'init-3',
      timestamp: '00:00:01',
      level: 'info',
      text: '[sixm-master] Мастер-список загружен. Порт по умолчанию: 30120. Нажмите F8 для команд.',
    },
  ]);

  // Модальные окна
  const [videoGuideOpen, setVideoGuideOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [inspectedServer, setInspectedServer] = useState<SixMServer | null>(null);

  const appendLog = useCallback(
    (level: ConsoleLogEntry['level'], text: string) => {
      setConsoleLogs((prev) => [
        ...prev.slice(-120),
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTimeStr(),
          level,
          text,
        },
      ]);
    },
    []
  );

  // Синхронизация Discord Rich Presence с бэкендом IPC
  const syncDiscordPresence = useCallback(
    async (nextPresence: DiscordPresenceState, logChange = true) => {
      setDiscordPresence(nextPresence);
      const payload = buildDiscordIpcPayload(nextPresence);
      try {
        await fetch('/api/sixm/discord-rpc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (logChange) {
          appendLog(
            'info',
            nextPresence.enabled
              ? `[discord-rpc] Статус обновлен → ${nextPresence.details} (${nextPresence.state})`
              : '[discord-rpc] Статус очищен (Discord Rich Presence отключен)'
          );
        }
      } catch {
        // Не блокируем лаунчер при недоступности IPC-прокси
      }
    },
    [appendLog]
  );

  // Живой таймер длительности текущей игровой сессии
  useEffect(() => {
    if (!discordPresence.sessionStartedAt) return;
    const timer = setInterval(() => setSessionNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [discordPresence.sessionStartedAt]);

  // Синхронизация с localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(ipHistory));
  }, [ipHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.resources, JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    void window.sixm?.setSettings(settings);
  }, [settings]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.forum, JSON.stringify(forumTopics));
  }, [forumTopics]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.balance, JSON.stringify(balanceRub));
  }, [balanceRub]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.newsLikes, JSON.stringify(likedArticleIds));
  }, [likedArticleIds]);

  useEffect(() => {
    if (recentServerId) {
      localStorage.setItem(STORAGE_KEYS.recentServer, JSON.stringify(recentServerId));
    }
  }, [recentServerId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.host, JSON.stringify(hostState));
  }, [hostState]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.servers, JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.news, JSON.stringify(newsArticles));
  }, [newsArticles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wiki, JSON.stringify(wikiSections));
  }, [wikiSections]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.links, JSON.stringify(externalLinks));
  }, [externalLinks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.banner, JSON.stringify(adminBanner));
  }, [adminBanner]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLog));
  }, [auditLog]);

  useEffect(() => {
    if (authSession) {
      localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(authSession));
    }
  }, [authSession]);

  // Загрузка актуального мастер-листа серверов от бэкенда лаунчера (если нет локальных правок админа)
  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEYS.servers)) return;
    let mounted = true;
    fetch('/api/sixm/master')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data && Array.isArray(data.servers) && data.servers.length > 0) {
          setServers(data.servers);
        }
      })
      .catch(() => {
        // Остаемся на встроенном списке серверов
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Горячая клавиша F8 для открытия/закрытия консоли
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F8' && settings.enableF8Console && !showAuthScreen) {
        e.preventDefault();
        setConsoleOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.enableF8Console, showAuthScreen]);

  const handleAuthenticated = (session: AuthSession) => {
    setAuthSession(session);
    setShowAuthScreen(false);
    if (session.nickname && session.nickname !== settings.nickname) {
      setSettings((prev) => ({ ...prev, nickname: session.nickname }));
      syncDiscordPresence(
        createIdlePresence(
          settings.enableDiscordRpc,
          session.nickname,
          settings.activeRuntime,
          nowTimeStr(),
          locale
        ),
        false
      );
    }
    appendLog(
      'info',
      session.mode === 'guest'
        ? `[auth] Вход выполнен в гостевом режиме (${session.nickname}).`
        : `[auth] Авторизация SixMp ID выполнена (${session.nickname}).`
    );
  };

  // Управление встроенным сервером (вкладка «Хост»)
  const handleToggleHost = useCallback(async () => {
    const nextRunning = !hostState.isRunning;
    try {
      await fetch(nextRunning ? '/api/sixm/host/start' : '/api/sixm/host/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lobbyCode: hostState.lobbyCode,
          port: settings.defaultPort,
        }),
      });
    } catch {
      // Работаем автономно в локальном состоянии, если прокси недоступен
    }

    setHostState((prev) => ({
      ...prev,
      isRunning: nextRunning,
      port: settings.defaultPort,
      startedAt: nextRunning ? nowTimeStr() : null,
      connectedPlayers: nextRunning
        ? [settings.nickname || 'LeonidaRunner']
        : [],
    }));

    if (nextRunning) {
      appendLog(
        'info',
        `[sixm-host] Локальный сервер запущен в лаунчере (порт ${settings.defaultPort}, код лобби: ${hostState.lobbyCode}, лимит: 30 игроков).`
      );
      notify(
        'success',
        m.common.success,
        pickText(
          locale,
          `Сервер запущен · Код лобби: ${hostState.lobbyCode}`,
          `Server started · Lobby code: ${hostState.lobbyCode}`,
          `Server gestartet · Lobby-Code: ${hostState.lobbyCode}`
        )
      );
    } else {
      appendLog('warn', '[sixm-host] Локальный сервер остановлен хостом.');
      notify(
        'success',
        m.common.success,
        pickText(
          locale,
          'Локальный хост-сервер остановлен',
          'Local host server stopped',
          'Lokaler Host-Server gestoppt'
        )
      );
    }
  }, [
    appendLog,
    hostState.isRunning,
    hostState.lobbyCode,
    locale,
    m.common.success,
    notify,
    settings.defaultPort,
    settings.nickname,
  ]);

  const handleRegenerateLobbyCode = useCallback(() => {
    const nextCode = generateLobbyCode();
    setHostState((prev) => ({ ...prev, lobbyCode: nextCode }));
    appendLog('info', `[sixm-host] Сгенерирован новый код лобби: ${nextCode}`);
    notify(
      'success',
      m.common.success,
      pickText(
        locale,
        `Новый код лобби: ${nextCode}`,
        `New lobby code: ${nextCode}`,
        `Neuer Lobby-Code: ${nextCode}`
      )
    );
  }, [appendLog, locale, m.common.success, notify]);

  const cancelActiveLaunch = useCallback(() => {
    launchCancelTokenRef.current += 1;
    setLaunchModalState((prev) => ({ ...prev, open: false }));
    setLaunchingServerId(null);
    appendLog('warn', '[sixm-launcher] Запуск sixm-client отменён пользователем.');
    notify('error', m.common.error, m.launch.launchCancelled);
    syncDiscordPresence(
      activeServerAddress && activeServerName
        ? createInGamePresence(
            settings.enableDiscordRpc,
            settings.nickname,
            activeServerName,
            activeServerAddress,
            settings.activeRuntime,
            discordPresence.sessionStartedAt ?? Date.now(),
            nowTimeStr(),
            locale
          )
        : createIdlePresence(
            settings.enableDiscordRpc,
            settings.nickname,
            settings.activeRuntime,
            nowTimeStr(),
            locale
          ),
      false
    );
  }, [
    activeServerAddress,
    activeServerName,
    appendLog,
    discordPresence.sessionStartedAt,
    locale,
    m.common.error,
    m.launch.launchCancelled,
    notify,
    settings.activeRuntime,
    settings.enableDiscordRpc,
    settings.nickname,
    syncDiscordPresence,
  ]);

  const connectToAddress = useCallback(
    async (
      address: string,
      serverName?: string,
      serverId?: string,
      runtimeOverride?: SixMRuntime
    ) => {
      const token = launchCancelTokenRef.current + 1;
      launchCancelTokenRef.current = token;
      const targetRuntime = runtimeOverride ?? settings.activeRuntime;
      const displayName = serverName ?? `SixM (${address})`;

      if (serverId) setLaunchingServerId(serverId);

      setLaunchModalState({
        open: true,
        serverName: displayName,
        serverAddress: address,
        stageLabel: m.launch.checkingFiles,
        progressPct: 22,
      });

      appendLog(
        'net',
        `[sixm-client] Подключение к ${address} (рантайм: ${targetRuntime.toUpperCase()})...`
      );

      await syncDiscordPresence(
        createLaunchingPresence(
          settings.enableDiscordRpc,
          settings.nickname,
          displayName,
          address,
          targetRuntime,
          nowTimeStr(),
          locale
        ),
        false
      );

      await sleep(550);
      if (launchCancelTokenRef.current !== token) return;

      let resolvedName = displayName;

      if (settings.autoProbeInfoJson) {
        setLaunchModalState((prev) => ({
          ...prev,
          stageLabel: m.launch.probingEndpoints,
          progressPct: 54,
        }));
        try {
          const probeResp = await fetch(
            `/api/sixm/probe?address=${encodeURIComponent(address)}`
          );
          const probeJson = await probeResp.json();
          if (probeJson?.ok && probeJson?.info) {
            if (!serverName && probeJson.info.vars?.sv_projectName) {
              resolvedName = probeJson.info.vars.sv_projectName;
            }
            appendLog(
              'info',
              `[http] /info.json: ${probeJson.info.vars.sv_projectName} | ${probeJson.info.players}/${probeJson.info.maxPlayers} | ресурсы: ${probeJson.info.resources.length}`
            );
          }
        } catch {
          appendLog('warn', `[http] Не удалось предварительно опросить /info.json для ${address}`);
        }
      }

      if (launchCancelTokenRef.current !== token) return;

      setLaunchModalState((prev) => ({
        ...prev,
        serverName: resolvedName,
        stageLabel: m.launch.initMlua,
        progressPct: 84,
      }));
      await sleep(480);
      if (launchCancelTokenRef.current !== token) return;

      try {
        const launchResp = await fetch('/api/sixm/launch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address,
            runtime: targetRuntime,
            nickname: settings.nickname,
            launchArgs: settings.launchArgs,
          }),
        });
        const launchData = await launchResp.json();

        if (launchCancelTokenRef.current !== token) return;

        if (launchData?.ok) {
          for (const line of launchData.steps ?? []) {
            appendLog('info', line);
          }

          setLaunchModalState((prev) => ({
            ...prev,
            stageLabel: m.launch.connected,
            progressPct: 100,
          }));
          await sleep(200);
          if (launchCancelTokenRef.current !== token) return;

          const startedAt = Date.now();
          setSessionNowMs(startedAt);
          setActiveServerAddress(address);
          setActiveServerName(resolvedName);
          setLaunchBanner(
            `${m.launch.bannerLaunched} (${targetRuntime.toUpperCase()}) → ${resolvedName}`
          );
          notify('success', m.common.success, `${m.launch.connectedTo} ${resolvedName}`);

          await syncDiscordPresence(
            createInGamePresence(
              settings.enableDiscordRpc,
              settings.nickname,
              resolvedName,
              address,
              targetRuntime,
              startedAt,
              nowTimeStr(),
              locale
            )
          );

          const matchedServer =
            (serverId ? servers.find((s) => s.id === serverId) : undefined) ??
            servers.find((s) => s.address.toLowerCase() === address.toLowerCase());
          if (matchedServer) {
            setRecentServerId(matchedServer.id);
          }

          const entry: IpHistoryEntry = {
            id: `hist-${Date.now()}`,
            address,
            serverName: resolvedName,
            lastConnectedAt: nowTimeStr(),
            runtime: targetRuntime,
          };
          setIpHistory((prev) => [
            entry,
            ...prev.filter((item) => item.address !== address).slice(0, 14),
          ]);
        } else {
          const msg = launchData?.error ?? m.launch.failedToLaunch;
          appendLog('error', msg);
          notify('error', m.common.error, msg);
        }
      } catch {
        appendLog('error', `[sixm-launcher] Ошибка локального IPC при запуске ${address}`);
        notify('error', m.common.error, `${m.launch.ipcError} ${address}`);
      } finally {
        if (launchCancelTokenRef.current === token) {
          setLaunchModalState((prev) => ({ ...prev, open: false }));
          setLaunchingServerId(null);
        }
      }
    },
    [
      appendLog,
      locale,
      m.common.error,
      m.common.success,
      m.launch.bannerLaunched,
      m.launch.checkingFiles,
      m.launch.connected,
      m.launch.connectedTo,
      m.launch.failedToLaunch,
      m.launch.initMlua,
      m.launch.ipcError,
      m.launch.probingEndpoints,
      notify,
      servers,
      settings.activeRuntime,
      settings.autoProbeInfoJson,
      settings.enableDiscordRpc,
      settings.launchArgs,
      settings.nickname,
      syncDiscordPresence,
    ]
  );

  const handlePlayServer = (server: SixMServer) => {
    connectToAddress(server.address, server.name, server.id, server.runtime);
  };

  const handleDisconnect = useCallback(() => {
    setActiveServerAddress(null);
    setActiveServerName(null);
    setLaunchBanner(null);
    appendLog('warn', '[sixm-client] Клиент остановлен пользователем.');
    notify('success', m.common.success, m.launch.sessionClosed);
    syncDiscordPresence(
      createIdlePresence(
        settings.enableDiscordRpc,
        settings.nickname,
        settings.activeRuntime,
        nowTimeStr(),
        locale
      )
    );
  }, [
    appendLog,
    locale,
    m.common.success,
    m.launch.sessionClosed,
    notify,
    settings.activeRuntime,
    settings.enableDiscordRpc,
    settings.nickname,
    syncDiscordPresence,
  ]);

  const handleToggleFavorite = (serverId: string) => {
    const exists = favoriteIds.includes(serverId);
    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== serverId) : [...prev, serverId]
    );
    notify(
      'success',
      m.common.success,
      exists
        ? pickText(
            locale,
            'Сервер удалён из избранного',
            'Server removed from favorites',
            'Server aus Favoriten entfernt'
          )
        : pickText(
            locale,
            'Сервер добавлен в избранное',
            'Server added to favorites',
            'Server zu Favoriten hinzugefügt'
          )
    );
  };

  const handleExecuteConsoleCommand = (rawCommand: string) => {
    appendLog('cmd', `> ${rawCommand}`);
    const result = executeF8Command(rawCommand, {
      activeServerAddress,
      activeRuntime: settings.activeRuntime,
      defaultPort: settings.defaultPort,
      enabledResourcesCount: resources.filter((r) => r.enabled).length,
    });

    if (result.action?.type === 'clear') {
      setConsoleLogs([]);
      return;
    }

    for (const log of result.logs) {
      appendLog(log.level, log.text);
    }

    if (result.action?.type === 'connect') {
      const targetAddr = result.action.address;
      const matched = servers.find(
        (s) => s.address.toLowerCase() === targetAddr.toLowerCase()
      );
      connectToAddress(targetAddr, matched?.name, matched?.id, matched?.runtime);
    } else if (result.action?.type === 'disconnect') {
      handleDisconnect();
    } else if (result.action?.type === 'set-runtime') {
      const nextRuntime = result.action.runtime;
      setSettings((prev) => ({
        ...prev,
        activeRuntime: nextRuntime,
      }));
      notify(
        'success',
        m.common.success,
        pickText(
          locale,
          `Рантайм изменён на ${nextRuntime.toUpperCase()}`,
          `Runtime switched to ${nextRuntime.toUpperCase()}`,
          `Runtime auf ${nextRuntime.toUpperCase()} geändert`
        )
      );
      syncDiscordPresence(
        activeServerAddress && activeServerName
          ? createInGamePresence(
              settings.enableDiscordRpc,
              settings.nickname,
              activeServerName,
              activeServerAddress,
              nextRuntime,
              discordPresence.sessionStartedAt ?? Date.now(),
              nowTimeStr(),
              locale
            )
          : createIdlePresence(
              settings.enableDiscordRpc,
              settings.nickname,
              nextRuntime,
              nowTimeStr(),
              locale
            )
      );
    }
  };

  const handleToggleDiscordRpc = () => {
    const nextEnabled = !settings.enableDiscordRpc;
    setSettings((prev) => ({ ...prev, enableDiscordRpc: nextEnabled }));
    syncDiscordPresence(
      activeServerAddress && activeServerName
        ? createInGamePresence(
            nextEnabled,
            settings.nickname,
            activeServerName,
            activeServerAddress,
            settings.activeRuntime,
            discordPresence.sessionStartedAt ?? Date.now(),
            nowTimeStr(),
            locale
          )
        : createIdlePresence(
            nextEnabled,
            settings.nickname,
            settings.activeRuntime,
            nowTimeStr(),
            locale
          )
    );
  };

  const handleTopUp = (amountRub: number, method: string) => {
    setBalanceRub((prev) => prev + amountRub);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        date: new Date().toLocaleDateString('ru-RU'),
        amountRub,
        method,
        status: 'Выполнено',
      },
      ...prev,
    ]);
  };

  const handlePurchaseMerch = (item: MerchItem, size: string): boolean => {
    if (balanceRub < item.priceRub) {
      return false;
    }
    setBalanceRub((prev) => prev - item.priceRub);
    setTransactions((prev) => [
      {
        id: `order-${Date.now()}`,
        date: new Date().toLocaleDateString('ru-RU'),
        amountRub: item.priceRub,
        method: `Покупка: ${item.title} (${size})`,
        status: 'Выполнено',
      },
      ...prev,
    ]);
    appendLog('info', `[store] Оформлен заказ: ${item.title} (${size})`);
    return true;
  };

  const recordAudit = useCallback((action: string, target: string) => {
    setAuditLog((prev) => [
      {
        id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowTimeStr(),
        action,
        target,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const localizedBannerText =
    adminBanner.text === 'Добро пожаловать в обновлённый лаунчер SixMp v0.4.0!'
      ? pickText(
          locale,
          'Добро пожаловать в обновлённый лаунчер SixMp v0.4.0!',
          'Welcome to the updated SixMp Launcher v0.4.0!',
          'Willkommen beim aktualisierten SixMp Launcher v0.4.0!'
        )
      : adminBanner.text;

  return (
    <LanguageProvider language={settings.language}>
      <MotionConfig reducedMotion="user">
        {showAuthScreen ? (
          <AuthView
            initialNickname={settings.nickname}
            onAuthenticated={handleAuthenticated}
            onNotify={notify}
          />
        ) : isMinimized ? (
          <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center p-6">
            <div className="bg-[#181A1F] border border-[#282C36] rounded-xl p-6 max-w-sm w-full text-center space-y-4">
              <div className="font-display italic font-black text-2xl text-white">SixMp</div>
              <p className="text-xs text-[#9CA3AF]">
                {m.launch.minimizedText}{' '}
                {activeServerAddress
                  ? `${m.launch.minimizedSession} ${activeServerAddress}`
                  : m.launch.minimizedReady}
              </p>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setIsMinimized(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5E7EB] hover:bg-white text-[#0E0F11] text-xs font-extrabold"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{m.launch.restoreWindowBtn}</span>
              </motion.button>
            </div>
          </div>
        ) : (
          <div
            className={`min-h-screen bg-[#090A0C] text-[#F3F4F6] flex flex-col ${
              isMaximized ? '' : 'p-2 sm:p-5 items-center justify-center'
            }`}
          >
            <div
              className={`w-full flex flex-col bg-[#0E0F11] overflow-hidden ${
                isMaximized
                  ? 'h-screen'
                  : 'max-w-[1380px] h-[860px] max-h-[94vh] rounded-2xl border border-[#252830] shadow-2xl'
              }`}
            >
              <WindowTitleBar
                version="0.4.0"
                activeServerAddress={activeServerAddress}
                isMaximized={isMaximized}
                onToggleMaximize={() => setIsMaximized((v) => !v)}
                onMinimize={() => setIsMinimized(true)}
                onRequestClose={() => setShowClosePrompt(true)}
                onOpenConsole={() => setConsoleOpen((v) => !v)}
                onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
              />

              <div className="flex-1 flex min-h-0">
                <Sidebar
                  activeSection={activeSection}
                  settingsOpen={settingsOpen}
                  hostRunning={hostState.isRunning}
                  onSelectSection={(nextSec) => {
                    setActiveSection(nextSec);
                    if (nextSec === 'news') {
                      setSelectedNewsArticleId(null);
                    }
                    playUiFeedback('tab', settings.uiVolume, settings.disableUiSounds);
                  }}
                  onRequestExternalLink={(target) => {
                    playUiFeedback('click', settings.uiVolume, settings.disableUiSounds);
                    setPendingLinkTarget(target);
                  }}
                  onOpenSettings={() => {
                    playUiFeedback('click', settings.uiVolume, settings.disableUiSounds);
                    setSettingsOpen(true);
                  }}
                  mobileOpen={mobileMenuOpen}
                  onCloseMobile={() => setMobileMenuOpen(false)}
                  accountNickname={authSession?.nickname ?? settings.nickname}
                  isGuestMode={!authSession || authSession.mode === 'guest'}
                  onOpenAuth={() => setShowAuthScreen(true)}
                />

                <main className="flex-1 min-w-0 overflow-y-auto bg-[#0E0F11] px-4 sm:px-7 py-5 sm:py-6">
                  {(adminBanner.enabled || adminBanner.maintenanceMode) && (
                    <div className="mb-5 bg-[#1B1317] border border-[#E81C5A]/45 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-white min-w-0">
                        {adminBanner.maintenanceMode ? (
                          <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <Megaphone className="w-4 h-4 text-[#E81C5A] shrink-0" />
                        )}
                        <span className="font-medium truncate">
                          {adminBanner.maintenanceMode && m.launch.maintenancePrefix}
                          {localizedBannerText}
                        </span>
                      </div>
                    </div>
                  )}

                  {launchBanner && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className="mb-5 bg-[#181A1F] border border-[#2B303C] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-white min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate font-medium">{launchBanner}</span>
                        {discordPresence.enabled && discordPresence.status === 'in-game' && (
                          <span className="font-mono text-[11px] text-[#9CA3AF] tabular-nums">
                            · Discord RPC: {discordPresence.serverName} ({discordPresence.serverIp}) ·{' '}
                            {formatSessionElapsed(discordPresence.sessionStartedAt, sessionNowMs)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={() => setConsoleOpen(true)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#23262F] hover:bg-[#2C303B] text-xs text-white"
                        >
                          <Terminal className="w-3 h-3" />
                          <span>{m.launch.f8LogsBtn}</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={handleDisconnect}
                          className="px-2.5 py-1 rounded-md text-xs text-[#9CA3AF] hover:text-white"
                        >
                          {m.launch.disconnectBtn}
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeSection === 'play' && (
                      <PlayView
                        servers={servers}
                        news={newsArticles}
                        favoriteIds={favoriteIds}
                        recentServer={resolveRecentServer(
                          servers,
                          recentServerId,
                          ipHistory.map((h) => h.address)
                        )}
                        launchingServerId={launchingServerId}
                        onToggleFavorite={handleToggleFavorite}
                        onPlayServer={handlePlayServer}
                        onInspectServer={setInspectedServer}
                        onOpenVideoGuide={() => setVideoGuideOpen(true)}
                        onOpenArticle={setActiveArticle}
                      />
                    )}

                    {activeSection === 'direct-ip' && (
                      <DirectConnectView
                        defaultPort={settings.defaultPort}
                        activeRuntime={settings.activeRuntime}
                        history={ipHistory}
                        onConnectAddress={(addr, name) => connectToAddress(addr, name)}
                        onRemoveHistory={(id) =>
                          setIpHistory((prev) => prev.filter((item) => item.id !== id))
                        }
                        onClearHistory={() => setIpHistory([])}
                        onLogMessage={appendLog}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'host' && (
                      <HostView
                        hostState={hostState}
                        onToggleHost={handleToggleHost}
                        onRegenerateCode={handleRegenerateLobbyCode}
                        onConnectSelf={(addr) =>
                          connectToAddress(
                            addr,
                            `${pickText(locale, 'Мой хост', 'My Host', 'Mein Host')} (${hostState.lobbyCode})`
                          )
                        }
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'news' && (
                      <NewsView
                        news={newsArticles}
                        likedArticleIds={likedArticleIds}
                        selectedArticleId={selectedNewsArticleId}
                        onSelectArticleId={(articleId) => {
                          setSelectedNewsArticleId(articleId);
                          if (articleId) {
                            setNewsArticles((prev) =>
                              prev.map((a) =>
                                a.id === articleId ? { ...a, views: a.views + 1 } : a
                              )
                            );
                          }
                        }}
                        onToggleLike={(articleId) => {
                          setLikedArticleIds((prev) => toggleLikedId(prev, articleId));
                          playUiFeedback('click', settings.uiVolume, settings.disableUiSounds);
                        }}
                      />
                    )}

                    {activeSection === 'forum' && (
                      <ForumView
                        topics={forumTopics}
                        nickname={settings.nickname}
                        onAddTopic={(topic) => setForumTopics((prev) => [topic, ...prev])}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'discord' && (
                      <DiscordView
                        presence={discordPresence}
                        onToggleRpc={handleToggleDiscordRpc}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'topup' && (
                      <TopUpView
                        onTopUp={handleTopUp}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'merch' && (
                      <MerchView
                        balanceRub={balanceRub}
                        onPurchaseItem={handlePurchaseMerch}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'wiki' && (
                      <WikiView sections={wikiSections} onNotify={notify} />
                    )}

                    {activeSection === 'mods' && (
                      <ModsView
                        resources={resources}
                        activeRuntime={settings.activeRuntime}
                        onSelectRuntime={(rt) => {
                          setSettings((prev) => ({ ...prev, activeRuntime: rt }));
                          appendLog(
                            'info',
                            `[sixm-runtime] Выбран профиль совместимости: ${rt.toUpperCase()}`
                          );
                        }}
                        onToggleInstallMod={(id) =>
                          setResources((prev) =>
                            prev.map((mod) =>
                              mod.id === id
                                ? { ...mod, installed: mod.installed === false }
                                : mod
                            )
                          )
                        }
                        onToggleResource={(id) =>
                          setResources((prev) =>
                            prev.map((mod) =>
                              mod.id === id ? { ...mod, enabled: !mod.enabled } : mod
                            )
                          )
                        }
                        onAddResource={(mod) => setResources((prev) => [mod, ...prev])}
                        onNotify={notify}
                      />
                    )}

                    {activeSection === 'admin' && (
                      <AdminPanelView
                        servers={servers}
                        resources={resources}
                        news={newsArticles}
                        wikiSections={wikiSections}
                        balanceRub={balanceRub}
                        transactions={transactions}
                        currentNickname={authSession?.nickname ?? settings.nickname}
                        externalLinks={externalLinks}
                        adminBanner={adminBanner}
                        auditLog={auditLog}
                        onSaveServer={(srv) => {
                          setServers((prev) => {
                            const exists = prev.some((s) => s.id === srv.id);
                            return exists
                              ? prev.map((s) => (s.id === srv.id ? srv : s))
                              : [srv, ...prev];
                          });
                          fetch('/api/sixm/servers', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(srv),
                          }).catch(() => {});
                          recordAudit('Сервер сохранён', `${srv.name} (${srv.address})`);
                          appendLog('info', `[admin] Обновлён сервер ${srv.name} (${srv.address})`);
                        }}
                        onDeleteServer={(id) => {
                          const removed = servers.find((s) => s.id === id);
                          setServers((prev) => prev.filter((s) => s.id !== id));
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              'Сервер удалён из списка',
                              'Server removed from list',
                              'Server aus Liste entfernt'
                            )
                          );
                          recordAudit('Удалён сервер', removed?.name ?? id);
                        }}
                        onJoinServer={(srv) =>
                          connectToAddress(srv.address, srv.name, srv.id, srv.runtime)
                        }
                        onSaveMod={(mod) => {
                          setResources((prev) => {
                            const exists = prev.some((mItem) => mItem.id === mod.id);
                            return exists
                              ? prev.map((mItem) => (mItem.id === mod.id ? mod : mItem))
                              : [mod, ...prev];
                          });
                          recordAudit('Мод сохранён', `${mod.name} v${mod.version}`);
                          appendLog('info', `[admin] Мод «${mod.name}» сохранён`);
                        }}
                        onDeleteMod={(id) => {
                          const removed = resources.find((mItem) => mItem.id === id);
                          setResources((prev) => prev.filter((mItem) => mItem.id !== id));
                          notify(
                            'success',
                            m.common.success,
                            pickText(locale, 'Мод удалён', 'Mod deleted', 'Mod gelöscht')
                          );
                          recordAudit('Удалён мод', removed?.name ?? id);
                        }}
                        onSaveNews={(article) => {
                          setNewsArticles((prev) => {
                            const exists = prev.some((n) => n.id === article.id);
                            return exists
                              ? prev.map((n) => (n.id === article.id ? article : n))
                              : [article, ...prev];
                          });
                          recordAudit('Новость сохранена', article.title);
                        }}
                        onDeleteNews={(id) => {
                          const removed = newsArticles.find((n) => n.id === id);
                          setNewsArticles((prev) => prev.filter((n) => n.id !== id));
                          notify(
                            'success',
                            m.common.success,
                            pickText(locale, 'Новость удалена', 'News deleted', 'Beitrag gelöscht')
                          );
                          recordAudit('Удалена новость', removed?.title ?? id);
                        }}
                        onSaveWiki={(sec) => {
                          setWikiSections((prev) => {
                            const exists = prev.some((w) => w.id === sec.id);
                            return exists
                              ? prev.map((w) => (w.id === sec.id ? sec : w))
                              : [...prev, sec];
                          });
                          recordAudit('Вики сохранена', sec.title);
                        }}
                        onDeleteWiki={(id) => {
                          const removed = wikiSections.find((w) => w.id === id);
                          setWikiSections((prev) => prev.filter((w) => w.id !== id));
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              'Раздел Вики удалён',
                              'Wiki section deleted',
                              'Wiki-Eintrag gelöscht'
                            )
                          );
                          recordAudit('Удалён раздел Вики', removed?.title ?? id);
                        }}
                        onGrantBalance={(targetNick, amountRub, reason) => {
                          setBalanceRub((prev) => prev + amountRub);
                          setTransactions((prev) => [
                            {
                              id: `adm-${Date.now()}`,
                              date: new Date().toLocaleDateString('ru-RU'),
                              amountRub,
                              method: `${reason} (${targetNick})`,
                              status: 'Выполнено',
                            },
                            ...prev,
                          ]);
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              `Выдано +${formatNumberLocale(locale, amountRub)} ₽ игроку ${targetNick}`,
                              `Granted +${formatNumberLocale(locale, amountRub)} ₽ to ${targetNick}`,
                              `+${formatNumberLocale(locale, amountRub)} ₽ an ${targetNick} gutgeschrieben`
                            )
                          );
                          recordAudit(
                            'Выдача баланса',
                            `+${amountRub} ₽ → ${targetNick}`
                          );
                          appendLog(
                            'info',
                            `[admin] Выдача баланса +${amountRub} ₽ игроку ${targetNick}`
                          );
                        }}
                        onSetExactBalance={(nextBal, reason) => {
                          setBalanceRub(nextBal);
                          setTransactions((prev) => [
                            {
                              id: `adm-set-${Date.now()}`,
                              date: new Date().toLocaleDateString('ru-RU'),
                              amountRub: nextBal,
                              method: reason,
                              status: 'Выполнено',
                            },
                            ...prev,
                          ]);
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              `Баланс установлен: ${formatNumberLocale(locale, nextBal)} ₽`,
                              `Balance set to ${formatNumberLocale(locale, nextBal)} ₽`,
                              `Kontostand gesetzt: ${formatNumberLocale(locale, nextBal)} ₽`
                            )
                          );
                          recordAudit('Корректировка баланса', `${nextBal} ₽`);
                        }}
                        onUpdateExternalLink={(target, nextUrl) => {
                          setExternalLinks((prev) => ({
                            ...prev,
                            [target === 'forum' ? 'forumUrl' : 'discordUrl']: nextUrl,
                          }));
                          const targetName = target === 'forum' ? m.nav.forum : m.nav.discord;
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              `Ссылка (${targetName}) обновлена`,
                              `${targetName} link updated`,
                              `${targetName}-Link aktualisiert`
                            )
                          );
                          recordAudit(
                            'Изменена ссылка',
                            `${target === 'forum' ? 'Форум' : 'Discord'} → ${nextUrl}`
                          );
                        }}
                        onUpdateAdminBanner={setAdminBanner}
                        onBroadcastToast={notify}
                        onResetAllData={() => {
                          setServers(INITIAL_SERVERS);
                          setResources(INITIAL_RESOURCES);
                          setNewsArticles(INITIAL_NEWS);
                          setWikiSections(WIKI_SECTIONS);
                          setExternalLinks(DEFAULT_EXTERNAL_LINKS);
                          notify(
                            'success',
                            m.common.success,
                            pickText(
                              locale,
                              'Контент сброшен по умолчанию',
                              'Default content restored',
                              'Standardinhalt wiederhergestellt'
                            )
                          );
                          recordAudit('Сброс контента', 'Заводские данные SixMp');
                        }}
                        onRecordAudit={recordAudit}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>
          </div>

          {/* Модальное окно Настройки (скриншоты 3-5) */}
          <SettingsModal
            open={settingsOpen}
            settings={settings}
            onClose={() => setSettingsOpen(false)}
            onSaveSettings={(next) => {
              const nextLocale = resolveLocale(next.language);
              setSettings(next);
              appendLog('info', '[sixm-launcher] Конфигурация лаунчера сохранена.');
              syncDiscordPresence(
                activeServerAddress && activeServerName
                  ? createInGamePresence(
                      next.enableDiscordRpc,
                      next.nickname,
                      activeServerName,
                      activeServerAddress,
                      next.activeRuntime,
                      discordPresence.sessionStartedAt ?? Date.now(),
                      nowTimeStr(),
                      nextLocale
                    )
                  : createIdlePresence(
                      next.enableDiscordRpc,
                      next.nickname,
                      next.activeRuntime,
                      nowTimeStr(),
                      nextLocale
                    ),
                false
              );
            }}
            onResetSettings={() => {
              setSettings(DEFAULT_SETTINGS);
              syncDiscordPresence(
                createIdlePresence(
                  DEFAULT_SETTINGS.enableDiscordRpc,
                  DEFAULT_SETTINGS.nickname,
                  DEFAULT_SETTINGS.activeRuntime,
                  nowTimeStr(),
                  resolveLocale(DEFAULT_SETTINGS.language)
                )
              );
            }}
            onClearCache={() => {
              setSettings((prev) => ({ ...prev, cacheSizeMb: 0 }));
              appendLog('info', '[sixm-cache] Кэш Lua-скриптов и изображений очищен.');
            }}
            onCheckUpdates={() => checkLauncherUpdates(true)}
            onLogAction={(text) => appendLog('info', text)}
            onNotify={notify}
          />

          {/* Модал запуска игры */}
          <LaunchProgressModal
            open={launchModalState.open}
            serverName={launchModalState.serverName}
            serverAddress={launchModalState.serverAddress}
            stageLabel={launchModalState.stageLabel}
            progressPct={launchModalState.progressPct}
            onCancel={cancelActiveLaunch}
          />

          {/* Встроенная консоль F8 */}
          <F8ConsoleModal
            open={consoleOpen}
            logs={consoleLogs}
            activeServerAddress={activeServerAddress}
            onClose={() => setConsoleOpen(false)}
            onExecuteCommand={handleExecuteConsoleCommand}
            onClearLogs={() => setConsoleLogs([])}
          />

          {/* Видео-гайд */}
          <VideoGuideModal
            open={videoGuideOpen}
            onClose={() => setVideoGuideOpen(false)}
            onOpenQuickIp={() => setActiveSection('direct-ip')}
          />

          {/* Детали новости/обновления */}
          <UpdateDetailModal
            article={activeArticle}
            onClose={() => setActiveArticle(null)}
          />

          {/* Инспектор сервера (/info.json и /players.json) */}
          <ServerInspectModal
            server={inspectedServer}
            onClose={() => setInspectedServer(null)}
            onPlayServer={handlePlayServer}
          />

          {/* Модальное окно подтверждения перехода по внешней ссылке Форум / Discord */}
          <ExternalLinkConfirmModal
            open={pendingLinkTarget !== null}
            label={pendingLinkTarget === 'forum' ? m.nav.forum : m.nav.discord}
            url={
              pendingLinkTarget === 'forum'
                ? externalLinks.forumUrl
                : externalLinks.discordUrl
            }
            onConfirm={() => {
              const targetUrl =
                pendingLinkTarget === 'forum'
                  ? externalLinks.forumUrl
                  : externalLinks.discordUrl;
              appendLog('info', `[launcher] Переход по внешней ссылке: ${targetUrl}`);
              setPendingLinkTarget(null);
            }}
            onCancel={() => setPendingLinkTarget(null)}
            onNotify={notify}
          />

          {/* Подтверждение закрытия окна лаунчера */}
          {showClosePrompt && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={m.launch.closePromptTitle}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.16 }}
                className="bg-[#181A1F] border border-[#282C36] rounded-xl max-w-sm w-full p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-white">
                    {m.launch.closePromptTitle}
                  </h2>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => setShowClosePrompt(false)}
                    aria-label={m.common.cancel}
                    className="p-1 rounded text-[#9CA3AF] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  {m.launch.closePromptDesc}
                </p>
                <div className="flex justify-end gap-2">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => {
                      setShowClosePrompt(false);
                      setIsMinimized(true);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#23262F] hover:bg-[#2C303B] text-xs font-semibold text-white"
                  >
                    {m.launch.minimizeBgBtn}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setShowClosePrompt(false)}
                    className="px-4 py-2 rounded-lg bg-[#E5E7EB] hover:bg-white text-[#0E0F11] text-xs font-bold"
                  >
                    {m.launch.stayBtn}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Всплывающие уведомления поверх всех окон лаунчера */}
      <NotificationCenter
        notifications={notifications}
        onDismiss={dismissNotification}
      />

      {!updateBannerDismissed &&
        ['available', 'downloading', 'downloaded', 'error'].includes(updaterStatus.state) && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-[70] w-[min(420px,calc(100vw-2.5rem))] rounded-2xl border border-[#39303A] bg-[#171519] p-4 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <Download className="mt-0.5 h-5 w-5 shrink-0 text-[#E81C5A]" />
              <div className="min-w-0 flex-1">
                <div className="font-display text-sm font-bold text-white">
                  {updaterStatus.state === 'error'
                    ? pickText(locale, 'Не удалось обновить лаунчер', 'Launcher update failed', 'Launcher-Update fehlgeschlagen')
                    : updaterStatus.state === 'downloaded'
                      ? pickText(locale, 'Обновление готово', 'Update ready', 'Update bereit')
                      : `${pickText(locale, 'Доступно обновление', 'Update available', 'Update verfügbar')} ${updaterStatus.version ? `v${updaterStatus.version}` : ''}`}
                </div>
                <p className="mt-1 text-xs text-[#A7A1AA]">
                  {updaterStatus.state === 'error'
                    ? updaterStatus.error
                    : updaterStatus.state === 'downloaded'
                      ? pickText(locale, 'Перезапустите лаунчер, чтобы установить его.', 'Restart the launcher to install it.', 'Launcher neu starten, um es zu installieren.')
                      : updaterStatus.state === 'downloading'
                        ? `${pickText(locale, 'Загрузка обновления', 'Downloading update', 'Update wird heruntergeladen')} — ${updaterStatus.progress ?? 0}%`
                        : pickText(locale, 'Загрузка начнётся автоматически.', 'The download will start automatically.', 'Der Download startet automatisch.')}
                </p>
                {updaterStatus.state === 'downloading' && (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#E81C5A] transition-[width]"
                      style={{ width: `${updaterStatus.progress ?? 0}%` }}
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setUpdateBannerDismissed(true)}
                aria-label={pickText(locale, 'Закрыть', 'Dismiss', 'Schließen')}
                className="rounded-md p-1 text-[#8F8A92] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              {updaterStatus.state === 'error' && (
                <button
                  type="button"
                  onClick={() => void checkLauncherUpdates()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2A252C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#38313B]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {pickText(locale, 'Повторить', 'Retry', 'Erneut versuchen')}
                </button>
              )}
              {updaterStatus.state === 'downloaded' && (
                <button
                  type="button"
                  onClick={() => void installLauncherUpdate()}
                  className="rounded-lg bg-[#E81C5A] px-3 py-2 text-xs font-bold text-white hover:bg-[#F12B69]"
                >
                  {pickText(locale, 'Установить и перезапустить', 'Install and restart', 'Installieren und neu starten')}
                </button>
              )}
            </div>
          </div>
        )}
      </MotionConfig>
    </LanguageProvider>
  );
}
