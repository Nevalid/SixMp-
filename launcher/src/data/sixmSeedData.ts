import type {
  ForumTopic,
  LauncherSettings,
  LuaResourceMod,
  MerchItem,
  NewsArticle,
  SixMServer,
  TopUpTransaction,
  WikiSection,
} from '../types/sixm';

// Локально сгенерированные и встроенные изображения проекта
export const LAUNCHER_ASSETS = {
  sidebarBadge: '/src/assets/images/sixmp_sidebar_badge_1797167917499.jpg',
  guidePoster: '/src/assets/images/sixmp_guide_poster_1797167917761.jpg',
  updateLua: '/src/assets/images/sixmp_update_lua_1797167918825.jpg',
  updateInfra: '/src/assets/images/sixmp_update_infra_1797167918386.jpg',
  winterPromo: '/assets/aistudio/image_aaf52282.png',
  crimsonHero: '/assets/aistudio/image_73cd0492.png',
  splashArt: '/assets/aistudio/image_4cfc52d6.png',
};

export const INITIAL_SERVERS: SixMServer[] = [
  {
    id: 'leonida-rp',
    name: 'Leonida',
    address: 'play.sixm.win:30120',
    status: 'online',
    players: 1248,
    maxPlayers: 2048,
    pingMs: 24,
    multiplier: '1,5',
    category: 'rp',
    runtime: 'native',
    description:
      'Флагманский Roleplay-узел на базе sixm-server (Rust + Lua 5.4). Полная синхронизация инвентаря, фракций и экономики.',
    resources: ['sixm-core', 'leonida-rp', 'sixm-voice', 'vice-vehicles', 'ox-bridge'],
    version: 'sixm-server 0.4.0',
    emblemType: 'leonida',
  },
  {
    id: 'vice-freeroam',
    name: 'Vice Freeroam',
    address: 'freeroam.sixm.win:30120',
    status: 'online',
    players: 614,
    maxPlayers: 1024,
    pingMs: 31,
    multiplier: '2,0',
    category: 'freeroam',
    runtime: 'native',
    description:
      'Песочница с мгновенным спавном транспорта, телепортами по карте и тестами физики на базе протокола SixM.',
    resources: ['sixm-core', 'freeroam-menu', 'stunt-sync', 'custom-garage'],
    version: 'sixm-server 0.4.0',
    emblemType: 'vice',
  },
  {
    id: 'larp-dev-node',
    name: 'LARP Testbed',
    address: '127.0.0.1:30120',
    status: 'online',
    players: 186,
    maxPlayers: 512,
    pingMs: 12,
    multiplier: 'DEV',
    category: 'dev',
    runtime: 'larp',
    description:
      'Локальный и dev-узел совместимости для отладки LARP-рантайма, /info.json и консольных скриптов Lua 5.4.',
    resources: ['sixm-core', 'larp-bridge', 'net-inspector', 'lua-repl'],
    version: 'sixm-server 0.4.0-dev',
    emblemType: 'larp',
  },
  {
    id: 'gimzzy-eu',
    name: 'GIMZZY Sandbox',
    address: 'gimzzy.sixm.win:30122',
    status: 'online',
    players: 342,
    maxPlayers: 768,
    pingMs: 38,
    category: 'dev',
    runtime: 'gimzzy',
    description:
      'Экспериментальная ветка сообщества на рантайме GIMZZY с поддержкой кастомных ресурсов manifest.lua.',
    resources: ['sixm-core', 'gimzzy-physics', 'custom-hud'],
    version: 'sixm-server 0.4.0-rc2',
    emblemType: 'gimzzy',
  },
];

