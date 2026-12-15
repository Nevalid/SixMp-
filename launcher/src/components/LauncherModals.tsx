import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, Server, Terminal, Users, X } from 'lucide-react';
import type { NewsArticle, SixMPlayerEntry, SixMServer } from '../types/sixm';
import { LAUNCHER_ASSETS } from '../data/sixmSeedData';
import { useI18n } from '../i18n/LanguageContext';
import { localizeNewsArticle, localizeServer } from '../i18n/seedTranslations';
import { translateNewsTag, type AppLocale } from '../i18n/translations';

interface VideoGuideModalProps {
  open: boolean;
  onClose: () => void;
  onOpenQuickIp: () => void;
}

interface GuideChapter {
  id: string;
  title: string;
  duration: string;
  summary: string;
  steps: string[];
}

const GUIDE_CHAPTERS_BY_LOCALE: Record<AppLocale, GuideChapter[]> = {
  ru: [
    {
      id: 'setup',
      title: '01. Установка клиента и выбор рантайма',
      duration: '01:15',
      summary:
        'Укажите путь к бинарнику sixm-client в разделе «Настройки» и выберите профиль совместимости: Native Rust, LARP или GIMZZY.',
      steps: [
        'Откройте вкладку «Настройки» и проверьте путь к sixm-client.exe.',
        'В разделе «Моды» включите необходимые локальные ресурсы Lua 5.4.',
        'Сохраните конфигурацию — параметры применятся при следующем запуске.',
      ],
    },
    {
      id: 'connect',
      title: '02. Подключение к серверу и консоль F8',
      duration: '01:40',
      summary:
        'Выбирайте сервер на главном экране или подключайтесь напрямую к выделенному sixm-server по порту 30120 через F8.',
      steps: [
        'Нажмите «ИГРАТЬ» напротив нужного узла в списке «ВСЕ СЕРВЕРА».',
        'Для ручного подключения нажмите F8 и введите connect 127.0.0.1:30120.',
        'Лаунчер автоматически запросит /info.json и /players.json перед стартом.',
      ],
    },
    {
      id: 'lua',
      title: '03. Создание ресурсов на Lua 5.4',
      duration: '02:10',
      summary:
        "Размещайте скрипты в папке resources/ с файлом manifest.lua и директивой lua54 'yes'.",
      steps: [
        'Опишите client_scripts и server_scripts в manifest.lua.',
        'Проверьте синтаксис через встроенный валидатор на вкладке «Моды».',
        'Отслеживайте нагрузку VM командой resmon в консоли F8.',
      ],
    },
  ],
  en: [
    {
      id: 'setup',
      title: '01. Client Setup & Runtime Profile',
      duration: '01:15',
      summary:
        'Point SixMp to your sixm-client binary in Settings and select a compatibility profile: Native Rust, LARP, or GIMZZY.',
      steps: [
        'Open Settings and verify the path to sixm-client.exe.',
        'Enable the local Lua 5.4 resources you need inside the Mods tab.',
        'Save your configuration — options apply automatically on next launch.',
      ],
    },
    {
      id: 'connect',
      title: '02. Server Connect & F8 Console',
      duration: '01:40',
      summary:
        'Pick a server from the main browser or connect directly to a dedicated sixm-server on port 30120 via F8.',
      steps: [
        'Click PLAY next to a node in ALL SERVERS.',
        'For manual connection, press F8 and enter connect 127.0.0.1:30120.',
        'The launcher automatically queries /info.json and /players.json before launch.',
      ],
    },
    {
      id: 'lua',
      title: '03. Building Lua 5.4 Resources',
      duration: '02:10',
      summary:
        "Place scripts inside resources/ with a manifest.lua file and the lua54 'yes' directive.",
      steps: [
        'Declare client_scripts and server_scripts in manifest.lua.',
        'Validate syntax using the built-in checker inside the Mods tab.',
        'Monitor Lua VM load in real time with resmon in the F8 console.',
      ],
    },
  ],
  de: [
    {
      id: 'setup',
      title: '01. Client-Einrichtung & Runtime-Profil',
      duration: '01:15',
      summary:
        'Legen Sie in den Einstellungen den Pfad zu sixm-client fest und wählen Sie Native Rust, LARP oder GIMZZY.',
      steps: [
        'Einstellungen öffnen und Pfad zu sixm-client.exe prüfen.',
        'Unter Mods die gewünschten Lua 5.4 Ressourcen aktivieren.',
        'Konfiguration speichern — gilt beim nächsten Start.',
      ],
    },
    {
      id: 'connect',
      title: '02. Server-Verbindung & F8-Konsole',
      duration: '01:40',
      summary:
        'Wählen Sie einen Server im Hauptmenü oder verbinden Sie sich per F8 direkt über Port 30120.',
      steps: [
        'Bei einem Server in ALLE SERVER auf SPIELEN klicken.',
        'Für manuelle Verbindung F8 drücken und connect 127.0.0.1:30120 eingeben.',
        'Der Launcher prüft /info.json und /players.json automatisch vor dem Start.',
      ],
    },
    {
      id: 'lua',
      title: '03. Lua 5.4 Ressourcen erstellen',
      duration: '02:10',
      summary:
        "Skripte im Ordner resources/ mit manifest.lua und lua54 'yes' ablegen.",
      steps: [
        'client_scripts und server_scripts in manifest.lua eintragen.',
        'Syntax über den Validator im Bereich Mods prüfen.',
        'VM-Auslastung per resmon in der F8-Konsole verfolgen.',
      ],
    },
  ],
};

