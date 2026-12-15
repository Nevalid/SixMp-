import type {
  ForumTopic,
  LuaResourceMod,
  MerchItem,
  NewsArticle,
  SixMServer,
  WikiSection,
} from '../types/sixm';
import { pickText, type AppLocale } from './translations';

interface ServerCopy {
  ruDesc: string;
  enDesc: string;
  deDesc: string;
}

const SERVER_COPY: Record<string, ServerCopy> = {
  'leonida-rp': {
    ruDesc:
      'Флагманский Roleplay-узел на базе sixm-server (Rust + Lua 5.4). Полная синхронизация инвентаря, фракций и экономики.',
    enDesc:
      'Flagship Roleplay node powered by sixm-server (Rust + Lua 5.4). Full synchronization of inventory, factions, and economy.',
    deDesc:
      'Flaggschiff-Roleplay-Node auf Basis von sixm-server (Rust + Lua 5.4). Volle Synchronisation von Inventar, Fraktionen und Wirtschaft.',
  },
  'vice-freeroam': {
    ruDesc:
      'Песочница с мгновенным спавном транспорта, телепортами по карте и тестами физики на базе протокола SixM.',
    enDesc:
      'Sandbox with instant vehicle spawning, map teleports, and physics testing built on the SixM protocol.',
    deDesc:
      'Sandbox mit sofortigem Fahrzeug-Spawn, Karten-Teleports und Physik-Tests auf Basis des SixM-Protokolls.',
  },
  'larp-dev-node': {
    ruDesc:
      'Локальный и dev-узел совместимости для отладки LARP-рантайма, /info.json и консольных скриптов Lua 5.4.',
    enDesc:
      'Local & dev compatibility node for debugging LARP runtime, /info.json, and Lua 5.4 console scripts.',
    deDesc:
      'Lokaler Dev-Kompatibilitäts-Node zum Debuggen der LARP-Runtime, /info.json und Lua 5.4 Skripte.',
  },
  'gimzzy-eu': {
    ruDesc:
      'Экспериментальная ветка сообщества на рантайме GIMZZY с поддержкой кастомных ресурсов manifest.lua.',
    enDesc:
      'Experimental community branch running GIMZZY runtime with custom manifest.lua resource support.',
    deDesc:
      'Experimenteller Community-Zweig auf der GIMZZY-Runtime mit Unterstützung für eigene manifest.lua Ressourcen.',
  },
};

export function localizeServer(server: SixMServer, locale: AppLocale): SixMServer {
  if (locale === 'ru') return server;
  const copy = SERVER_COPY[server.id];
  if (!copy || server.description !== copy.ruDesc) return server;
  return {
    ...server,
    description: pickText(locale, copy.ruDesc, copy.enDesc, copy.deDesc),
  };
}

interface NewsCopy {
  ruTitle: string;
  enTitle: string;
  deTitle: string;
  ruSummary: string;
  enSummary: string;
  deSummary: string;
  enContent: string[];
  deContent: string[];
}

