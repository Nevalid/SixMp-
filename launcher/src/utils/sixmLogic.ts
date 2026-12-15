import type {
  ConsoleLogEntry,
  LuaResourceMod,
  ModCategory,
  NewsArticle,
  NewsSortOrder,
  ServerCategory,
  SixMRuntime,
  SixMServer,
} from '../types/sixm';

export const DEFAULT_SIXM_PORT = 30120;
const LOBBY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface ParsedServerAddress {
  valid: boolean;
  host: string;
  port: number;
  normalized: string;
  error?: string;
}

/**
 * Генерирует 6-символьный код лобби (буквы и цифры) для вкладки «Хост».
 */
export function generateLobbyCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * LOBBY_ALPHABET.length);
    code += LOBBY_ALPHABET[idx];
  }
  return code;
}

/**
 * Проверяет корректность 6-символьного кода лобби (буквы и цифры).
 */
export function isValidLobbyCode(raw: string): boolean {
  return /^[A-Z0-9]{6}$/i.test(raw.trim());
}

/**
 * Нормализует и проверяет внешнюю ссылку (Форум / Discord) из админ-панели.
 */
export function normalizeExternalUrl(rawInput: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Введите ссылку' };
  }
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return { valid: false, normalized: '', error: 'Недопустимая схема ссылки' };
  }
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProto);
    if (!url.hostname || !url.hostname.includes('.')) {
      return { valid: false, normalized: '', error: 'Укажите корректный домен (например, https://discord.gg/sixmp)' };
    }
    return { valid: true, normalized: url.toString() };
  } catch {
    return { valid: false, normalized: '', error: 'Некорректный формат URL' };
  }
}

/**
 * Валидирует и начисляет/изменяет баланс через админ-панель.
 */
export function applyAdminBalanceGrant(
  currentBalance: number,
  rawAmount: number
): { valid: boolean; nextBalance: number; error?: string } {
  if (!Number.isFinite(rawAmount) || Math.floor(rawAmount) !== rawAmount || rawAmount <= 0) {
    return { valid: false, nextBalance: currentBalance, error: 'Сумма выдачи должна быть положительным целым числом' };
  }
  if (rawAmount > 1_000_000) {
    return { valid: false, nextBalance: currentBalance, error: 'Максимальная сумма одной выдачи — 1 000 000 ₽' };
  }
  return { valid: true, nextBalance: currentBalance + rawAmount };
}

/**
 * Разбирает и нормализует адрес сервера SixM (поддерживает host, host:port и sixm://connect/host:port).
 */
export function parseServerAddress(
  rawInput: string,
  defaultPort: number = DEFAULT_SIXM_PORT
): ParsedServerAddress {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      host: '',
      port: defaultPort,
      normalized: '',
      error: 'Укажите IP-адрес или домен сервера SixM',
    };
  }

  let cleaned = trimmed;
  if (cleaned.startsWith('sixm://connect/')) {
    cleaned = cleaned.slice('sixm://connect/'.length);
  } else if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
    cleaned = cleaned.replace(/^https?:\/\//, '');
  }
  cleaned = cleaned.replace(/\/+$/, '');

  // Проверка на пробелы и недопустимые символы
  if (/\s/.test(cleaned)) {
    return {
      valid: false,
      host: '',
      port: defaultPort,
      normalized: '',
      error: 'Адрес сервера не должен содержать пробелы',
    };
  }

  const colonIndex = cleaned.lastIndexOf(':');
  let host = cleaned;
  let port = defaultPort;

  if (colonIndex !== -1) {
    host = cleaned.slice(0, colonIndex);
    const portPart = cleaned.slice(colonIndex + 1);
    if (!/^\d+$/.test(portPart)) {
      return {
        valid: false,
        host: '',
        port: defaultPort,
        normalized: '',
        error: 'Порт должен быть числом от 1 до 65535',
      };
    }
    const parsedPort = Number(portPart);
    if (parsedPort < 1 || parsedPort > 65535) {
      return {
        valid: false,
        host: '',
        port: defaultPort,
        normalized: '',
        error: 'Порт должен находиться в диапазоне 1–65535',
      };
    }
    port = parsedPort;
  }

  if (!host || !/^[a-zA-Z0-9.-]+$/.test(host)) {
    return {
      valid: false,
      host: '',
      port,
      normalized: '',
      error: 'Некорректное имя хоста или IP-адрес',
    };
  }

  return {
    valid: true,
    host,
    port,
    normalized: `${host}:${port}`,
  };
}

/**
 * Суммирует общий онлайн по доступным серверам SixM.
 */
export function calculateTotalOnline(servers: SixMServer[]): number {
  return servers.reduce((total, srv) => {
    if (srv.status === 'online') {
      return total + Math.max(0, srv.players);
    }
    return total;
  }, 0);
}

/**
 * Форматирует число с разделителями разрядов в русском стандарте (например: "21 730").
 */
export function formatPlayerCount(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.max(0, Math.floor(value)));
}

/**
 * Фильтрует и сортирует список серверов для вкладки «Играть».
 */