export const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'upd-040-lua54',
    tag: 'Обновления',
    date: '01.12.2026',
    sortTs: 20261201,
    version: 'v0.4.0',
    title: 'ОБНОВЛЕНИЕ 0.4.0: переход на изолированный Lua 5.4 (mlua) и P2P-хостинг',
    summary:
      'Полный переход sixm-server и sixm-client на изолированные песочницы mlua 5.4, локальный хост в один клик и новый парсер manifest.lua.',
    content: [
      'Вышел крупный релиз фреймворка SixM v0.4.0. Основной упор сделан на производительность выполнения пользовательских ресурсов и стабильность выделенного сервера sixm-server.',
      'Внедрена интеграция Lua 5.4 через крейт mlua: каждый ресурс получает изолированное состояние VM, строгую типизацию событий и предсказуемый сборщик мусора без микрофризов.',
      'Добавлена вкладка «Хост» прямо внутри лаунчера SixMp — запускайте кооперативное лобби до 30 игроков с кодом доступа без отдельной консольной настройки.',
    ],
    imageUrl: LAUNCHER_ASSETS.updateLua,
    likes: 2128,
    views: 9967,
  },
  {
    id: 'upd-winter-event',
    tag: 'Важное',
    date: '01.12.2026',
    sortTs: 20261130,
    version: 'Event',
    title: 'ЗИМНИЙ СЕЗОН 2027 в Leonida: снег, кастомные трассы и новые задания...',
    summary:
      'Сезонное обновление для серверов SixM: зимний погодный цикл, дрифт-ивенты и обновленная физика сцепления на скользкой дороге.',
    content: [
      'На всех официальных узлах SixM активирован зимний пресет погоды и синхронизированный снегопад.',
      'Владельцы локальных серверов и хостов могут активировать сезонный ресурс snow-sync через манифест manifest.lua.',
    ],
    imageUrl: LAUNCHER_ASSETS.winterPromo,
    likes: 412,
    views: 4320,
  },
  {
    id: 'upd-master-maintenance',
    tag: 'Обновления',
    date: '26.11.2026',
    sortTs: 20261126,
    version: 'sixm-master',
    title: 'ОБНОВЛЕНИЕ: Оптимизация sixm-master, обвесы транспорта и /info.json...',
    summary:
      'Обновление протокола heartbeat и HTTP-опроса /info.json и /players.json на стандартном порту 30120.',
    content: [
      'Команда SixM перевела мастер-лист sixm-master на новый асинхронный маршрутизатор на Rust (axum/tokio), что сократило задержку обновления списка серверов до 150 мс.',
      'Все владельцы серверов должны убедиться, что порт 30120 открыт по TCP/HTTP для отдачи метаданных /info.json и /players.json.',
    ],
    imageUrl: LAUNCHER_ASSETS.updateInfra,
    likes: 184,
    views: 3235,
  },
  {
    id: 'upd-larp-gimzzy',
    tag: 'SixM Core',
    date: '19.11.2026',
    sortTs: 20261119,
    version: 'Runtime',
    title: 'Профили совместимости LARP и GIMZZY для разработчиков Lua 5.4',
    summary:
      'В разделе «Настройки → Модификации» доступно мгновенное переключение профиля между нативным sixm-client, LARP и GIMZZY.',
    content: [
      'Разработчики ресурсов часто тестируют скрипты на альтернативных экспериментальных ветках рантайма вроде LARP и GIMZZY.',
      'В SixMp появилась встроенная привязка локальных путей к бинарникам, аргументов запуска и отладочной консоли F8.',
    ],
    imageUrl: LAUNCHER_ASSETS.crimsonHero,
    likes: 341,
    views: 3484,
  },
  {
    id: 'upd-discord-rpc',
    tag: 'Обновления',
    date: '03.11.2026',
    sortTs: 20261103,
    version: 'Discord IPC',
    title: 'Интеграция Discord Rich Presence (discord-ipc-0) и F8-отладки...',
    summary:
      'Лаунчер автоматически транслирует название сервера, IP:порт и время текущей игровой сессии прямо в профиль Discord.',
    content: [
      'Через локальный сокет discord-ipc-0 клиенты SixMp передают SET_ACTIVITY с информацией о текущем сервере и активном рантайме.',
      'Вы можете проверять JSON-пакеты и управлять трансляцией в разделе Discord или через настройки лаунчера.',
    ],
    imageUrl: LAUNCHER_ASSETS.splashArt,
    likes: 283,
    views: 8361,
  },
  {
    id: 'upd-host-p2p',
    tag: 'Важное',
    date: '28.10.2026',
    sortTs: 20261028,
    version: 'Host v1',
    title: 'ЗАПУСК ЛОББИ НА ПК: встроенный хост до 30 игроков с кодом доступа...',
    summary:
      'Теперь для игры с друзьями достаточно включить сервер на своем ПК в лаунчере SixMp и передать 6-значный код лобби.',
    content: [
      'Сервер работает прямо в процессе лаунчера: хосту не нужно запускать отдельный клиент игры или редактировать server.cfg вручную.',
      'Первый вошедший игрок автоматически становится ведущим мира (погода, время суток и трафик), а при его выходе роль переходит следующему участнику.',
    ],
    imageUrl: LAUNCHER_ASSETS.guidePoster,
    likes: 497,
    views: 6479,
  },
];