const NEWS_COPY: Record<string, NewsCopy> = {
  'upd-040-lua54': {
    ruTitle: 'ОБНОВЛЕНИЕ 0.4.0: переход на изолированный Lua 5.4 (mlua) и P2P-хостинг',
    enTitle: 'UPDATE 0.4.0: Isolated Lua 5.4 (mlua) Runtime & P2P Hosting',
    deTitle: 'UPDATE 0.4.0: Isoliertes Lua 5.4 (mlua) & P2P-Hosting',
    ruSummary:
      'Полный переход sixm-server и sixm-client на изолированные песочницы mlua 5.4, локальный хост в один клик и новый парсер manifest.lua.',
    enSummary:
      'Full migration of sixm-server and sixm-client to isolated mlua 5.4 sandboxes, one-click local host lobbies, and a new manifest.lua parser.',
    deSummary:
      'Vollständiger Wechsel von sixm-server und sixm-client auf isolierte mlua 5.4 Sandboxen, Ein-Klick-Host und neuen manifest.lua Parser.',
    enContent: [
      'SixM Framework v0.4.0 is live. This release focuses on custom resource execution speed and dedicated sixm-server stability.',
      'Lua 5.4 is now powered by the mlua crate: every resource runs inside an isolated VM with strict event typing and predictable garbage collection.',
      'The new Host tab inside SixMp Launcher lets you start a co-op lobby for up to 30 players using a 6-character access code with zero manual config.',
    ],
    deContent: [
      'SixM Framework v0.4.0 ist veröffentlicht. Fokus liegt auf schneller Skriptausführung und hoher Stabilität von sixm-server.',
      'Lua 5.4 läuft über mlua: jede Ressource erhält eine isolierte VM ohne Mikroruckler.',
      'Der neue Host-Tab startet Lobbys für bis zu 30 Spieler direkt im Launcher per 6-stelligem Code.',
    ],
  },
  'upd-winter-event': {
    ruTitle: 'ЗИМНИЙ СЕЗОН 2027 в Leonida: снег, кастомные трассы и новые задания...',
    enTitle: 'WINTER SEASON 2027 in Leonida: Snow, Custom Tracks & Events...',
    deTitle: 'WINTERSAISON 2027 in Leonida: Schnee, Strecken & Events...',
    ruSummary:
      'Сезонное обновление для серверов SixM: зимний погодный цикл, дрифт-ивенты и обновленная физика сцепления на скользкой дороге.',
    enSummary:
      'Seasonal SixM server update featuring synchronized winter weather cycles, drift challenges, and slippery surface grip physics.',
    deSummary:
      'Saisonales SixM-Update mit Winterwetter-Zyklus, Drift-Events und angepasster Fahrphysik auf Schnee.',
    enContent: [
      'All official SixM nodes now feature the winter weather preset and synchronized snowfall.',
      'Local hosts and server owners can enable the snow-sync seasonal resource via manifest.lua.',
    ],
    deContent: [
      'Alle offiziellen SixM-Nodes nutzen ab sofort das Winter-Wetter-Preset.',
      'Lokale Hosts können snow-sync einfach über manifest.lua aktivieren.',
    ],
  },
  'upd-master-maintenance': {
    ruTitle: 'ОБНОВЛЕНИЕ: Оптимизация sixm-master, обвесы транспорта и /info.json...',
    enTitle: 'UPDATE: sixm-master Optimization, Vehicle Kits & /info.json...',
    deTitle: 'UPDATE: sixm-master Optimierung, Fahrzeugkits & /info.json...',
    ruSummary:
      'Обновление протокола heartbeat и HTTP-опроса /info.json и /players.json на стандартном порту 30120.',
    enSummary:
      'Heartbeat protocol upgrade and faster HTTP polling of /info.json and /players.json on default port 30120.',
    deSummary:
      'Upgrade des Heartbeat-Protokolls und schnellere HTTP-Abfragen auf Standardport 30120.',
    enContent: [
      'The SixM team migrated sixm-master to an async Rust router (axum/tokio), cutting server browser refresh latency under 150 ms.',
      'Server operators should make sure port 30120 is open over TCP/HTTP for /info.json and /players.json discovery.',
    ],
    deContent: [
      'sixm-master nutzt jetzt einen asynchronen Rust-Router (axum/tokio) mit unter 150 ms Latenz.',
      'Bitte stellen Sie sicher, dass Port 30120 für /info.json und /players.json erreichbar ist.',
    ],
  },
  'upd-larp-gimzzy': {
    ruTitle: 'Профили совместимости LARP и GIMZZY для разработчиков Lua 5.4',
    enTitle: 'LARP & GIMZZY Compatibility Profiles for Lua 5.4 Developers',
    deTitle: 'LARP & GIMZZY Kompatibilitätsprofile für Lua 5.4',
    ruSummary:
      'В разделе «Настройки → Модификации» доступно мгновенное переключение профиля между нативным sixm-client, LARP и GIMZZY.',
    enSummary:
      'Switch instantly between native sixm-client, LARP, and GIMZZY runtime profiles under Settings → Modifications.',
    deSummary:
      'Unter Einstellungen → Modifikationen können Sie sofort zwischen native, LARP und GIMZZY wechseln.',
    enContent: [
      'Resource authors often verify script behavior across experimental runtime branches like LARP and GIMZZY.',
      'SixMp now includes per-profile binary paths, CLI arguments, and F8 debug console integration.',
    ],
    deContent: [
      'Entwickler testen Skripte oft auf experimentellen Branches wie LARP und GIMZZY.',
      'SixMp bietet dafür direkte Pfad-, Parameter- und F8-Konsolen-Integration.',
    ],
  },
  'upd-discord-rpc': {
    ruTitle: 'Интеграция Discord Rich Presence (discord-ipc-0) и F8-отладки...',
    enTitle: 'Discord Rich Presence (discord-ipc-0) & F8 Console Integration...',
    deTitle: 'Discord Rich Presence (discord-ipc-0) & F8-Debugging...',
    ruSummary:
      'Лаунчер автоматически транслирует название сервера, IP:порт и время текущей игровой сессии прямо в профиль Discord.',
    enSummary:
      'The launcher automatically streams your active server name, IP:port, and session elapsed time straight to Discord.',
    deSummary:
      'Der Launcher überträgt Servername, IP:Port und Sitzungsdauer automatisch an Discord.',
    enContent: [
      'Via the local discord-ipc-0 pipe, SixMp sends SET_ACTIVITY payloads containing your connected server and active runtime.',
      'Inspect live JSON payloads and toggle broadcasting anytime in the Discord tab or Settings.',
    ],
    deContent: [
      'Über die lokale Pipe discord-ipc-0 sendet SixMp SET_ACTIVITY Pakete an Discord.',
      'JSON-Payloads lassen sich jederzeit im Discord-Bereich prüfen.',
    ],
  },
  'upd-host-p2p': {
    ruTitle: 'ЗАПУСК ЛОББИ НА ПК: встроенный хост до 30 игроков с кодом доступа...',
    enTitle: 'PC LOBBY HOSTING: Built-in 30-Player Host with Lobby Code...',
    deTitle: 'PC-LOBBY-HOSTING: Integrierter 30-Spieler-Host mit Code...',
    ruSummary:
      'Теперь для игры с друзьями достаточно включить сервер на своем ПК в лаунчере SixMp и передать 6-значный код лобби.',
    enSummary:
      'Playing with friends is now one toggle away — start the built-in server in SixMp and share your 6-character lobby code.',
    deSummary:
      'Zum Spielen mit Freunden einfach den Server im Launcher starten und den 6-stelligen Code teilen.',
    enContent: [
      'The server runs directly inside the launcher process: hosts never need to launch the full game or edit server.cfg.',
      'The first player to join automatically drives world time, weather, and traffic.',
    ],
    deContent: [
      'Der Server läuft direkt im Launcher-Prozess ohne separate Spielinstanz.',
      'Der erste Spieler übernimmt automatisch Zeit- und Wettersynchronisation.',
    ],
  },
};