export function filterAndSortServers(
  servers: SixMServer[],
  category: ServerCategory,
  searchQuery: string,
  favoriteIds: string[]
): SixMServer[] {
  const query = searchQuery.trim().toLowerCase();
  const favSet = new Set(favoriteIds);

  return servers
    .filter((srv) => {
      if (category === 'favorites' && !favSet.has(srv.id)) {
        return false;
      }
      if (category !== 'all' && category !== 'favorites' && srv.category !== category) {
        return false;
      }
      if (query) {
        const matchesName = srv.name.toLowerCase().includes(query);
        const matchesAddr = srv.address.toLowerCase().includes(query);
        const matchesRuntime = srv.runtime.toLowerCase().includes(query);
        return matchesName || matchesAddr || matchesRuntime;
      }
      return true;
    })
    .sort((a, b) => {
      const aFav = favSet.has(a.id) ? 1 : 0;
      const bFav = favSet.has(b.id) ? 1 : 0;
      if (aFav !== bFav) return bFav - aFav;
      if (a.status !== b.status) return a.status === 'online' ? -1 : 1;
      return b.players - a.players;
    });
}

/**
 * Определяет последний запущенный сервер по истории подключений для блока «ВЫ ЗАХОДИЛИ В ПОСЛЕДНИЙ РАЗ».
 */
export function resolveRecentServer(
  servers: SixMServer[],
  recentServerId: string | null,
  historyAddresses: string[]
): SixMServer | null {
  if (recentServerId) {
    const byId = servers.find((s) => s.id === recentServerId);
    if (byId) return byId;
  }
  for (const addr of historyAddresses) {
    const byAddr = servers.find(
      (s) => s.address.toLowerCase() === addr.toLowerCase()
    );
    if (byAddr) return byAddr;
  }
  return null;
}

/**
 * Переключает идентификатор в списке лайков/избранного без мутации исходного массива.
 */
export function toggleLikedId(likedIds: string[], targetId: string): string[] {
  return likedIds.includes(targetId)
    ? likedIds.filter((id) => id !== targetId)
    : [...likedIds, targetId];
}

/**
 * Фильтрует и сортирует новости проекта SixM.
 */
