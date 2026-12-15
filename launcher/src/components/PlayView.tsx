import { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, Play, Search, Star, User, Users } from 'lucide-react';
import type { NewsArticle, ServerCategory, SixMServer } from '../types/sixm';
import {
  calculateTotalOnline,
  filterAndSortServers,
} from '../utils/sixmLogic';
import { ServerEmblem } from './ServerEmblem';
import { useI18n } from '../i18n/LanguageContext';
import { formatNumberLocale, translateNewsTag } from '../i18n/translations';
import { localizeNewsArticle } from '../i18n/seedTranslations';

interface PlayViewProps {
  servers: SixMServer[];
  news: NewsArticle[];
  favoriteIds: string[];
  recentServer: SixMServer | null;
  launchingServerId: string | null;
  onToggleFavorite: (serverId: string) => void;
  onPlayServer: (server: SixMServer) => void;
  onInspectServer: (server: SixMServer) => void;
  onOpenVideoGuide: () => void;
  onOpenArticle: (article: NewsArticle) => void;
}

export function PlayView({
  servers,
  news,
  favoriteIds,
  recentServer,
  launchingServerId,
  onToggleFavorite,
  onPlayServer,
  onInspectServer,
  onOpenVideoGuide,
  onOpenArticle,
}: PlayViewProps) {
  const { locale, m } = useI18n();
  const [category, setCategory] = useState<ServerCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filterTabs: { id: ServerCategory; label: string }[] = [
    { id: 'all', label: m.play.filterAll },
    { id: 'favorites', label: m.play.filterFavorites },
    { id: 'rp', label: m.play.filterRp },
    { id: 'dev', label: m.play.filterDev },
  ];

  const totalOnline = calculateTotalOnline(servers);
  const visibleServers = filterAndSortServers(servers, category, searchQuery, favoriteIds);
  const latestUpdates = news.slice(0, 2);

  // Рекомендуемый флагманский сервер для блока «СОВЕТУЕМ ДЛЯ НОВИЧКОВ»
  const recommendedServer =
    servers.find((s) => s.status === 'online' && s.category === 'rp') ??
    servers.find((s) => s.status === 'online') ??
    null;

  const renderServerRow = (
    server: SixMServer,
    idx: number,
    options?: { compact?: boolean; showFavoriteBtn?: boolean }
  ) => {
    const isFav = favoriteIds.includes(server.id);
    const isLaunching = launchingServerId === server.id;
    const isOnline = server.status === 'online';
    const showFav = options?.showFavoriteBtn ?? true;

    return (
      <motion.div
        key={`${options?.compact ? 'featured' : 'list'}-${server.id}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.16,
          delay: Math.min(idx * 0.025, 0.15),
          ease: [0.16, 1, 0.3, 1],
        }}
        className="bg-[#181A1F] border border-[#252830] hover:border-[#343844] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors"
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <span
            title={isOnline ? m.play.serverOnlineTitle : m.play.serverOfflineTitle}
            aria-label={isOnline ? m.play.statusOnlineAria : m.play.statusOfflineAria}
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOnline ? 'bg-[#22C55E]' : 'bg-[#6B7280]'
            }`}
          />

          <ServerEmblem type={server.emblemType} className="w-6 h-6 shrink-0" />

          <button
            type="button"
            onClick={() => onInspectServer(server)}
            className="text-left flex-1 min-w-0 group overflow-hidden"
            title={`${m.play.inspectServerTitle} (${server.name})`}
          >
            <div className="text-sm font-semibold text-white group-hover:underline truncate">
              {server.name}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF] tabular-nums truncate">
              <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {server.players}/{server.maxPlayers}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono uppercase shrink-0">{server.runtime}</span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {server.multiplier && (
            <span
              title={m.play.multiplierTitle}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#9CA3AF] tabular-nums"
            >
              <span>{server.multiplier}</span>
              <Flame className="w-3.5 h-3.5 text-[#E81C5A]" aria-hidden="true" />
            </span>
          )}

          {showFav && (
            <motion.button
              whileTap={{ scale: 0.86 }}
              type="button"
              onClick={() => onToggleFavorite(server.id)}
              aria-label={
                isFav
                  ? `${m.play.removeFavoriteAria}: ${server.name}`
                  : `${m.play.addFavoriteAria}: ${server.name}`
              }
              className={`p-1.5 rounded-md transition-colors ${
                isFav
                  ? 'text-amber-400 hover:bg-[#23262F]'
                  : 'text-[#6B7280] hover:text-white hover:bg-[#23262F]'
              }`}
            >
              <Star className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            disabled={!isOnline || isLaunching}
            onClick={() => onPlayServer(server)}
            aria-label={`${m.play.playServerAria} ${server.name}`}
            className="px-3.5 py-1.5 rounded-lg bg-[#ECEEF2] hover:bg-white disabled:opacity-50 text-[#0E0F11] text-xs font-extrabold tracking-wide transition-colors whitespace-nowrap shrink-0"
          >
            {isLaunching ? m.common.launching : m.common.play}
          </motion.button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(340px,430px)_1fr] gap-6 xl:gap-8 items-start">
      {/* Левая колонка: шапка SixMp с онлайном, советы/последний вход и список серверов */}
      <section aria-label={m.play.sectionAria} className="space-y-4">
        <div className="bg-[#181A1F] border border-[#252830] rounded-xl px-5 py-4 flex items-center justify-between gap-4">
          <div className="font-display italic font-black text-3xl sm:text-[38px] tracking-tight text-white leading-none">
            SixMp
          </div>
          <div className="text-right">
            <div className="text-xs text-[#9CA3AF]">{m.play.playingNow}</div>
            <div className="mt-0.5 flex items-center justify-end gap-1.5 text-lg font-bold text-white tabular-nums">
              <User className="w-4 h-4 text-[#D1D5DB]" aria-hidden="true" />
              <span>{formatNumberLocale(locale, totalOnline)}</span>
            </div>
          </div>
        </div>

        {/* Блок «СОВЕТУЕМ ДЛЯ НОВИЧКОВ» */}
        {recommendedServer && (
          <div className="space-y-2">
            <h2 className="font-display text-xs font-extrabold tracking-wider text-white uppercase">
              {m.play.recommendedTitle}
            </h2>
            {renderServerRow(recommendedServer, 0, { compact: true, showFavoriteBtn: false })}
          </div>
        )}

        {/* Блок «ВЫ ЗАХОДИЛИ В ПОСЛЕДНИЙ РАЗ» */}
        {recentServer && (
          <div className="space-y-2">
            <h2 className="font-display text-xs font-extrabold tracking-wider text-white uppercase">
              {m.play.recentTitle}
            </h2>
            {renderServerRow(recentServer, 1, { compact: true, showFavoriteBtn: false })}
          </div>
        )}

        {/* Блок «ВСЕ СЕРВЕРА» */}
        <div className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] text-[#9CA3AF]">{m.play.chooseServer}</p>
            <span className="text-[11px] text-[#6B7280] font-mono">{m.play.portLabel}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-sm font-extrabold tracking-wider text-white uppercase">
              {m.play.allServers}
            </h1>

            <div className="flex items-center gap-1 p-1 bg-[#14161A] border border-[#23262F] rounded-lg">
              {filterTabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    category === tab.id
                      ? 'bg-[#252932] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {tab.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={m.play.searchPlaceholder}
              aria-label={m.play.searchAria}
              className="w-full bg-[#14161A] border border-[#23262F] focus:border-[#4B5563] focus:outline-none rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder:text-[#6B7280] transition-colors"
            />
          </div>

          <div className="space-y-2" data-testid="server-list">
            {visibleServers.length === 0 ? (
              <div className="bg-[#181A1F] border border-[#252830] rounded-xl p-6 text-center space-y-2">
                <p className="text-sm font-medium text-white">{m.play.emptyTitle}</p>
                <p className="text-xs text-[#9CA3AF]">{m.play.emptySubtitle}</p>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#252932] text-white hover:bg-[#313642] transition-colors"
                >
                  {m.play.showAllServers}
                </motion.button>
              </div>
            ) : (
              visibleServers.map((server, idx) => renderServerRow(server, idx))
            )}
          </div>
        </div>
      </section>

      {/* Правая колонка: Краткий гайд по игре и Последние обновления */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase mb-3">
            {m.play.quickGuideTitle}
          </h2>

          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-xl overflow-hidden border border-[#252830] aspect-[16/9] bg-[#181A1F] group"
          >
            <img
              src="/assets/aistudio/image_aaf52282.png"
              alt={m.play.promoPosterAlt}
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={onOpenVideoGuide}
                className="flex flex-col items-center gap-2 focus:outline-none mt-4"
              >
                <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 hover:bg-white transition-colors flex items-center justify-center shadow-xl">
                  <Play
                    className="w-5 h-5 sm:w-6 sm:h-6 text-[#0E0F11] ml-0.5"
                    fill="currentColor"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white drop-shadow-md">
                  {m.play.watchVideo}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase mb-3">
            {m.play.latestUpdatesTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {latestUpdates.map((rawArticle) => {
              const article = localizeNewsArticle(rawArticle, locale);
              return (
                <motion.button
                  key={article.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  type="button"
                  onClick={() => onOpenArticle(rawArticle)}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#252830] hover:border-[#3D4350] bg-[#181A1F] text-left transition-colors group"
                >
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11]/95 via-[#0E0F11]/45 to-black/20 p-3.5 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-3 py-1 rounded-md bg-white text-[#0E0F11] text-xs font-bold shadow-sm">
                        {translateNewsTag(locale, article.tag)}
                      </span>
                    </div>

                    <div>
                      <div className="text-xs text-[#D1D5DB] tabular-nums mb-1">
                        {article.date}
                      </div>
                      <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
                        {article.title}
                      </h3>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