export function localizeNewsArticle(article: NewsArticle, locale: AppLocale): NewsArticle {
  if (locale === 'ru') return article;
  const copy = NEWS_COPY[article.id];
  if (!copy || article.title !== copy.ruTitle) return article;
  return {
    ...article,
    title: pickText(locale, copy.ruTitle, copy.enTitle, copy.deTitle),
    summary:
      article.summary === copy.ruSummary
        ? pickText(locale, copy.ruSummary, copy.enSummary, copy.deSummary)
        : article.summary,
    content: locale === 'de' ? copy.deContent : copy.enContent,
  };
}

interface ModCopy {
  ruDesc: string;
  enDesc: string;
  deDesc: string;
  enFeatures: string[];
  deFeatures: string[];
}

const MOD_COPY: Record<string, ModCopy> = {
  'reshade-sixm': {
    ruDesc:
      'Пост-обработка картинки в реальном времени: цветокоррекция, четкость HDR и мягкое освещение для GTA VI / SixM.',
    enDesc:
      'Real-time post-processing for GTA VI / SixM: color grading, HDR clarity, and soft global lighting presets.',
    deDesc:
      'Echtzeit-Post-Processing für GTA VI / SixM: Farbkorrektur, HDR-Schärfe und sanfte Beleuchtung.',
    enFeatures: [
      'Richer, natural color grading',
      'Pro filters and lighting balance',
      'Optimized zero-stutter performance',
      'Customizable visual shader effects',
      'Per-profile preset switching',
    ],
    deFeatures: [
      'Sattere, natürliche Farben',
      'Professionelle Licht- und Farbfilter',
      'Optimierte Leistung ohne FPS-Verlust',
      'Zusätzliche Shader-Effekte',
      'Individuelle Profileinstellungen',
    ],
  },
  'sixm-core': {
    ruDesc:
      'Базовый системный ресурс: жизненный цикл игрока, события спавна и RPC-мост Rust <-> Lua 5.4.',
    enDesc:
      'Core system resource: player lifecycle, spawn events, and high-speed Rust <-> Lua 5.4 RPC bridge.',
    deDesc:
      'System-Kernressource: Spieler-Lifecycle, Spawn-Events und Rust <-> Lua 5.4 RPC-Brücke.',
    enFeatures: [
      'Leak-free isolated mlua 5.4 sandboxes',
      'High-throughput Rust <-> Lua RPC bridge',
      'Built-in VM resource monitor (resmon)',
    ],
    deFeatures: [
      'Isolierte mlua 5.4 Sandboxen',
      'Schnelle Rust <-> Lua RPC-Brücke',
      'Integrierter VM-Monitor (resmon)',
    ],
  },
  'leonida-hud': {
    ruDesc:
      'Минималистичный HUD спидометра, голосовой рации и статусов персонажа для RP-серверов.',
    enDesc:
      'Minimalist speedometer, voice radio indicator, and character status HUD built for RP servers.',
    deDesc:
      'Minimalistisches Tacho-, Funk- und Charakter-Status-HUD für RP-Server.',
    enFeatures: [
      'Smooth 120 FPS speedometer with minimal CPU overhead',
      'Voice radio and character status indicators',
      'Flexible scaling and anchor positioning',
    ],
    deFeatures: [
      'Flüssiges 120-FPS-Tacho',
      'Funk- und Statusanzeigen',
      'Flexible Skalierung und Positionierung',
    ],
  },
  'realistic-sounds': {
    ruDesc:
      'Переработанный пространственный звук выстрелов, выхлопа суперкаров и сирен спецслужб для клиента SixM.',
    enDesc:
      'Overhauled spatial gunfire, supercar exhaust notes, and emergency sirens for the SixM client.',
    deDesc:
      'Überarbeiteter 3D-Sound für Waffen, Supersportwagen und Einsatzsirenen.',
    enFeatures: [
      'Accurate 3D positional gunfire acoustics',
      'Authentic V8/V12 & turbocharger audio banks',
      'Crisp urban sirens and echo reflections',
    ],
    deFeatures: [
      'Präzise 3D-Ortung bei Schüssen',
      'Realistische V8/V12-Motorenklänge',
      'Klare Stadt- und Sirenenakustik',
    ],
  },
  'larp-bridge': {
    ruDesc:
      'Слой совместимости нативов, голосовой индикатор и аудиоспектр рации для экспериментального рантайма LARP.',
    enDesc:
      'Native compatibility layer, voice activity waveform, and radio audio visualizer for the LARP runtime.',
    deDesc:
      'Nativ-Kompatibilitätsschicht und Audio-Spektrum-Anzeige für die LARP-Runtime.',
    enFeatures: [
      'Real-time voice radio waveform visualizer',
      'Compatibility shim for LARP native calls',
      'Automatic microphone noise suppression',
    ],
    deFeatures: [
      'Echtzeit-Sprachspektrum',
      'Nativ-Kompatibilität für LARP',
      'Automatische Rauschunterdrückung',
    ],
  },
  'aurora-sky': {
    ruDesc:
      'Атмосферное ночное небо, объемный туман побережья Leonida и улучшенные отражения на мокром асфальте.',
    enDesc:
      'Atmospheric night skies, volumetric Leonida coastal fog, and enhanced wet-asphalt reflections.',
    deDesc:
      'Atmosphärischer Nachthimmel, volumetrischer Küstennebel und verbesserte Reflexionen.',
    enFeatures: [
      'Volumetric fog and dynamic starfield skies',
      'Enhanced wet road & coastal water reflections',
      'Smooth dusk-to-night lighting transitions',
    ],
    deFeatures: [
      'Volumetrischer Nebel & Sternenhimmel',
      'Verbesserte Nass-Asphalt-Reflexionen',
      'Sanfte Dämmerungsübergänge',
    ],
  },
};

