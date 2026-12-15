import type { DiscordPresenceState, SixMRuntime } from '../types/sixm';
import { pickText, type AppLocale } from '../i18n/translations';

export const SIXMP_DISCORD_CLIENT_ID = '1294827105928374272';

/**
 * Создает состояние Discord Rich Presence в главном меню лаунчера.
 */
export function createIdlePresence(
  enabled: boolean,
  nickname: string,
  runtime: SixMRuntime,
  nowStr: string | null = null,
  locale: AppLocale = 'ru'
): DiscordPresenceState {
  if (!enabled) {
    return {
      enabled: false,
      status: 'disabled',
      clientId: SIXMP_DISCORD_CLIENT_ID,
      nickname,
      details: pickText(
        locale,
        'Discord Rich Presence отключен',
        'Discord Rich Presence disabled',
        'Discord Rich Presence deaktiviert'
      ),
      state: pickText(
        locale,
        'Включите интеграцию в настройках лаунчера',
        'Enable integration in launcher settings',
        'Integration in den Einstellungen aktivieren'
      ),
      serverName: null,
      serverIp: null,
      runtime,
      sessionStartedAt: null,
      lastSyncedAt: nowStr,
    };
  }

  return {
    enabled: true,
    status: 'idle',
    clientId: SIXMP_DISCORD_CLIENT_ID,
    nickname,
    details: pickText(locale, 'В лаунчере SixMp', 'In SixMp Launcher', 'Im SixMp Launcher'),
    state: pickText(
      locale,
      `Выбор сервера · Профиль ${runtime.toUpperCase()}`,
      `Browsing servers · ${runtime.toUpperCase()} profile`,
      `Serverauswahl · ${runtime.toUpperCase()} Profil`
    ),
    serverName: null,
    serverIp: null,
    runtime,
    sessionStartedAt: null,
    lastSyncedAt: nowStr,
  };
}

/**
 * Создает состояние Discord Rich Presence во время проверки файлов и запуска sixm-client.
 */
export function createLaunchingPresence(
  enabled: boolean,
  nickname: string,
  serverName: string,
  serverIp: string,
  runtime: SixMRuntime,
  nowStr: string | null = null,
  locale: AppLocale = 'ru'
): DiscordPresenceState {
  if (!enabled) {
    return createIdlePresence(false, nickname, runtime, nowStr, locale);
  }

  return {
    enabled: true,
    status: 'launching',
    clientId: SIXMP_DISCORD_CLIENT_ID,
    nickname,
    details: pickText(
      locale,
      `Подключение к ${serverName}`,
      `Connecting to ${serverName}`,
      `Verbinde mit ${serverName}`
    ),
    state: pickText(
      locale,
      `IP: ${serverIp} · Проверка файлов`,
      `IP: ${serverIp} · Verifying files`,
      `IP: ${serverIp} · Dateien prüfen`
    ),
    serverName,
    serverIp,
    runtime,
    sessionStartedAt: null,
    lastSyncedAt: nowStr,
  };
}

/**
 * Создает активное игровое состояние Discord Rich Presence с временем начала сессии.
 */
export function createInGamePresence(
  enabled: boolean,
  nickname: string,
  serverName: string,
  serverIp: string,
  runtime: SixMRuntime,
  sessionStartedAt: number,
  nowStr: string | null = null,
  locale: AppLocale = 'ru'
): DiscordPresenceState {
  if (!enabled) {
    return createIdlePresence(false, nickname, runtime, nowStr, locale);
  }

  return {
    enabled: true,
    status: 'in-game',
    clientId: SIXMP_DISCORD_CLIENT_ID,
    nickname,
    details: pickText(
      locale,
      `Сервер: ${serverName}`,
      `Server: ${serverName}`,
      `Server: ${serverName}`
    ),
    state: `IP: ${serverIp} · ${runtime.toUpperCase()}`,
    serverName,
    serverIp,
    runtime,
    sessionStartedAt,
    lastSyncedAt: nowStr,
  };
}

/**
 * Форматирует длительность сессии Discord Rich Presence (MM:SS или HH:MM:SS).
 */
export function formatSessionElapsed(
  sessionStartedAt: number | null,
  nowMs: number = Date.now()
): string {
  if (!sessionStartedAt || nowMs < sessionStartedAt) {
    return '00:00';
  }
  const totalSeconds = Math.floor((nowMs - sessionStartedAt) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Формирует стандартный IPC-пакет Discord SET_ACTIVITY для локального сокета discord-ipc-0.
 */
export function buildDiscordIpcPayload(
  presence: DiscordPresenceState,
  locale: AppLocale = 'ru'
) {
  if (!presence.enabled || presence.status === 'disabled') {
    return {
      cmd: 'SET_ACTIVITY',
      args: {
        pid: 14820,
        activity: null,
      },
    };
  }

  return {
    cmd: 'SET_ACTIVITY',
    args: {
      pid: 14820,
      activity: {
        details: presence.details,
        state: presence.state,
        timestamps: presence.sessionStartedAt
          ? { start: Math.floor(presence.sessionStartedAt / 1000) }
          : undefined,
        assets: {
          large_image: 'sixmp_logo',
          large_text: 'SixMp Launcher v0.4.0',
          small_image: `runtime_${presence.runtime}`,
          small_text: `SixM Lua 5.4 (${presence.runtime.toUpperCase()})`,
        },
        buttons: presence.serverIp
          ? [
              {
                label: pickText(
                  locale,
                  'Подключиться (SixM)',
                  'Connect (SixM)',
                  'Verbinden (SixM)'
                ),
                url: `sixm://connect/${presence.serverIp}`,
              },
            ]
          : undefined,
      },
    },
  };
}
