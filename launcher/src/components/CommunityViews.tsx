import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  MessageSquarePlus,
  MessagesSquare,
  Power,
  Radio,
  Users,
} from 'lucide-react';
import type { DiscordPresenceState, ForumTopic } from '../types/sixm';
import {
  buildDiscordIpcPayload,
  formatSessionElapsed,
} from '../utils/discordRpc';
import { SixMpBrandEmblem } from './ServerEmblem';
import { useI18n } from '../i18n/LanguageContext';
import { localizeForumTopic } from '../i18n/seedTranslations';
import { pickText, translateForumCategory } from '../i18n/translations';

interface ForumViewProps {
  topics: ForumTopic[];
  nickname: string;
  onAddTopic: (topic: ForumTopic) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

const FORUM_CATEGORIES = [
  'Все',
  'Разработка Lua 5.4',
  'Серверная часть',
  'Рантаймы',
  'Общение',
];

export function ForumView({
  topics,
  nickname,
  onAddTopic,
  onNotify,
}: ForumViewProps) {
  const { locale, m } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Разработка Lua 5.4');
  const [excerpt, setExcerpt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const visibleTopics = (
    selectedCategory === 'Все'
      ? topics
      : topics.filter((t) => t.category === selectedCategory)
  ).map((t) => localizeForumTopic(t, locale));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim()) {
      const msg = m.community.errEmptyTopic;
      setError(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    setError(null);
    onAddTopic({
      id: `topic-${Date.now()}`,
      title: title.trim(),
      author: nickname || 'LeonidaRunner',
      category,
      replies: 0,
      updatedAt: 'Только что',
      excerpt: excerpt.trim(),
    });
    onNotify('success', m.common.success, m.community.topicPublishedToast);
    setTitle('');
    setExcerpt('');
    setShowForm(false);
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="bg-gradient-to-r from-[#181A1F] via-[#1B181C] to-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#E81C5A]/15 border border-[#E81C5A]/30 flex items-center justify-center shrink-0">
            <MessagesSquare className="w-5 h-5 text-[#E81C5A]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {m.community.forumTitle}
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              {m.community.forumSubtitle}
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ECEEF2] hover:bg-white text-[#0E0F11] text-xs font-extrabold transition-colors whitespace-nowrap"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{showForm ? m.community.hideFormBtn : m.community.createTopicBtn}</span>
        </motion.button>
      </div>

      {/* Фильтр по разделам */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#14161A] border border-[#23262F] rounded-xl">
          {FORUM_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#252932] text-white'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {translateForumCategory(locale, cat)}
              </motion.button>
            );
          })}
        </div>

        <span className="text-xs font-mono text-[#6B7280] tabular-nums">
          {m.community.topicsCount} {visibleTopics.length}
        </span>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="forum-title" className="block text-xs text-[#9CA3AF]">
                  {m.community.topicTitleLabel}
                </label>
                <input
                  id="forum-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={m.community.topicTitlePlaceholder}
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E81C5A]/70 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="forum-category" className="block text-xs text-[#9CA3AF]">
                  {m.community.topicCategoryLabel}
                </label>
                <select
                  id="forum-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E81C5A]/70 transition-colors"
                >
                  <option value="Разработка Lua 5.4">
                    {translateForumCategory(locale, 'Разработка Lua 5.4')}
                  </option>
                  <option value="Серверная часть">
                    {translateForumCategory(locale, 'Серверная часть')}
                  </option>
                  <option value="Рантаймы">
                    {translateForumCategory(locale, 'Рантаймы')}
                  </option>
                  <option value="Общение">
                    {translateForumCategory(locale, 'Общение')}
                  </option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="forum-excerpt" className="block text-xs text-[#9CA3AF]">
                {m.community.topicBodyLabel}
              </label>
              <textarea
                id="forum-excerpt"
                rows={3}
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={m.community.topicBodyPlaceholder}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E81C5A]/70 transition-colors"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#FB7185]">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl bg-[#23262F] text-xs font-medium text-[#D1D5DB] hover:text-white transition-colors"
              >
                {m.common.cancel}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold transition-colors"
              >
                {m.community.publishTopicBtn}
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {visibleTopics.length === 0 ? (
          <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-6 text-center text-xs text-[#9CA3AF]">
            {m.community.emptyForum}
          </div>
        ) : (
          visibleTopics.map((topic, idx) => {
            const initial = (topic.author || 'S').slice(0, 1).toUpperCase();
            const displayUpdatedAt =
              topic.updatedAt === 'Только что' ? m.community.justNow : topic.updatedAt;
            return (
              <motion.article
                key={topic.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.16,
                  delay: Math.min(idx * 0.03, 0.18),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-[#181A1F] border border-[#252830] hover:border-[#343844] rounded-2xl p-4 sm:p-5 flex items-start gap-4 transition-colors"
              >
                <div
                  aria-hidden="true"
                  className="hidden sm:flex w-10 h-10 rounded-xl bg-[#121418] border border-[#282C35] items-center justify-center font-display font-bold text-sm text-white shrink-0"
                >
                  {initial}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#23262F] text-white font-medium">
                        {translateForumCategory(locale, topic.category)}
                      </span>
                      <span>
                        {m.community.authorPrefix} {topic.author}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{displayUpdatedAt}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D1D5DB] tabular-nums">
                      <MessagesSquare className="w-3.5 h-3.5 text-[#9CA3AF]" />
                      {topic.replies} {m.community.repliesSuffix}
                    </span>
                  </div>

                  <h2 className="font-display text-base font-bold text-white">
                    {topic.title}
                  </h2>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">{topic.excerpt}</p>
                </div>
              </motion.article>
            );
          })
        )}
      </div>
    </div>
  );
}

interface DiscordViewProps {
  presence: DiscordPresenceState;
  onToggleRpc: () => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function DiscordView({
  presence,
  onToggleRpc,
  onNotify,
}: DiscordViewProps) {
  const { locale, m } = useI18n();
  const [copied, setCopied] = useState(false);
  const [showIpcPayload, setShowIpcPayload] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const inviteLink = 'https://discord.gg/sixm-community';

  useEffect(() => {
    if (!presence.sessionStartedAt) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [presence.sessionStartedAt]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // Fallback без блокировки UI
    }
    setCopied(true);
    onNotify('success', m.common.success, m.community.inviteCopiedToast);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleRpcClick = () => {
    const nextState = !presence.enabled;
    onToggleRpc();
    onNotify(
      'success',
      m.common.success,
      nextState ? m.community.rpcOnToast : m.community.rpcOffToast
    );
  };

  const elapsed = formatSessionElapsed(presence.sessionStartedAt, nowMs);
  const ipcPayload = buildDiscordIpcPayload(presence, locale);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="bg-gradient-to-r from-[#181A1F] via-[#191B24] to-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#5865F2]/20 border border-[#5865F2]/40 flex items-center justify-center shrink-0">
            <Radio className="w-5 h-5 text-[#818CF8]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {m.community.discordTitle}
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              {m.community.discordSubtitle}
            </p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={handleToggleRpcClick}
          aria-pressed={presence.enabled}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap ${
            presence.enabled
              ? 'bg-[#ECEEF2] hover:bg-white text-[#0E0F11]'
              : 'bg-[#121418] border border-[#282C35] text-[#9CA3AF] hover:text-white'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{presence.enabled ? m.community.rpcEnabled : m.community.rpcDisabled}</span>
        </motion.button>
      </div>

      {/* Карточка предпросмотра Discord Rich Presence */}
      <section
        aria-label={m.community.rpcCardAria}
        className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {m.community.rpcCardTitle}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              {m.community.rpcCardDesc}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setShowIpcPayload((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121418] border border-[#262932] hover:border-[#4B5563] text-xs text-[#D1D5DB] hover:text-white transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{showIpcPayload ? m.community.hidePayload : m.community.showPayload}</span>
          </motion.button>
        </div>

        <div className="bg-[#111216] border border-[#23262F] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <SixMpBrandEmblem className="w-14 h-14" />
              <span
                aria-label={
                  presence.status === 'in-game'
                    ? m.community.statusInGame
                    : presence.status === 'disabled'
                      ? m.community.statusDisabled
                      : m.community.statusOnline
                }
                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#111216] ${
                  presence.status === 'in-game'
                    ? 'bg-emerald-500'
                    : presence.status === 'launching'
                      ? 'bg-[#E81C5A]'
                      : presence.status === 'idle'
                        ? 'bg-sky-400'
                        : 'bg-[#6B7280]'
                }`}
              />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                <span className="font-semibold text-white">{presence.nickname}</span>
                <span aria-hidden="true">·</span>
                <span>{m.community.playingLauncher}</span>
              </div>

              <div className="font-display text-sm font-bold text-white truncate">
                {presence.details}
              </div>

              <div className="text-xs font-mono text-[#D1D5DB] truncate">
                {presence.state}
              </div>

              {presence.sessionStartedAt && (
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-mono tabular-nums pt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {m.community.sessionTime} {elapsed}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-[11px] font-mono text-[#6B7280] shrink-0">
            <span>App ID: {presence.clientId}</span>
            {presence.lastSyncedAt && (
              <span>
                {m.community.syncLabel} {presence.lastSyncedAt}
              </span>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showIpcPayload && (
            <motion.pre
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="bg-[#0B0C0E] border border-[#23262F] rounded-xl p-4 text-xs font-mono text-[#D1D5DB] overflow-x-auto leading-relaxed"
            >
              <code>{JSON.stringify(ipcPayload, null, 2)}</code>
            </motion.pre>
          )}
        </AnimatePresence>
      </section>

      <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="font-display text-xl font-bold text-white">
            SixM Open Source Collective
          </div>
          <p className="text-sm text-[#9CA3AF] max-w-xl">
            {m.community.collectiveDesc}
          </p>
          <div className="flex items-center gap-4 pt-1 text-xs text-[#D1D5DB] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
              {m.community.membersCount}
            </span>
            <span aria-hidden="true">·</span>
            <span>{m.community.onlineNowCount}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <motion.a
            whileTap={{ scale: 0.96 }}
            href="https://github.com/DerpyLeader/SixM"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ECEEF2] hover:bg-white text-[#0E0F11] text-xs font-extrabold transition-colors whitespace-nowrap"
          >
            <span>{m.community.githubRepoBtn}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </motion.a>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#23262F] hover:bg-[#2C303B] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? m.community.inviteCopiedBtn : m.community.copyInviteBtn}</span>
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            channel: '#sixm-core-dev',
            desc: pickText(
              locale,
              'Обсуждение Rust-крейтов sixm-server, sixm-client и протокола master-листа.',
              'Discussion of sixm-server, sixm-client Rust crates, and the master-list protocol.',
              'Diskussion zu sixm-server, sixm-client Rust-Crates und Masterlist-Protokoll.'
            ),
          },
          {
            channel: '#lua54-scripting',
            desc: pickText(
              locale,
              'Помощь с manifest.lua, изолированной VM mlua и серверными событиями.',
              'Help with manifest.lua, isolated mlua VMs, and server network events.',
              'Hilfe zu manifest.lua, isolierten mlua VMs und Server-Events.'
            ),
          },
          {
            channel: '#runtimes-larp-gimzzy',
            desc: pickText(
              locale,
              'Тестовые сборки, диагностика /info.json и логи консоли F8.',
              'Test builds, /info.json diagnostics, and F8 console log troubleshooting.',
              'Test-Builds, /info.json Diagnose und F8-Konsolenlogs.'
            ),
          },
        ].map((item) => (
          <div
            key={item.channel}
            className="bg-[#181A1F] border border-[#252830] hover:border-[#343844] rounded-2xl p-4 space-y-1.5 transition-colors"
          >
            <div className="font-mono text-sm font-semibold text-white">
              {item.channel}
            </div>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