export function localizeMod(mod: LuaResourceMod, locale: AppLocale): LuaResourceMod {
  if (locale === 'ru') return mod;
  const copy = MOD_COPY[mod.id];
  if (!copy || mod.description !== copy.ruDesc) return mod;
  return {
    ...mod,
    description: pickText(locale, copy.ruDesc, copy.enDesc, copy.deDesc),
    features: locale === 'de' ? copy.deFeatures : copy.enFeatures,
  };
}

const MERCH_COPY: Record<
  string,
  {
    enTitle: string;
    deTitle: string;
    enCat: string;
    deCat: string;
    enDesc: string;
    deDesc: string;
  }
> = {
  'hoodie-sixmp': {
    enTitle: 'SixMp Core Edition Hoodie',
    deTitle: 'SixMp Core Edition Hoodie',
    enCat: 'Apparel',
    deCat: 'Kleidung',
    enDesc: 'Heavyweight 460 gsm black French terry with minimal SixMp chest print and Lua 5.4 sleeve patch.',
    deDesc: 'Schwerer 460 g/m² Hoodie mit SixMp-Brustprint und Lua 5.4 Ärmelpatch.',
  },
  'tee-rust-lua': {
    enTitle: 'Rust + Lua 5.4 Tee',
    deTitle: 'Rust + Lua 5.4 T-Shirt',
    enCat: 'Apparel',
    deCat: 'Kleidung',
    enDesc: '100% cotton graphite oversized t-shirt featuring a SixM protocol schematic.',
    deDesc: 'Oversize-Shirt aus 100 % Baumwolle mit SixM-Protokollgrafik.',
  },
  'deskmat-vice': {
    enTitle: 'Leonida Grid Deskmat 900×400',
    deTitle: 'Leonida Grid Mauspad 900×400',
    enCat: 'Accessories',
    deCat: 'Zubehör',
    enDesc: 'Stitched-edge speed deskmat with an F8 console & sixm-client cheat sheet.',
    deDesc: 'Speed-Mauspad mit vernähten Rändern und F8-Befehlsübersicht.',
  },
  'cap-sixmp': {
    enTitle: 'SixMp Graphite Cap',
    deTitle: 'SixMp Graphite Cap',
    enCat: 'Accessories',
    deCat: 'Zubehör',
    enDesc: 'Matte cotton 6-panel cap with raised white SixMp embroidery.',
    deDesc: 'Matte 6-Panel-Cap mit weißer 3D-SixMp-Stickerei.',
  },
};