export function filterAndSortNews(
  articles: NewsArticle[],
  searchQuery: string,
  tagFilter: 'Все' | NewsArticle['tag'],
  sortOrder: NewsSortOrder
): NewsArticle[] {
  const query = searchQuery.trim().toLowerCase();
  return articles
    .filter((item) => {
      if (tagFilter !== 'Все' && item.tag !== tagFilter) return false;
      if (query) {
        return (
          item.title.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query) ||
          item.tag.toLowerCase().includes(query)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return b.sortTs - a.sortTs;
      if (sortOrder === 'oldest') return a.sortTs - b.sortTs;
      return b.likes - a.likes;
    });
}

/**
 * Фильтрует моды и ресурсы по поиску и категории.
 */
export function filterMods(
  mods: LuaResourceMod[],
  searchQuery: string,
  category: ModCategory
): LuaResourceMod[] {
  const query = searchQuery.trim().toLowerCase();
  return mods.filter((mod) => {
    const modCat = mod.category ?? 'Lua 5.4';
    if (category !== 'Все' && modCat !== category) return false;
    if (query) {
      return (
        mod.name.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.author.toLowerCase().includes(query)
      );
    }
    return true;
  });
}

export interface ManifestValidationResult {
  valid: boolean;
  lua54Enabled: boolean;
  scriptsCount: number;
  errors: string[];
}

/**
 * Проверяет базовый синтаксис манифеста ресурса SixM (manifest.lua).
 */
export function validateManifestLua(source: string): ManifestValidationResult {
  const errors: string[] = [];
  const trimmed = source.trim();
  if (!trimmed) {
    return {
      valid: false,
      lua54Enabled: false,
      scriptsCount: 0,
      errors: ['Файл manifest.lua пуст'],
    };
  }

  const hasVersion =
    /sixm_version\s+['"][^'"]+['"]/.test(trimmed) ||
    /fx_version\s+['"][^'"]+['"]/.test(trimmed);
  if (!hasVersion) {
    errors.push("Отсутствует директива sixm_version (например, sixm_version '0.4.0')");
  }

  const lua54Enabled = /lua54\s+['"]yes['"]/i.test(trimmed);
  if (!lua54Enabled) {
    errors.push("Рекомендуется явно включить lua54 'yes' для mlua 5.4");
  }

  const scriptMatches = trimmed.match(/['"][a-zA-Z0-9_./-]+\.lua['"]/g) ?? [];
  if (scriptMatches.length === 0) {
    errors.push('Не объявлен ни один .lua скрипт (client_scripts / server_scripts)');
  }

  return {
    valid: errors.length === 0,
    lua54Enabled,
    scriptsCount: scriptMatches.length,
    errors,
  };
}

export interface F8CommandContext {
  activeServerAddress: string | null;
  activeRuntime: SixMRuntime;
  defaultPort: number;
  enabledResourcesCount: number;
}

export interface F8CommandResult {
  logs: Omit<ConsoleLogEntry, 'id' | 'timestamp'>[];
  action?:
    | { type: 'connect'; address: string }
    | { type: 'disconnect' }
    | { type: 'clear' }
    | { type: 'set-runtime'; runtime: SixMRuntime };
}

/**
 * Разбирает команды встроенной консоли F8 клиента SixM.
 */
export function executeF8Command(
  rawCommand: string,
  context: F8CommandContext
): F8CommandResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { logs: [] };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ');

  switch (cmd) {
    case 'help':
      return {
        logs: [
          {
            level: 'info',
            text: 'Доступные команды SixM F8: connect <host:port>, disconnect, status, resmon, runtime <native|larp|gimzzy>, clear',
          },
        ],
      };
    case 'clear':
    case 'cls':
      return {
        logs: [],
        action: { type: 'clear' },
      };
    case 'connect': {
      const parsed = parseServerAddress(arg, context.defaultPort);
      if (!parsed.valid) {
        return {
          logs: [
            {
              level: 'error',
              text: `[sixm-client] Ошибка синтаксиса connect: ${parsed.error}. Пример: connect 127.0.0.1:30120`,
            },
          ],
        };
      }
      return {
        logs: [
          {
            level: 'net',
            text: `[sixm-client] Инициализация подключения к ${parsed.normalized} (рантайм: ${context.activeRuntime})...`,
          },
        ],
        action: { type: 'connect', address: parsed.normalized },
      };
    }
    case 'disconnect':
      return {
        logs: [
          {
            level: 'warn',
            text: context.activeServerAddress
              ? `[sixm-client] Сессия с ${context.activeServerAddress} завершена.`
              : '[sixm-client] Активное подключение отсутствует.',
          },
        ],
        action: { type: 'disconnect' },
      };
    case 'status':
      return {
        logs: [
          {
            level: 'info',
            text: `[sixm-status] Версия клиента: v0.4.0 (Rust/mlua 5.4) | Рантайм: ${context.activeRuntime} | Сервер: ${context.activeServerAddress ?? 'не подключен'}`,
          },
        ],
      };
    case 'resmon':
      return {
        logs: [
          {
            level: 'info',
            text: `[resmon] Активных Lua 5.4 ресурсов: ${context.enabledResourcesCount} | Память VM: 14.2 MB | Тик клиента: 0.31 ms`,
          },
        ],
      };
    case 'runtime': {
      const target = arg.toLowerCase();
      if (target !== 'native' && target !== 'larp' && target !== 'gimzzy') {
        return {
          logs: [
            {
              level: 'error',
              text: '[sixm-client] Неизвестный рантайм. Доступно: native, larp, gimzzy',
            },
          ],
        };
      }
      return {
        logs: [
          {
            level: 'info',
            text: `[sixm-runtime] Активный профиль совместимости переключен на ${target.toUpperCase()}`,
          },
        ],
        action: { type: 'set-runtime', runtime: target },
      };
    }
    default:
      return {
        logs: [
          {
            level: 'warn',
            text: `Неизвестная команда "${cmd}". Введите help для списка команд.`,
          },
        ],
      };
  }
}

export const DONATION_COINS_RATE = 160;
export const ADMIN_SERVER_MAX_SLOTS = 32;

/**
 * Конвертирует сумму пополнения в SixMp Coins по курсу 1:160.
 */
export function calculateDonationCoins(amountRub: number): number {
  if (!Number.isFinite(amountRub) || amountRub <= 0) return 0;
  return Math.floor(amountRub) * DONATION_COINS_RATE;
}

export interface DonationCheckoutInput {
  amountRaw: string;
  email: string;
  methodId: string | null;
  acceptedOffer: boolean;
  acceptedActivation: boolean;
}

export interface DonationCheckoutValidation {
  valid: boolean;
  amount: number;
  coins: number;
}

/**
 * Проверяет готовность формы доната к оплате.
 */
export function validateDonationCheckout(
  input: DonationCheckoutInput
): DonationCheckoutValidation {
  const numeric = Number(input.amountRaw);
  const amount = Number.isFinite(numeric) ? Math.floor(numeric) : 0;
  const trimmedEmail = input.email.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
  const valid =
    amount >= 1 &&
    amount <= 100000 &&
    validEmail &&
    Boolean(input.methodId) &&
    input.acceptedOffer &&
    input.acceptedActivation;

  return {
    valid,
    amount,
    coins: calculateDonationCoins(amount),
  };
}

/**
 * Ограничивает онлайн и слоты создаваемого/редактируемого в админ-панели сервера до 32.
 */
export function clampAdminServerCapacity(
  playersRaw: number,
  maxPlayersRaw: number
): { players: number; maxPlayers: number } {
  const maxPlayers = Math.min(
    ADMIN_SERVER_MAX_SLOTS,
    Math.max(1, Number.isFinite(maxPlayersRaw) ? Math.floor(maxPlayersRaw) : ADMIN_SERVER_MAX_SLOTS)
  );
  const players = Math.min(
    maxPlayers,
    Math.max(0, Number.isFinite(playersRaw) ? Math.floor(playersRaw) : 0)
  );
  return { players, maxPlayers };
}