export function VideoGuideModal({
  open,
  onClose,
  onOpenQuickIp,
}: VideoGuideModalProps) {
  const { locale, m } = useI18n();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const chapters = GUIDE_CHAPTERS_BY_LOCALE[locale];
  const chapter = chapters[activeIdx];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={m.modals.guideAria}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#181A1F] border border-[#282C36] rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-[#242832] flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                {m.modals.guideTitle}
              </h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onClose}
                aria-label={m.modals.closeGuideAria}
                className="p-1 rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#23262F]"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="p-5 space-y-5">
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[#262932] bg-[#0E0F11]">
                <img
                  src={LAUNCHER_ASSETS.guidePoster}
                  alt={chapter.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11] via-[#0E0F11]/45 to-transparent p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-mono text-[#D1D5DB]">
                    <span>SIXMP INTRO · {chapter.duration}</span>
                    <span>
                      {isPlaying ? m.modals.playingLabel : m.modals.pausedLabel}
                    </span>
                  </div>

                  <div className="space-y-2 max-w-xl">
                    <h3 className="font-display text-xl font-bold text-white">
                      {chapter.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
                      {chapter.summary}
                    </p>
                    <ul className="space-y-1 text-xs text-[#9CA3AF] list-disc pl-4">
                      {chapter.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setIsPlaying((v) => !v)}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white text-[#0E0F11] text-xs font-bold"
                    >
                      <Play className="w-3.5 h-3.5" fill="currentColor" />
                      <span>{isPlaying ? m.modals.pauseBtn : m.modals.resumeBtn}</span>
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenQuickIp();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#23262F] hover:bg-[#2C303B] text-xs font-semibold text-white"
                    >
                      {m.modals.goToDirectIpBtn}
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {chapters.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setIsPlaying(true);
                    }}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      idx === activeIdx
                        ? 'bg-[#23262F] border-[#4B5563] text-white'
                        : 'bg-[#121418] border-[#23262F] text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-semibold">{item.title}</div>
                    <div className="mt-1 text-[11px] font-mono text-[#6B7280]">
                      {item.duration}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function UpdateDetailModal({
  article,
  onClose,
}: {
  article: NewsArticle | null;
  onClose: () => void;
}) {
  const { locale, m } = useI18n();
  const localizedArticle = article ? localizeNewsArticle(article, locale) : null;

  return (
    <AnimatePresence>
      {localizedArticle && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={localizedArticle.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#181A1F] border border-[#282C36] rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[16/8] bg-[#0E0F11]">
              <img
                src={localizedArticle.imageUrl}
                alt={localizedArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181A1F] via-black/40 to-transparent" />
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onClose}
                aria-label={m.modals.closeArticleAria}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                <span className="font-semibold text-white">
                  {translateNewsTag(locale, localizedArticle.tag)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{localizedArticle.date}</span>
                {localizedArticle.version && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{localizedArticle.version}</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-xl font-bold text-white">
                {localizedArticle.title}
              </h2>

              <div className="space-y-3 text-sm text-[#D1D5DB] leading-relaxed">
                {localizedArticle.content.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-[#E5E7EB] hover:bg-white text-[#0E0F11] text-xs font-bold"
                >
                  {m.common.close}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ServerInspectModal({
  server,
  onClose,
  onPlayServer,
}: {
  server: SixMServer | null;
  onClose: () => void;
  onPlayServer: (server: SixMServer) => void;
}) {
  const { locale, m } = useI18n();
  const [players, setPlayers] = useState<SixMPlayerEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const localizedServer = server ? localizeServer(server, locale) : null;

  useEffect(() => {
    if (!server) return;
    let active = true;
    setLoading(true);
    fetch(`/api/sixm/probe?address=${encodeURIComponent(server.address)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok && Array.isArray(data.playersList)) {
          setPlayers(data.playersList);
        } else {
          setPlayers([]);
        }
      })
      .catch(() => {
        if (active) setPlayers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [server]);

  return (
    <AnimatePresence>
      {localizedServer && server && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${m.modals.serverInfoAria} ${localizedServer.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#181A1F] border border-[#282C36] rounded-xl max-w-xl w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Server className="w-5 h-5 text-[#D1D5DB]" />
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {localizedServer.name}
                  </h2>
                  <div className="text-xs font-mono text-[#9CA3AF]">
                    {localizedServer.address} · {localizedServer.version}
                  </div>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onClose}
                aria-label={m.modals.closeServerAria}
                className="p-1 rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#23262F]"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <p className="text-xs text-[#D1D5DB] leading-relaxed">
              {localizedServer.description}
            </p>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="bg-[#121418] border border-[#23262F] rounded-lg p-2.5">
                <div className="text-[#6B7280]">{m.modals.onlineLabel}</div>
                <div className="font-mono text-white font-semibold tabular-nums">
                  {localizedServer.players} / {localizedServer.maxPlayers}
                </div>
              </div>
              <div className="bg-[#121418] border border-[#23262F] rounded-lg p-2.5">
                <div className="text-[#6B7280]">{m.modals.pingLabel}</div>
                <div className="font-mono text-white font-semibold tabular-nums">
                  {localizedServer.pingMs} ms
                </div>
              </div>
              <div className="bg-[#121418] border border-[#23262F] rounded-lg p-2.5">
                <div className="text-[#6B7280]">{m.modals.runtimeLabel}</div>
                <div className="font-mono text-white font-semibold uppercase">
                  {localizedServer.runtime}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#9CA3AF]">
                {m.modals.activeResourcesLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {localizedServer.resources.map((res) => (
                  <span
                    key={res}
                    className="px-2 py-1 rounded bg-[#121418] border border-[#23262F] font-mono text-[11px] text-[#D1D5DB]"
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9CA3AF]">
                <Users className="w-3.5 h-3.5" />
                <span>{m.modals.playersOnNodeLabel}</span>
              </div>
              {loading ? (
                <div className="text-xs text-[#6B7280]">{m.modals.probingPlayers}</div>
              ) : players.length === 0 ? (
                <div className="text-xs text-[#6B7280]">{m.modals.playersHidden}</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {players.map((p) => (
                    <span
                      key={p.id}
                      className="px-2 py-1 rounded bg-[#121418] border border-[#23262F] font-mono text-[11px] text-[#D1D5DB] tabular-nums"
                    >
                      {p.name} ({p.ping}ms)
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#23262F] flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#6B7280]">
                <Terminal className="w-3.5 h-3.5" />
                <span>connect {localizedServer.address}</span>
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  onClose();
                  onPlayServer(server);
                }}
                className="px-4 py-2 rounded-lg bg-[#E5E7EB] hover:bg-white text-[#0E0F11] text-xs font-extrabold"
              >
                {m.common.play}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