export function localizeMerchItem(item: MerchItem, locale: AppLocale): MerchItem {
  if (locale === 'ru') return item;
  const copy = MERCH_COPY[item.id];
  if (!copy) return item;
  return {
    ...item,
    title: locale === 'de' ? copy.deTitle : copy.enTitle,
    category: locale === 'de' ? copy.deCat : copy.enCat,
    description: locale === 'de' ? copy.deDesc : copy.enDesc,
  };
}

const WIKI_COPY: Record<
  string,
  {
    ruTitle: string;
    enTitle: string;
    deTitle: string;
    enSub: string;
    deSub: string;
    enSum: string;
    deSum: string;
    enBullets: string[];
    deBullets: string[];
  }
> = {
  manifest: {
    ruTitle: 'Структура ресурса и manifest.lua',
    enTitle: 'Resource Structure & manifest.lua',
    deTitle: 'Ressourcenstruktur & manifest.lua',
    enSub: 'Declaring client and server scripts in SixM',
    deSub: 'Deklaration von Client- und Server-Skripten',
    enSum:
      'Every SixM resource lives in resources/<name> and must include a manifest.lua file. sixm-server parses it at boot and distributes client scripts.',
    deSum:
      'Jede SixM-Ressource liegt in resources/<name> mit einer manifest.lua Datei.',
    enBullets: [
      "Always set lua54 'yes' to enable the modern Lua 5.4 (mlua) runtime.",
      'Files listed in shared_scripts load into both server and client VMs.',
      'Use the built-in validator in the Mods tab to check your manifest syntax.',
    ],
    deBullets: [
      "Immer lua54 'yes' für die Lua 5.4 (mlua) Runtime angeben.",
      'shared_scripts werden auf Server und Client geladen.',
      'Nutzen Sie den Validator im Mods-Bereich.',
    ],
  },
  'lua-api': {
    ruTitle: 'Lua 5.4 API и события сети',
    enTitle: 'Lua 5.4 API & Network Events',
    deTitle: 'Lua 5.4 API & Netzwerk-Events',
    enSub: 'Messaging between sixm-server and sixm-client',
    deSub: 'Nachrichtenaustausch zwischen sixm-server und sixm-client',
    enSum:
      'Communication between the Rust server and Lua clients uses registered network events and lightweight command handlers.',
    deSum:
      'Die Kommunikation erfolgt über registrierte Netzwerk-Events ohne Blockieren des Server-Ticks.',
    enBullets: [
      'All network packets are serialized in Rust without blocking the main server tick.',
      'Async timers are supported via SetTimeout and CreateThread.',
    ],
    deBullets: [
      'Pakete werden asynchron in Rust serialisiert.',
      'Timer via SetTimeout und CreateThread verfügbar.',
    ],
  },
  'f8-console': {
    ruTitle: 'Консоль F8 и HTTP-эндпоинты',
    enTitle: 'F8 Console & HTTP Endpoints',
    deTitle: 'F8-Konsole & HTTP-Endpunkte',
    enSub: 'Connection commands and /info.json telemetry',
    deSub: 'Verbindungsbefehle und /info.json Telemetrie',
    enSum:
      'The built-in F8 console lets you connect directly via host:port, inspect resource usage, and switch the active runtime profile.',
    deSum:
      'Die F8-Konsole ermöglicht Direktverbindungen, Ressourcen-Monitoring und Runtime-Wechsel.',
    enBullets: [
      'SixM defaults to port 30120 (HTTP endpoints for /info.json and /players.json).',
      'If no port is provided in connect, the launcher automatically uses 30120.',
    ],
    deBullets: [
      'Standardport ist 30120 für /info.json und /players.json.',
      'Ohne Portangabe wird automatisch 30120 verwendet.',
    ],
  },
  runtimes: {
    ruTitle: 'Рантаймы: Native, LARP и GIMZZY',
    enTitle: 'Runtimes: Native, LARP & GIMZZY',
    deTitle: 'Runtimes: Native, LARP & GIMZZY',
    enSub: 'Choosing the sixm-client execution environment',
    deSub: 'Auswahl der Client-Laufzeitumgebung',
    enSum:
      'Alongside the native Rust sixm-client from DerpyLeader/SixM, developers can test compatibility against experimental LARP and GIMZZY branches.',
    deSum:
      'Neben dem nativen sixm-client können Entwickler LARP und GIMZZY testen.',
    enBullets: [
      'Native sixm-client — reference Rust build for validating protocol & Lua 5.4 scripts.',
      'LARP Runtime — extended compatibility profile for experimental builds.',
      'GIMZZY Branch — testing sandbox for custom physics and UI overlays.',
    ],
    deBullets: [
      'Native sixm-client — Referenz-Build in Rust.',
      'LARP Runtime — erweitertes Kompatibilitätsprofil.',
      'GIMZZY Branch — Testumgebung für Physik und Overlays.',
    ],
  },
};