export const INITIAL_RESOURCES: LuaResourceMod[] = [
  {
    id: 'reshade-sixm',
    name: 'ReShade',
    version: '6.2.0',
    author: 'SixM Visual Lab',
    description:
      'Пост-обработка картинки в реальном времени: цветокоррекция, четкость HDR и мягкое освещение для GTA VI / SixM.',
    enabled: true,
    installed: true,
    isNew: false,
    category: 'Графика',
    downloads: 210155,
    likes: 814,
    sizeMb: 180,
    features: [
      'Более насыщенные и естественные цвета',
      'Профессиональные фильтры и коррекция освещения',
      'Оптимизированная производительность без потери FPS',
      'Дополнительные визуальные эффекты',
      'Настройка под разные предпочтения',
    ],
    artType: 'reshade',
    runtimeTarget: 'all',
    manifestSource: `sixm_version '0.4.0'
author 'SixM Visual Lab'
description 'ReShade Preset Loader for sixm-client'
lua54 'yes'

client_scripts {
  'client/reshade_bridge.lua'
}`,
  },
  {
    id: 'sixm-core',
    name: 'sixm-core',
    version: '0.4.0',
    author: 'DerpyLeader & SixM Contributors',
    description:
      'Базовый системный ресурс: жизненный цикл игрока, события спавна и RPC-мост Rust <-> Lua 5.4.',
    enabled: true,
    installed: true,
    isNew: false,
    category: 'Lua 5.4',
    downloads: 84210,
    likes: 942,
    sizeMb: 14,
    features: [
      'Изолированные песочницы mlua 5.4 без утечек памяти',
      'Высокопроизводительный RPC-мост Rust <-> Lua',
      'Встроенный профайлер нагрузки VM (resmon)',
    ],
    artType: 'lua',
    runtimeTarget: 'all',
    manifestSource: `sixm_version '0.4.0'
author 'SixM Core Team'
description 'Core RPC & Lifecycle Bridge'
lua54 'yes'

shared_scripts {
  'shared/config.lua'
}

client_scripts {
  'client/spawn.lua',
  'client/events.lua'
}

server_scripts {
  'server/player_manager.lua'
}`,
  },
  {
    id: 'leonida-hud',
    name: 'leonida-hud',
    version: '1.2.0',
    author: 'Leonida Dev Collective',
    description:
      'Минималистичный HUD спидометра, голосовой рации и статусов персонажа для RP-серверов.',
    enabled: true,
    installed: false,
    isNew: true,
    category: 'HUD и UI',
    downloads: 48590,
    likes: 530,
    sizeMb: 42,
    features: [
      'Адаптивный спидометр в 120 FPS без нагрузки на CPU',
      'Индикатор голосовой рации и статусов персонажа',
      'Гибкая настройка масштаба и позиционирования',
    ],
    artType: 'hud',
    runtimeTarget: 'native',
    manifestSource: `sixm_version '0.4.0'
author 'Leonida Dev Collective'
lua54 'yes'

client_scripts {
  'client/hud.lua',
  'client/minimap.lua'
}`,
  },
  {
    id: 'realistic-sounds',
    name: 'Realistic Sounds Pack',
    version: '2.1.4',
    author: 'Vice Audio Works',
    description:
      'Переработанный пространственный звук выстрелов, выхлопа суперкаров и сирен спецслужб для клиента SixM.',
    enabled: false,
    installed: false,
    isNew: true,
    category: 'Звуки',
    downloads: 63410,
    likes: 718,
    sizeMb: 245,
    features: [
      'Объёмное 3D-позиционирование выстрелов на дистанции',
      'Реалистичные банки звуков V8/V12 и турбонаддува',
      'Чистая акустика городских перестрелок и сирен',
    ],
    artType: 'sound',
    runtimeTarget: 'all',
    manifestSource: `sixm_version '0.4.0'
author 'Vice Audio Works'
lua54 'yes'

client_scripts {
  'client/audio_banks.lua'
}`,
  },
  {
    id: 'larp-bridge',
    name: 'Ambient Waveforms UI',
    version: '0.9.4',
    author: 'LARP Community',
    description:
      'Слой совместимости нативов, голосовой индикатор и аудиоспектр рации для экспериментального рантайма LARP.',
    enabled: true,
    installed: false,
    isNew: true,
    category: 'Звуки',
    downloads: 29140,
    likes: 312,
    sizeMb: 68,
    features: [
      'Визуализация звукового спектра голосовой рации',
      'Слой совместимости нативов для LARP-сборок',
      'Автоматическое шумоподавление микрофона',
    ],
    artType: 'wave',
    runtimeTarget: 'larp',
    manifestSource: `sixm_version '0.4.0'
author 'LARP Community'
lua54 'yes'

client_scripts {
  'bridge/larp_natives.lua'
}`,
  },
  {
    id: 'aurora-sky',
    name: 'Aurora Night & Weather',
    version: '1.4.0',
    author: 'GIMZZY Visuals',
    description:
      'Атмосферное ночное небо, объемный туман побережья Leonida и улучшенные отражения на мокром асфальте.',
    enabled: false,
    installed: false,
    isNew: true,
    category: 'Графика',
    downloads: 41890,
    likes: 625,
    sizeMb: 124,
    features: [
      'Объёмный туман и динамическое звёздное небо',
      'Улучшенные отражения на мокром асфальте и воде',
      'Плавная смена сумерек и ночного освещения',
    ],
    artType: 'aurora',
    runtimeTarget: 'gimzzy',
    manifestSource: `sixm_version '0.4.0'
author 'GIMZZY Visuals'
lua54 'yes'

client_scripts {
  'client/weather_cycle.lua'
}`,
  },
];

