import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Eye,
  Filter,
  Heart,
  ListFilter,
  Newspaper,
  Search,
} from 'lucide-react';
import type { NewsArticle, NewsSortOrder } from '../types/sixm';
import { filterAndSortNews } from '../utils/sixmLogic';
import { AnimatedSelect } from './AnimatedSelect';
import { useI18n } from '../i18n/LanguageContext';
import { localizeNewsArticle } from '../i18n/seedTranslations';
import { formatNumberLocale, translateNewsTag } from '../i18n/translations';

interface NewsViewProps {
  news: NewsArticle[];
  likedArticleIds: string[];
  selectedArticleId: string | null;
  onSelectArticleId: (articleId: string | null) => void;
  onToggleLike: (articleId: string) => void;
}

export function NewsView({
  news,
  likedArticleIds,
  selectedArticleId,
  onSelectArticleId,
  onToggleLike,
}: NewsViewProps) {
  const { locale, m } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<NewsSortOrder>('newest');
  const [selectedTag, setSelectedTag] = useState<'Все' | NewsArticle['tag']>('Все');

  const sortOptions: { value: NewsSortOrder; label: string }[] = [
    { value: 'newest', label: m.news.sortNewest },
    { value: 'oldest', label: m.news.sortOldest },
    { value: 'popular', label: m.news.sortPopular },
  ];

  const tagOptions: { value: 'Все' | NewsArticle['tag']; label: string }[] = [
    { value: 'Все', label: m.news.filterAll },
    { value: 'Важное', label: translateNewsTag(locale, 'Важное') },
    { value: 'Обновления', label: translateNewsTag(locale, 'Обновления') },
    { value: 'SixM Core', label: 'SixM Core' },
  ];

  const localizedNews = news.map((a) => localizeNewsArticle(a, locale));
  const visibleNews = filterAndSortNews(localizedNews, searchQuery, selectedTag, sortOrder);
  const activeArticle = selectedArticleId
    ? localizedNews.find((a) => a.id === selectedArticleId) ?? null
    : null;

  return (
    <div className="max-w-6xl">
      <AnimatePresence mode="wait">
        {activeArticle ? (
          <motion.article
            key={`reader-${activeArticle.id}`}
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {/* Кнопка возврата как на 00:13 в референс-видео */}
            <div className="flex items-center justify-between gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onSelectArticleId(null)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#181A1F] border border-[#242730] hover:border-[#3A3F4B] text-xs sm:text-sm font-medium text-[#D1D5DB] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{m.news.backToList}</span>
              </motion.button>

              {activeArticle.version && (
                <span className="px-3 py-1 rounded-lg bg-[#181A1F] border border-[#242730] text-xs font-mono text-[#9CA3AF]">
                  {activeArticle.version}
                </span>
              )}
            </div>

            {/* Большой баннер новости */}
            <div className="relative h-[230px] sm:h-[310px] rounded-2xl overflow-hidden border border-[#252830] bg-[#14161A]">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11] via-[#0E0F11]/25 to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="inline-block px-3.5 py-1 rounded-md bg-[#E81C5A] text-white text-xs font-bold shadow">
                  {translateNewsTag(locale, activeArticle.tag)}
                </span>
              </div>
            </div>

            {/* Текст публикации и метрики */}
            <div className="bg-[#14161A] border border-[#23262F] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h1 className="font-display text-lg sm:text-2xl font-extrabold text-white uppercase tracking-tight max-w-3xl">
                  {activeArticle.title}
                </h1>
                <span className="text-xs sm:text-sm font-medium text-[#9CA3AF] tabular-nums shrink-0">
                  {activeArticle.date}
                </span>
              </div>

              <p className="text-sm text-[#D1D5DB] leading-relaxed font-medium">
                {activeArticle.summary}
              </p>

              <div className="space-y-3 text-sm text-[#9CA3AF] leading-relaxed">
                {activeArticle.content.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-[#23262F] flex items-center justify-between gap-4">
                {(() => {
                  const isLiked = likedArticleIds.includes(activeArticle.id);
                  const displayLikes = activeArticle.likes + (isLiked ? 1 : 0);
                  return (
                    <motion.button
                      whileTap={{ scale: 0.88 }}
                      type="button"
                      onClick={() => onToggleLike(activeArticle.id)}
                      aria-pressed={isLiked}
                      aria-label={m.news.likeAria}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold tabular-nums transition-colors ${
                        isLiked
                          ? 'bg-[#E81C5A]/15 border-[#E81C5A]/60 text-[#E81C5A]'
                          : 'bg-[#181A1F] border-[#262933] text-[#D1D5DB] hover:text-white hover:border-[#3A3F4B]'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill="currentColor" />
                      <span>{formatNumberLocale(locale, displayLikes)}</span>
                    </motion.button>
                  );
                })()}

                <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#9CA3AF] tabular-nums">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>{formatNumberLocale(locale, activeArticle.views)}</span>
                </div>
              </div>
            </div>
          </motion.article>
        ) : (
          <motion.div
            key="news-grid"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {/* Шапка раздела */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Newspaper className="w-5 h-5 text-[#E81C5A] shrink-0" />
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {m.news.title}
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-[#9CA3AF]">
                {m.news.subtitle}
              </p>
            </div>

            {/* Панель поиска, сортировки и фильтрации с анимированными селектами */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_210px_190px] gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={m.news.searchPlaceholder}
                  aria-label={m.news.searchAria}
                  className="w-full bg-[#181A1F] border border-[#242730] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#6B7280] transition-colors"
                />
              </div>

              <AnimatedSelect
                ariaLabel={m.news.sortAria}
                value={sortOrder}
                options={sortOptions}
                leftIcon={<ListFilter className="w-4 h-4 text-[#9CA3AF]" />}
                onChange={(value) => setSortOrder(value)}
              />

              <AnimatedSelect
                ariaLabel={m.news.filterAria}
                value={selectedTag}
                options={tagOptions}
                leftIcon={<Filter className="w-4 h-4 text-[#9CA3AF]" />}
                onChange={(value) => setSelectedTag(value)}
              />
            </div>

            {/* Сетка карточек новостей */}
            {visibleNews.length === 0 ? (
              <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-white">{m.news.emptyTitle}</p>
                <p className="text-xs text-[#9CA3AF]">
                  {m.news.emptySubtitle}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleNews.map((article, idx) => {
                  const isLiked = likedArticleIds.includes(article.id);
                  const displayLikes = article.likes + (isLiked ? 1 : 0);

                  return (
                    <motion.article
                      key={article.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.16,
                        delay: Math.min(idx * 0.04, 0.16),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -2 }}
                      className="relative h-[265px] rounded-2xl overflow-hidden border border-[#252830] hover:border-[#3D4250] bg-[#14161A] transition-colors group"
                    >
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                      />

                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0C0D10] via-[#0C0D10]/55 to-black/20"
                      />

                      <button
                        type="button"
                        onClick={() => onSelectArticleId(article.id)}
                        aria-label={`${m.news.openArticleAria}: ${article.title}`}
                        className="absolute inset-0 z-10 text-left focus:outline-none"
                      />

                      <div className="relative z-20 h-full p-4 flex flex-col justify-between pointer-events-none">
                        <div>
                          <span className="inline-block px-3 py-1 rounded-md bg-[#E81C5A] text-white text-xs font-bold shadow">
                            {translateNewsTag(locale, article.tag)}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="text-[11px] font-medium text-white/80 tabular-nums">
                            {article.date}
                          </div>
                          <h2 className="font-display text-sm font-extrabold text-white leading-snug line-clamp-2 uppercase tracking-tight">
                            {article.title}
                          </h2>

                          <div className="flex items-center justify-between pt-1 text-xs text-white/80 tabular-nums">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onToggleLike(article.id)}
                              aria-pressed={isLiked}
                              aria-label={`${m.news.likeAria}: ${article.title}`}
                              className={`pointer-events-auto inline-flex items-center gap-1.5 transition-colors ${
                                isLiked ? 'text-[#E81C5A]' : 'text-white/80 hover:text-white'
                              }`}
                            >
                              <Heart className="w-3.5 h-3.5" fill="currentColor" />
                              <span>{formatNumberLocale(locale, displayLikes)}</span>
                            </motion.button>

                            <span className="inline-flex items-center gap-1.5 text-white/80">
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{formatNumberLocale(locale, article.views)}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