export function localizeWikiSection(sec: WikiSection, locale: AppLocale): WikiSection {
  if (locale === 'ru') return sec;
  const copy = WIKI_COPY[sec.id];
  if (!copy || sec.title !== copy.ruTitle) return sec;
  return {
    ...sec,
    title: locale === 'de' ? copy.deTitle : copy.enTitle,
    subtitle: locale === 'de' ? copy.deSub : copy.enSub,
    summary: locale === 'de' ? copy.deSum : copy.enSum,
    bullets: locale === 'de' ? copy.deBullets : copy.enBullets,
  };
}

const FORUM_COPY: Record<
  string,
  { ruTitle: string; enTitle: string; deTitle: string; enExcerpt: string; deExcerpt: string; enUpd: string; deUpd: string }
> = {
  t1: {
    ruTitle: 'Гайд: перенос ресурсов с FiveM fxmanifest.lua на SixM manifest.lua',
    enTitle: 'Guide: Migrating FiveM fxmanifest.lua resources to SixM manifest.lua',
    deTitle: 'Guide: Migration von FiveM fxmanifest.lua zu SixM manifest.lua',
    enExcerpt: 'Walkthrough of sixm_version directives, isolated mlua 5.4 VMs, and cross-resource exports.',
    deExcerpt: 'Unterschiede bei sixm_version, isoliertem mlua 5.4 und Exporten.',
    enUpd: 'Today, 14:20',
    deUpd: 'Heute, 14:20',
  },
  t2: {
    ruTitle: 'Настройка локального sixm-server и проверка /info.json на порту 30120',
    enTitle: 'Setting up local sixm-server & verifying /info.json on port 30120',
    deTitle: 'Lokalen sixm-server einrichten & /info.json auf Port 30120 testen',
    enExcerpt: 'How to spin up a test server on Windows/Linux, forward 30120, and connect via F8 console.',
    deExcerpt: 'Testserver unter Windows/Linux starten und per F8 verbinden.',
    enUpd: 'Yesterday, 21:05',
    deUpd: 'Gestern, 21:05',
  },
  t3: {
    ruTitle: 'Сравнение профилей LARP и GIMZZY для тестов клиентских скриптов',
    enTitle: 'Comparing LARP & GIMZZY profiles for client script testing',
    deTitle: 'Vergleich von LARP und GIMZZY Profilen für Client-Skripte',
    enExcerpt: 'Sharing benchmark results from headless client runs and local resource compatibility checks.',
    deExcerpt: 'Testergebnisse zu Headless-Client und Kompatibilität.',
    enUpd: '12.08.2026',
    deUpd: '12.08.2026',
  },
};

export function localizeForumTopic(topic: ForumTopic, locale: AppLocale): ForumTopic {
  if (locale === 'ru') return topic;
  const copy = FORUM_COPY[topic.id];
  if (!copy || topic.title !== copy.ruTitle) return topic;
  return {
    ...topic,
    title: locale === 'de' ? copy.deTitle : copy.enTitle,
    excerpt: locale === 'de' ? copy.deExcerpt : copy.enExcerpt,
    updatedAt: locale === 'de' ? copy.deUpd : copy.enUpd,
  };
}