export const DEFAULT_SETTINGS: LauncherSettings = {
  nickname: 'LeonidaRunner',
  clientBinaryPath: 'C:\\SixM\\bin\\sixm-client.exe',
  serverBinaryPath: 'C:\\SixM\\server\\sixm-server.exe',
  gtaLegacyPath: 'C:\\Games\\GTA VI Legacy',
  sixmpInstallPath: 'C:\\Games\\SixMp Launcher',
  masterListUrl: 'https://master.sixm.win/api/servers',
  defaultPort: 30120,
  activeRuntime: 'native',
  launchArgs: '--lua-debug --console-f8',
  enableF8Console: true,
  autoProbeInfoJson: true,
  enableDiscordRpc: true,
  cacheSizeMb: 418,
  region: 'СНГ',
  language: 'Русский',
  uiVolume: 50,
  disableUiSounds: false,
  minimizeOnLaunch: true,
  showHiddenServers: true,
};

export const INITIAL_FORUM_TOPICS: ForumTopic[] = [
  {
    id: 't1',
    title: 'Гайд: перенос ресурсов с FiveM fxmanifest.lua на SixM manifest.lua',
    author: 'DerpyLeader',
    category: 'Разработка Lua 5.4',
    replies: 48,
    updatedAt: 'Сегодня, 14:20',
    excerpt: 'Подробный разбор отличий директив sixm_version, изолированного mlua 5.4 и экспорта функций между ресурсами.',
  },
  {
    id: 't2',
    title: 'Настройка локального sixm-server и проверка /info.json на порту 30120',
    author: 'rust_dev_ru',
    category: 'Серверная часть',
    replies: 23,
    updatedAt: 'Вчера, 21:05',
    excerpt: 'Как поднять тестовый сервер на Windows/Linux, пробросить 30120 и подключиться через консоль F8.',
  },
  {
    id: 't3',
    title: 'Сравнение профилей LARP и GIMZZY для тестов клиентских скриптов',
    author: 'vice_modder',
    category: 'Рантаймы',
    replies: 31,
    updatedAt: '12.08.2026',
    excerpt: 'Делимся результатами тестов headless-клиента и совместимости локальных ресурсов.',
  },
];

export const MERCH_CATALOG: MerchItem[] = [
  {
    id: 'hoodie-sixmp',
    title: 'Худи SixMp Core Edition',
    category: 'Одежда',
    priceRub: 4990,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Плотный черный футер 460 г/м², минималистичный принт SixMp на груди и патч Lua 5.4 на рукаве.',
  },
  {
    id: 'tee-rust-lua',
    title: 'Футболка Rust + Lua 5.4',
    category: 'Одежда',
    priceRub: 2490,
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Оверсайз-крой из 100% хлопка графитового оттенка с технической схемой протокола SixM.',
  },
  {
    id: 'deskmat-vice',
    title: 'Коврик для мыши Leonida Grid 900×400',
    category: 'Аксессуары',
    priceRub: 1990,
    sizes: ['900×400 мм'],
    description: 'Speed-покрытие с прошивкой краев и шпаргалкой горячих клавиш F8 и команд sixm-client.',
  },
  {
    id: 'cap-sixmp',
    title: 'Кепка SixMp Graphite',
    category: 'Аксессуары',
    priceRub: 1790,
    sizes: ['One Size'],
    description: 'Шестиклинка из матового хлопка с объемной белой вышивкой SixMp.',
  },
];

export const INITIAL_TRANSACTIONS: TopUpTransaction[] = [
  {
    id: 'tx-1001',
    date: '10.08.2026',
    amountRub: 3000,
    method: 'СБП (Мгновенно)',
    status: 'Выполнено',
  },
  {
    id: 'tx-1002',
    date: '02.08.2026',
    amountRub: 1500,
    method: 'Банковская карта МИР',
    status: 'Выполнено',
  },
];

export const WIKI_SECTIONS: WikiSection[] = [
  {
    id: 'manifest',
    title: 'Структура ресурса и manifest.lua',
    subtitle: 'Декларация клиентских и серверных скриптов в SixM',
    summary:
      'Каждый ресурс SixM размещается в директории resources/<name> и обязан содержать файл manifest.lua. Сервер sixm-server считывает манифест при старте и распределяет клиентские файлы.',
    codeTitle: 'resources/my-gamemode/manifest.lua',
    codeSnippet: `sixm_version '0.4.0'
author 'YourNick'
description 'Стартовый игровой режим SixM'
lua54 'yes'

shared_scripts {
  'shared/constants.lua'
}

client_scripts {
  'client/hud.lua',
  'client/main.lua'
}

server_scripts {
  'server/init.lua'
}`,
    bullets: [
      "Обязательно указывайте lua54 'yes' для включения современного рантайма Lua 5.4 (mlua).",
      'Файлы из shared_scripts загружаются одновременно в серверной и клиентской VM.',
      'Для проверки валидности манифеста используйте встроенный валидатор в разделе «Моды».',
    ],
  },
  {
    id: 'lua-api',
    title: 'Lua 5.4 API и события сети',
    subtitle: 'Обмен сообщениями между sixm-server и sixm-client',
    summary:
      'Взаимодействие между сервером на Rust и клиентом строится через регистрацию сетевых событий и обработчики команд.',
    codeTitle: 'server/init.lua',
    codeSnippet: `RegisterNetEvent('sixm:playerReady', function(playerId)
  local name = GetPlayerName(playerId)
  print(string.format('[SixM] Игрок %s (%d) подключился', name, playerId))
  TriggerClientEvent('sixm:welcome', playerId, {
    motd = 'Добро пожаловать на сервер SixM!',
    port = 30120
  })
end)`,
    bullets: [
      'Все сетевые пакеты сериализуются на стороне Rust без блокировки основного тика сервера.',
      'Поддерживается асинхронное выполнение таймеров через SetTimeout и CreateThread.',
    ],
  },
  {
    id: 'f8-console',
    title: 'Консоль F8 и HTTP-эндпоинты',
    subtitle: 'Команды подключения и телеметрия /info.json',
    summary:
      'Встроенная консоль F8 позволяет подключаться к серверам напрямую по host:port, проверять нагрузку ресурсов и переключать активный профиль рантайма.',
    codeTitle: 'Примеры команд консоли F8',
    codeSnippet: `connect 127.0.0.1:30120
status
resmon
runtime larp
disconnect`,
    bullets: [
      'По умолчанию SixM использует порт 30120 (протокол HTTP для /info.json и /players.json).',
      'Если порт не указан в команде connect, лаунчер автоматически подставляет порт 30120.',
    ],
  },
  {
    id: 'runtimes',
    title: 'Рантаймы: Native, LARP и GIMZZY',
    subtitle: 'Выбор среды исполнения клиента sixm-client',
    summary:
      'Помимо нативного headless/desktop-клиента sixm-client из репозитория DerpyLeader/SixM, разработчики могут тестировать совместимость с экспериментальными окружениями LARP и GIMZZY.',
    bullets: [
      'Native sixm-client — эталонная сборка на Rust для проверки сетевого протокола и Lua 5.4 скриптов.',
      'LARP Runtime — расширенный профиль совместимости для отладки экспериментальных сборок.',
      'GIMZZY Branch — тестовое окружение для модифицированной физики и кастомных UI-оверлеев.',
    ],
  },
];
