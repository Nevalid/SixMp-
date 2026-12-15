import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Bell,
  BookOpen,
  Boxes,
  CheckCircle2,
  Coins,
  Edit3,
  ExternalLink,
  Link2,
  Megaphone,
  Newspaper,
  RotateCcw,
  Server,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AdminAuditEntry,
  AdminLauncherBanner,
  ExternalLinksConfig,
  LuaResourceMod,
  NewsArticle,
  SixMRuntime,
  SixMServer,
  TopUpTransaction,
  WikiSection,
} from '../types/sixm';
import { LAUNCHER_ASSETS } from '../data/sixmSeedData';
import {
  ADMIN_SERVER_MAX_SLOTS,
  applyAdminBalanceGrant,
  clampAdminServerCapacity,
  parseServerAddress,
} from '../utils/sixmLogic';
import { EditLinkModal } from './LinkModals';
import { useI18n } from '../i18n/LanguageContext';
import {
  localizeMod,
  localizeNewsArticle,
  localizeServer,
  localizeWikiSection,
} from '../i18n/seedTranslations';
import {
  formatNumberLocale,
  pickText,
  translateModCategory,
  translateNewsTag,
  translatePaymentMethod,
  translateTxStatus,
} from '../i18n/translations';

type AdminTabId = 'servers' | 'mods' | 'news' | 'wiki' | 'balance' | 'links';

interface AdminPanelViewProps {
  servers: SixMServer[];
  resources: LuaResourceMod[];
  news: NewsArticle[];
  wikiSections: WikiSection[];
  balanceRub: number;
  transactions: TopUpTransaction[];
  currentNickname: string;
  externalLinks: ExternalLinksConfig;
  adminBanner: AdminLauncherBanner;
  auditLog: AdminAuditEntry[];
  onSaveServer: (server: SixMServer) => void;
  onDeleteServer: (id: string) => void;
  onSaveMod: (mod: LuaResourceMod) => void;
  onDeleteMod: (id: string) => void;
  onSaveNews: (article: NewsArticle) => void;
  onDeleteNews: (id: string) => void;
  onSaveWiki: (section: WikiSection) => void;
  onDeleteWiki: (id: string) => void;
  onGrantBalance: (targetNick: string, amountRub: number, reason: string) => void;
  onSetExactBalance: (nextBalance: number, reason: string) => void;
  onUpdateExternalLink: (target: 'forum' | 'discord', nextUrl: string) => void;
  onUpdateAdminBanner: (banner: AdminLauncherBanner) => void;
  onBroadcastToast: (type: 'success' | 'error', title: string, subtitle?: string) => void;
  onResetAllData: () => void;
  onRecordAudit: (action: string, target: string) => void;
  onJoinServer?: (server: SixMServer) => void;
}

export function AdminPanelView({
  servers,
  resources,
  news,
  wikiSections,
  balanceRub,
  transactions,
  currentNickname,
  externalLinks,
  adminBanner,
  auditLog,
  onSaveServer,
  onDeleteServer,
  onSaveMod,
  onDeleteMod,
  onSaveNews,
  onDeleteNews,
  onSaveWiki,
  onDeleteWiki,
  onGrantBalance,
  onSetExactBalance,
  onUpdateExternalLink,
  onUpdateAdminBanner,
  onBroadcastToast,
  onResetAllData,
  onRecordAudit,
  onJoinServer,
}: AdminPanelViewProps) {
  const { locale, m } = useI18n();
  const [activeTab, setActiveTab] = useState<AdminTabId>('servers');

  // --- Состояние редактора ссылки (скриншоты 4-6) ---
  const [editLinkTarget, setEditLinkTarget] = useState<'forum' | 'discord' | null>(null);

  // --- Состояние формы создания Сервера ---
  const [srvName, setSrvName] = useState('');
  const [srvAddress, setSrvAddress] = useState('');
  const [srvRuntime, setSrvRuntime] = useState<SixMRuntime>('native');
  const [srvCategory, setSrvCategory] = useState<SixMServer['category']>('rp');
  const [srvPlayers, setSrvPlayers] = useState('0');
  const [srvMaxPlayers, setSrvMaxPlayers] = useState('32');
  const [srvStatus, setSrvStatus] = useState<'online' | 'offline'>('online');
  const [srvDesc, setSrvDesc] = useState('');

  // --- Состояние модала изменения данных Сервера ---
  const [editServerModalId, setEditServerModalId] = useState<string | null>(null);
  const [editSrvName, setEditSrvName] = useState('');
  const [editSrvAddress, setEditSrvAddress] = useState('');
  const [editSrvRuntime, setEditSrvRuntime] = useState<SixMRuntime>('native');
  const [editSrvCategory, setEditSrvCategory] = useState<SixMServer['category']>('rp');
  const [editSrvPlayers, setEditSrvPlayers] = useState('0');
  const [editSrvMaxPlayers, setEditSrvMaxPlayers] = useState('32');
  const [editSrvStatus, setEditSrvStatus] = useState<'online' | 'offline'>('online');
  const [editSrvDesc, setEditSrvDesc] = useState('');

  // --- Предупреждение при удалении и плашка запуска нового сервера ---
  const [deleteConfirmServer, setDeleteConfirmServer] = useState<SixMServer | null>(null);
  const [bootingServer, setBootingServer] = useState<SixMServer | null>(null);
  const [bootingReady, setBootingReady] = useState(false);

  useEffect(() => {
    if (!bootingServer) {
      setBootingReady(false);
      return;
    }
    setBootingReady(false);
    const timer = setTimeout(() => {
      setBootingReady(true);
    }, 2600);
    return () => clearTimeout(timer);
  }, [bootingServer]);

  useEffect(() => {
    if (!editServerModalId && !deleteConfirmServer && !bootingServer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteConfirmServer) {
          setDeleteConfirmServer(null);
        } else if (editServerModalId) {
          setEditServerModalId(null);
        } else if (bootingServer) {
          setBootingServer(null);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [bootingServer, deleteConfirmServer, editServerModalId]);

  // --- Состояние формы Модов ---
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [modName, setModName] = useState('');
  const [modVersion, setModVersion] = useState('1.0.0');
  const [modAuthor, setModAuthor] = useState('SixM Admin');
  const [modCategory, setModCategory] =
    useState<NonNullable<LuaResourceMod['category']>>('Lua 5.4');
  const [modArtType, setModArtType] =
    useState<NonNullable<LuaResourceMod['artType']>>('lua');
  const [modDesc, setModDesc] = useState('');
  const [modInstalled, setModInstalled] = useState(true);
  const [modIsNew, setModIsNew] = useState(true);
  const [modManifest, setModManifest] = useState(
    `sixm_version '0.4.0'\nlua54 'yes'\n\nclient_scripts {\n  'client/main.lua'\n}`
  );

  // --- Состояние формы Новостей ---
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsTag, setNewsTag] = useState<NewsArticle['tag']>('Обновления');
  const [newsDate, setNewsDate] = useState('13.12.2026');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState(LAUNCHER_ASSETS.updateLua);

  // --- Состояние формы Вики ---
  const [editingWikiId, setEditingWikiId] = useState<string | null>(null);
  const [wikiTitle, setWikiTitle] = useState('');
  const [wikiSubtitle, setWikiSubtitle] = useState('');
  const [wikiSummary, setWikiSummary] = useState('');
  const [wikiCodeTitle, setWikiCodeTitle] = useState('resources/example/manifest.lua');
  const [wikiCodeSnippet, setWikiCodeSnippet] = useState('');
  const [wikiBullets, setWikiBullets] = useState('');

  // --- Состояние выдачи счёта ---
  const [grantNick, setGrantNick] = useState(currentNickname || 'LeonidaRunner');
  const [grantAmount, setGrantAmount] = useState('1000');
  const [grantReason, setGrantReason] = useState('Выдача администрацией SixMp');
  const [exactBalanceInput, setExactBalanceInput] = useState(String(balanceRub));

  // --- Состояние баннера и объявлений ---
  const [bannerDraft, setBannerDraft] = useState<AdminLauncherBanner>(adminBanner);
  const [customToastText, setCustomToastText] = useState(
    'Техническое уведомление от команды SixMp'
  );

  const resetServerForm = () => {
    setSrvName('');
    setSrvAddress('');
    setSrvRuntime('native');
    setSrvCategory('rp');
    setSrvPlayers('0');
    setSrvMaxPlayers('32');
    setSrvStatus('online');
    setSrvDesc('');
  };

  const handleOpenEditServer = (srv: SixMServer) => {
    const cap = clampAdminServerCapacity(srv.players, srv.maxPlayers);
    setEditServerModalId(srv.id);
    setEditSrvName(srv.name);
    setEditSrvAddress(srv.address);
    setEditSrvRuntime(srv.runtime);
    setEditSrvCategory(srv.category);
    setEditSrvPlayers(String(cap.players));
    setEditSrvMaxPlayers(String(cap.maxPlayers));
    setEditSrvStatus(srv.status);
    setEditSrvDesc(srv.description);
  };

  const handleCreateServerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!srvName.trim()) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(locale, 'Укажите название сервера', 'Enter a server name', 'Servernamen angeben')
      );
      return;
    }
    const parsedAddr = parseServerAddress(srvAddress, 30120);
    if (!parsedAddr.valid) {
      onBroadcastToast(
        'error',
        m.common.error,
        parsedAddr.error ??
          pickText(locale, 'Некорректный адрес сервера', 'Invalid server address', 'Ungültige Serveradresse')
      );
      return;
    }

    const cap = clampAdminServerCapacity(Number(srvPlayers), Number(srvMaxPlayers));
    const payload: SixMServer = {
      id: `srv-${Date.now()}`,
      name: srvName.trim(),
      address: parsedAddr.normalized,
      status: srvStatus,
      players: cap.players,
      maxPlayers: cap.maxPlayers,
      pingMs: 24,
      category: srvCategory,
      runtime: srvRuntime,
      description:
        srvDesc.trim() ||
        pickText(
          locale,
          'Сервер сообщества на базе sixm-server (Rust + Lua 5.4).',
          'Community server powered by sixm-server (Rust + Lua 5.4).',
          'Community-Server auf Basis von sixm-server (Rust + Lua 5.4).'
        ),
      resources: ['sixm-core', 'lua54-runtime'],
      version: 'sixm-server 0.4.0',
      emblemType:
        srvRuntime === 'larp'
          ? 'larp'
          : srvRuntime === 'gimzzy'
            ? 'gimzzy'
            : srvCategory === 'freeroam'
              ? 'vice'
              : 'leonida',
    };

    onSaveServer(payload);
    resetServerForm();
    setBootingServer(payload);
  };

  const handleEditServerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editServerModalId) return;
    if (!editSrvName.trim()) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(locale, 'Укажите название сервера', 'Enter a server name', 'Servernamen angeben')
      );
      return;
    }
    const parsedAddr = parseServerAddress(editSrvAddress, 30120);
    if (!parsedAddr.valid) {
      onBroadcastToast(
        'error',
        m.common.error,
        parsedAddr.error ??
          pickText(locale, 'Некорректный адрес сервера', 'Invalid server address', 'Ungültige Serveradresse')
      );
      return;
    }
    const existing = servers.find((s) => s.id === editServerModalId);
    const cap = clampAdminServerCapacity(Number(editSrvPlayers), Number(editSrvMaxPlayers));

    const payload: SixMServer = {
      id: editServerModalId,
      name: editSrvName.trim(),
      address: parsedAddr.normalized,
      status: editSrvStatus,
      players: cap.players,
      maxPlayers: cap.maxPlayers,
      pingMs: existing?.pingMs ?? 24,
      multiplier: existing?.multiplier,
      category: editSrvCategory,
      runtime: editSrvRuntime,
      description: editSrvDesc.trim() || existing?.description || 'SixM Server.',
      resources: existing?.resources ?? ['sixm-core', 'lua54-runtime'],
      version: existing?.version ?? 'sixm-server 0.4.0',
      emblemType:
        editSrvRuntime === 'larp'
          ? 'larp'
          : editSrvRuntime === 'gimzzy'
            ? 'gimzzy'
            : editSrvCategory === 'freeroam'
              ? 'vice'
              : 'leonida',
    };

    onSaveServer(payload);
    onBroadcastToast(
      'success',
      m.common.success,
      pickText(
        locale,
        `Сервер «${payload.name}» обновлён`,
        `Server "${payload.name}" updated`,
        `Server "${payload.name}" aktualisiert`
      )
    );
    setEditServerModalId(null);
  };

  const resetModForm = () => {
    setEditingModId(null);
    setModName('');
    setModVersion('1.0.0');
    setModAuthor('SixM Admin');
    setModCategory('Lua 5.4');
    setModArtType('lua');
    setModDesc('');
    setModInstalled(true);
    setModIsNew(true);
    setModManifest(
      `sixm_version '0.4.0'\nlua54 'yes'\n\nclient_scripts {\n  'client/main.lua'\n}`
    );
  };

  const handleLoadMod = (mod: LuaResourceMod) => {
    setEditingModId(mod.id);
    setModName(mod.name);
    setModVersion(mod.version);
    setModAuthor(mod.author);
    setModCategory(mod.category ?? 'Lua 5.4');
    setModArtType(mod.artType ?? 'lua');
    setModDesc(mod.description);
    setModInstalled(mod.installed !== false);
    setModIsNew(Boolean(mod.isNew));
    setModManifest(mod.manifestSource);
  };

  const handleModSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!modName.trim()) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(locale, 'Укажите название мода', 'Enter a mod name', 'Mod-Namen angeben')
      );
      return;
    }
    const existing = editingModId
      ? resources.find((mItem) => mItem.id === editingModId)
      : undefined;
    const payload: LuaResourceMod = {
      id: editingModId ?? `mod-${Date.now()}`,
      name: modName.trim(),
      version: modVersion.trim() || '1.0.0',
      author: modAuthor.trim() || 'SixM Admin',
      description:
        modDesc.trim() ||
        pickText(
          locale,
          'Пользовательская модификация SixMp.',
          'Custom SixMp modification.',
          'Benutzerdefinierte SixMp-Modifikation.'
        ),
      enabled: existing?.enabled ?? true,
      installed: modInstalled,
      isNew: modIsNew,
      category: modCategory,
      downloads: existing?.downloads ?? 1250,
      likes: existing?.likes ?? 84,
      artType: modArtType,
      runtimeTarget: existing?.runtimeTarget ?? 'all',
      manifestSource: modManifest,
    };
    onSaveMod(payload);
    onBroadcastToast(
      'success',
      m.common.success,
      editingModId
        ? pickText(
            locale,
            `Мод «${payload.name}» обновлён`,
            `Mod "${payload.name}" updated`,
            `Mod "${payload.name}" aktualisiert`
          )
        : pickText(
            locale,
            `Мод «${payload.name}» добавлен`,
            `Mod "${payload.name}" added`,
            `Mod "${payload.name}" hinzugefügt`
          )
    );
    resetModForm();
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsTitle('');
    setNewsTag('Обновления');
    setNewsDate('13.12.2026');
    setNewsSummary('');
    setNewsContent('');
    setNewsImageUrl(LAUNCHER_ASSETS.updateLua);
  };

  const handleLoadNews = (article: NewsArticle) => {
    setEditingNewsId(article.id);
    setNewsTitle(article.title);
    setNewsTag(article.tag);
    setNewsDate(article.date);
    setNewsSummary(article.summary);
    setNewsContent(article.content.join('\n\n'));
    setNewsImageUrl(article.imageUrl);
  };

  const handleNewsSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim()) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(locale, 'Введите заголовок новости', 'Enter an article title', 'Titel eingeben')
      );
      return;
    }
    const existing = editingNewsId
      ? news.find((n) => n.id === editingNewsId)
      : undefined;
    const paragraphs = newsContent
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: NewsArticle = {
      id: editingNewsId ?? `news-${Date.now()}`,
      tag: newsTag,
      date: newsDate.trim() || new Date().toLocaleDateString('ru-RU'),
      sortTs: existing?.sortTs ?? Number(Date.now().toString().slice(0, 8)),
      title: newsTitle.trim(),
      summary: newsSummary.trim() || newsTitle.trim(),
      content: paragraphs.length > 0 ? paragraphs : [newsSummary.trim() || newsTitle.trim()],
      imageUrl: newsImageUrl.trim() || LAUNCHER_ASSETS.updateLua,
      version: existing?.version ?? 'Admin',
      likes: existing?.likes ?? 120,
      views: existing?.views ?? 1450,
    };
    onSaveNews(payload);
    onBroadcastToast(
      'success',
      m.common.success,
      editingNewsId
        ? pickText(locale, 'Новость обновлена', 'Article updated', 'Beitrag aktualisiert')
        : pickText(locale, 'Новость опубликована', 'Article published', 'Beitrag veröffentlicht')
    );
    resetNewsForm();
  };

  const resetWikiForm = () => {
    setEditingWikiId(null);
    setWikiTitle('');
    setWikiSubtitle('');
    setWikiSummary('');
    setWikiCodeTitle('resources/example/manifest.lua');
    setWikiCodeSnippet('');
    setWikiBullets('');
  };

  const handleLoadWiki = (sec: WikiSection) => {
    setEditingWikiId(sec.id);
    setWikiTitle(sec.title);
    setWikiSubtitle(sec.subtitle);
    setWikiSummary(sec.summary);
    setWikiCodeTitle(sec.codeTitle ?? '');
    setWikiCodeSnippet(sec.codeSnippet ?? '');
    setWikiBullets(sec.bullets.join('\n'));
  };

  const handleWikiSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!wikiTitle.trim() || !wikiSummary.trim()) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(
          locale,
          'Заполните заголовок и описание раздела Вики',
          'Fill in both title and body for the Wiki section',
          'Titel und Text für den Wiki-Eintrag ausfüllen'
        )
      );
      return;
    }
    const bullets = wikiBullets
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: WikiSection = {
      id: editingWikiId ?? `wiki-${Date.now()}`,
      title: wikiTitle.trim(),
      subtitle: wikiSubtitle.trim() || 'SixM Docs',
      summary: wikiSummary.trim(),
      codeTitle: wikiCodeTitle.trim() || undefined,
      codeSnippet: wikiCodeSnippet.trim() || undefined,
      bullets:
        bullets.length > 0
          ? bullets
          : [
              pickText(
                locale,
                'Документация добавлена администратором SixMp.',
                'Documentation added by SixMp administrator.',
                'Dokumentation vom SixMp-Admin hinzugefügt.'
              ),
            ],
    };
    onSaveWiki(payload);
    onBroadcastToast(
      'success',
      m.common.success,
      editingWikiId
        ? pickText(locale, 'Раздел Вики обновлён', 'Wiki section updated', 'Wiki-Eintrag aktualisiert')
        : pickText(locale, 'Раздел Вики добавлен', 'Wiki section added', 'Wiki-Eintrag hinzugefügt')
    );
    resetWikiForm();
  };

  const handleGrantSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(grantAmount);
    const check = applyAdminBalanceGrant(balanceRub, numeric);
    if (!check.valid) {
      onBroadcastToast(
        'error',
        m.common.error,
        pickText(locale, 'Укажите сумму больше 0 ₽', 'Specify an amount greater than 0 ₽', 'Betrag über 0 ₽ angeben')
      );
      return;
    }
    onGrantBalance(
      grantNick.trim() || currentNickname || 'LeonidaRunner',
      numeric,
      grantReason.trim() ||
        pickText(locale, 'Выдача администрацией SixMp', 'SixMp admin grant', 'SixMp Admin-Gutschrift')
    );
    setExactBalanceInput(String(check.nextBalance));
  };

  const TABS: { id: AdminTabId; label: string; icon: typeof Server; count?: number }[] = [
    { id: 'servers', label: m.admin.tabServers, icon: Server, count: servers.length },
    { id: 'mods', label: m.admin.tabMods, icon: Boxes, count: resources.length },
    { id: 'news', label: m.admin.tabNews, icon: Newspaper, count: news.length },
    { id: 'wiki', label: m.admin.tabWiki, icon: BookOpen, count: wikiSections.length },
    { id: 'balance', label: m.admin.tabBalance, icon: Coins },
    { id: 'links', label: m.admin.tabLinks, icon: Link2 },
  ];

  return (
    <div className="max-w-6xl space-y-5">
      {/* Шапка админ-панели */}
      <div className="bg-gradient-to-r from-[#181A1F] via-[#1D151B] to-[#181A1F] border border-[#252830] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#E81C5A]/15 border border-[#E81C5A]/35 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#E81C5A]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                {m.admin.title}
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-400">
                {m.admin.rootBadge}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#9CA3AF]">
              {m.admin.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="bg-[#121418] border border-[#242730] rounded-xl px-3.5 py-2 tabular-nums">
            <span className="text-[#9CA3AF]">{m.admin.accountBalance} </span>
            <span className="font-bold text-white">{formatNumberLocale(locale, balanceRub)} ₽</span>
          </div>
        </div>
      </div>

      {/* Навигация по вкладкам админки */}
      <div
        role="tablist"
        aria-label={m.admin.tabsAria}
        className="flex flex-wrap gap-2 bg-[#14161A] border border-[#23262F] rounded-2xl p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.97 }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap border ${
                active
                  ? 'bg-[#1D161A] border-[#E81C5A]/75 text-white'
                  : 'bg-transparent border-transparent text-[#9CA3AF] hover:text-white hover:bg-[#1B1D24]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#E81C5A]' : 'text-[#7A808D]'}`} />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="px-1.5 py-0.5 rounded bg-[#23262F] text-[10px] font-mono text-[#D1D5DB] tabular-nums">
                  {tab.count}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* 1. СЕРВЕРА */}
      {activeTab === 'servers' && (
        <div className="grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-5 items-start">
          <form
            onSubmit={handleCreateServerSubmit}
            className="bg-[#101114] border border-[#23252C] rounded-2xl p-4 sm:p-5 space-y-2.5"
          >
            <div className="bg-[#1B1D21] rounded-xl py-2 px-4 text-center">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {m.admin.createServerHeader}
              </h2>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="adm-srv-name"
                className="block text-center text-xs font-bold text-white"
              >
                {m.admin.serverNameLabel}
              </label>
              <input
                id="adm-srv-name"
                type="text"
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                placeholder={m.admin.serverNamePlaceholder}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-4 py-2 text-sm text-center text-white placeholder-[#6B7280] transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="adm-srv-addr"
                className="block text-center text-xs font-bold text-white"
              >
                {m.admin.serverAddrLabel}
              </label>
              <input
                id="adm-srv-addr"
                type="text"
                value={srvAddress}
                onChange={(e) => setSrvAddress(e.target.value)}
                placeholder={m.admin.serverAddrPlaceholder}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-4 py-2 text-sm text-center font-mono text-white placeholder-[#6B7280] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="adm-srv-cat"
                  className="block text-center text-xs font-bold text-white"
                >
                  {m.admin.categoryLabel}
                </label>
                <select
                  id="adm-srv-cat"
                  value={srvCategory}
                  onChange={(e) => setSrvCategory(e.target.value as SixMServer['category'])}
                  className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2 text-xs text-center text-white focus:outline-none"
                >
                  <option value="rp">RP</option>
                  <option value="freeroam">Freeroam</option>
                  <option value="dev">Dev / LARP</option>
                </select>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="adm-srv-rt"
                  className="block text-center text-xs font-bold text-white"
                >
                  Runtime
                </label>
                <select
                  id="adm-srv-rt"
                  value={srvRuntime}
                  onChange={(e) => setSrvRuntime(e.target.value as SixMRuntime)}
                  className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2 text-xs text-center text-white focus:outline-none"
                >
                  <option value="native">Native</option>
                  <option value="larp">LARP</option>
                  <option value="gimzzy">GIMZZY</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="adm-srv-pl"
                    className="block text-center text-xs font-bold text-white"
                  >
                    {m.admin.onlineLabel}
                  </label>
                  <input
                    id="adm-srv-pl"
                    type="number"
                    min={0}
                    max={ADMIN_SERVER_MAX_SLOTS}
                    value={srvPlayers}
                    onChange={(e) => setSrvPlayers(e.target.value)}
                    className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2 text-xs text-center font-mono text-white focus:outline-none tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="adm-srv-max"
                    className="block text-center text-xs font-bold text-white"
                  >
                    {m.admin.slotsLabel}
                  </label>
                  <input
                    id="adm-srv-max"
                    type="number"
                    min={1}
                    max={ADMIN_SERVER_MAX_SLOTS}
                    value={srvMaxPlayers}
                    onChange={(e) => setSrvMaxPlayers(e.target.value)}
                    className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2 text-xs text-center font-mono text-white focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              <p className="text-[10px] leading-snug text-center text-[#6B7280] pt-0.5">
                {m.admin.slotsLimitNote}
              </p>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="adm-srv-status"
                className="block text-center text-xs font-bold text-white"
              >
                {m.admin.statusLabel}
              </label>
              <select
                id="adm-srv-status"
                value={srvStatus}
                onChange={(e) => setSrvStatus(e.target.value as 'online' | 'offline')}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2 text-xs text-center text-white focus:outline-none"
              >
                <option value="online">{m.common.online}</option>
                <option value="offline">{m.common.offline}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="adm-srv-desc"
                className="block text-center text-xs font-bold text-white"
              >
                {m.admin.descLabel}
              </label>
              <textarea
                id="adm-srv-desc"
                rows={2}
                value={srvDesc}
                onChange={(e) => setSrvDesc(e.target.value)}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none resize-none"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#E81C5A] hover:bg-[#F32A67] text-white text-sm font-extrabold transition-colors shadow-lg shadow-[#E81C5A]/20"
            >
              {m.admin.createServerBtn}
            </motion.button>
          </form>

          <div className="space-y-3">
            {servers.map((srv) => {
              const displaySrv = localizeServer(srv, locale);
              return (
                <div
                  key={srv.id}
                  className="bg-[#181A1F] border border-[#252830] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          srv.status === 'online' ? 'bg-emerald-400' : 'bg-[#6B7280]'
                        }`}
                      />
                      <span className="font-display text-sm font-bold text-white truncate">
                        {displaySrv.name}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#23262F] text-[10px] font-mono uppercase text-[#D1D5DB]">
                        {displaySrv.runtime}
                      </span>
                      {displaySrv.multiplier && (
                        <span className="px-2 py-0.5 rounded bg-[#E81C5A]/15 text-[10px] font-semibold text-[#F472B6]">
                          {displaySrv.multiplier}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-[#9CA3AF]">
                      {displaySrv.address} · {displaySrv.players}/{displaySrv.maxPlayers}{' '}
                      {m.admin.playersShort}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditServer(srv)}
                      aria-label={`${m.common.edit} ${srv.name}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23262F] hover:bg-[#2E323D] text-xs font-medium text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{m.common.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmServer(srv)}
                      aria-label={`${m.common.delete} ${srv.name}`}
                      className="p-2 rounded-lg bg-[#1F1518] border border-[#3B1D27] text-[#FB7185] hover:bg-[#E81C5A] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. МОДЫ */}
      {activeTab === 'mods' && (
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-5 items-start">
          <form
            onSubmit={handleModSubmit}
            className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                {editingModId ? m.admin.editModTitle : m.admin.addModTitle}
              </h2>
              {editingModId && (
                <button
                  type="button"
                  onClick={resetModForm}
                  className="text-xs text-[#9CA3AF] hover:text-white"
                >
                  {m.common.reset}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="adm-mod-name" className="block text-xs text-[#9CA3AF]">
                  {m.admin.modNameLabel}
                </label>
                <input
                  id="adm-mod-name"
                  type="text"
                  value={modName}
                  onChange={(e) => setModName(e.target.value)}
                  placeholder="Vice Graphics"
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="adm-mod-ver" className="block text-xs text-[#9CA3AF]">
                  {m.admin.versionLabel}
                </label>
                <input
                  id="adm-mod-ver"
                  type="text"
                  value={modVersion}
                  onChange={(e) => setModVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="adm-mod-cat" className="block text-xs text-[#9CA3AF]">
                  {m.admin.categoryLabel}
                </label>
                <select
                  id="adm-mod-cat"
                  value={modCategory}
                  onChange={(e) =>
                    setModCategory(e.target.value as NonNullable<LuaResourceMod['category']>)
                  }
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="Графика">{translateModCategory(locale, 'Графика')}</option>
                  <option value="Звуки">{translateModCategory(locale, 'Звуки')}</option>
                  <option value="HUD и UI">{translateModCategory(locale, 'HUD и UI')}</option>
                  <option value="Lua 5.4">{translateModCategory(locale, 'Lua 5.4')}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="adm-mod-art" className="block text-xs text-[#9CA3AF]">
                  {m.admin.cardStyleLabel}
                </label>
                <select
                  id="adm-mod-art"
                  value={modArtType}
                  onChange={(e) =>
                    setModArtType(e.target.value as NonNullable<LuaResourceMod['artType']>)
                  }
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="lua">Lua 5.4</option>
                  <option value="reshade">ReShade</option>
                  <option value="sound">Sound</option>
                  <option value="wave">Waveforms</option>
                  <option value="aurora">Aurora Sky</option>
                  <option value="hud">HUD</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-mod-author" className="block text-xs text-[#9CA3AF]">
                {m.admin.authorLabel}
              </label>
              <input
                id="adm-mod-author"
                type="text"
                value={modAuthor}
                onChange={(e) => setModAuthor(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-mod-desc" className="block text-xs text-[#9CA3AF]">
                {m.admin.descLabel}
              </label>
              <textarea
                id="adm-mod-desc"
                rows={2}
                value={modDesc}
                onChange={(e) => setModDesc(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-mod-manifest" className="block text-xs text-[#9CA3AF]">
                manifest.lua
              </label>
              <textarea
                id="adm-mod-manifest"
                rows={3}
                value={modManifest}
                onChange={(e) => setModManifest(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs font-mono text-white"
              />
            </div>

            <div className="flex items-center gap-4 text-xs text-[#D1D5DB]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modInstalled}
                  onChange={(e) => setModInstalled(e.target.checked)}
                  className="accent-[#E81C5A]"
                />
                <span>{m.admin.installedCheck}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modIsNew}
                  onChange={(e) => setModIsNew(e.target.checked)}
                  className="accent-[#E81C5A]"
                />
                <span>{m.admin.newBadgeCheck}</span>
              </label>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold transition-colors"
            >
              {editingModId ? m.admin.saveModBtn : m.admin.addModBtn}
            </motion.button>
          </form>

          <div className="space-y-3">
            {resources.map((mod) => {
              const displayMod = localizeMod(mod, locale);
              return (
                <div
                  key={mod.id}
                  className="bg-[#181A1F] border border-[#252830] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {displayMod.name}
                      </span>
                      <span className="text-xs font-mono text-[#9CA3AF]">v{displayMod.version}</span>
                      <span className="px-2 py-0.5 rounded bg-[#23262F] text-[10px] text-[#D1D5DB]">
                        {translateModCategory(locale, displayMod.category ?? 'Lua 5.4')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          displayMod.installed !== false
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-[#23262F] text-[#9CA3AF]'
                        }`}
                      >
                        {displayMod.installed !== false
                          ? m.admin.installedBadge
                          : m.admin.libraryBadge}
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] line-clamp-1">{displayMod.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadMod(mod)}
                      aria-label={`${m.common.edit} ${mod.name}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23262F] hover:bg-[#2E323D] text-xs font-medium text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{m.common.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMod(mod.id);
                        if (editingModId === mod.id) resetModForm();
                      }}
                      aria-label={`${m.common.delete} ${mod.name}`}
                      className="p-2 rounded-lg bg-[#1F1518] border border-[#3B1D27] text-[#FB7185] hover:bg-[#E81C5A] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. НОВОСТИ */}
      {activeTab === 'news' && (
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-5 items-start">
          <form
            onSubmit={handleNewsSubmit}
            className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                {editingNewsId ? m.admin.editNewsTitle : m.admin.addNewsTitle}
              </h2>
              {editingNewsId && (
                <button
                  type="button"
                  onClick={resetNewsForm}
                  className="text-xs text-[#9CA3AF] hover:text-white"
                >
                  {m.common.reset}
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-news-title" className="block text-xs text-[#9CA3AF]">
                {m.admin.newsTitleLabel}
              </label>
              <input
                id="adm-news-title"
                type="text"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="UPDATE 0.4.1: ..."
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="adm-news-tag" className="block text-xs text-[#9CA3AF]">
                  {m.admin.categoryLabel}
                </label>
                <select
                  id="adm-news-tag"
                  value={newsTag}
                  onChange={(e) => setNewsTag(e.target.value as NewsArticle['tag'])}
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="Обновления">{translateNewsTag(locale, 'Обновления')}</option>
                  <option value="Важное">{translateNewsTag(locale, 'Важное')}</option>
                  <option value="SixM Core">SixM Core</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="adm-news-date" className="block text-xs text-[#9CA3AF]">
                  {m.admin.pubDateLabel}
                </label>
                <input
                  id="adm-news-date"
                  type="text"
                  value={newsDate}
                  onChange={(e) => setNewsDate(e.target.value)}
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-news-img" className="block text-xs text-[#9CA3AF]">
                {m.admin.coverLabel}
              </label>
              <select
                id="adm-news-img"
                value={newsImageUrl}
                onChange={(e) => setNewsImageUrl(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value={LAUNCHER_ASSETS.updateLua}>
                  {pickText(locale, 'Гараж и Lua 5.4', 'Garage & Lua 5.4', 'Garage & Lua 5.4')}
                </option>
                <option value={LAUNCHER_ASSETS.winterPromo}>
                  {pickText(locale, 'Зимний постер SixMp', 'SixMp Winter Poster', 'SixMp Winterposter')}
                </option>
                <option value={LAUNCHER_ASSETS.updateInfra}>
                  {pickText(locale, 'Инфраструктура sixm-master', 'sixm-master Infrastructure', 'sixm-master Infrastruktur')}
                </option>
                <option value={LAUNCHER_ASSETS.crimsonHero}>
                  {pickText(locale, 'Неоновый суперкар', 'Neon Supercar', 'Neon-Supersportwagen')}
                </option>
                <option value={LAUNCHER_ASSETS.splashArt}>
                  {pickText(locale, 'Дуэт героев', 'Hero Duo', 'Helden-Duo')}
                </option>
                <option value={LAUNCHER_ASSETS.guidePoster}>
                  {pickText(locale, 'Городское побережье', 'Coastal Skyline', 'Küstenstadt')}
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-news-sum" className="block text-xs text-[#9CA3AF]">
                {m.admin.summaryLabel}
              </label>
              <input
                id="adm-news-sum"
                type="text"
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-news-body" className="block text-xs text-[#9CA3AF]">
                {m.admin.bodyLabel}
              </label>
              <textarea
                id="adm-news-body"
                rows={4}
                value={newsContent}
                onChange={(e) => setNewsContent(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold transition-colors"
            >
              {editingNewsId ? m.admin.saveNewsBtn : m.admin.publishNewsBtn}
            </motion.button>
          </form>

          <div className="space-y-3">
            {news.map((item) => {
              const displayItem = localizeNewsArticle(item, locale);
              return (
                <div
                  key={item.id}
                  className="bg-[#181A1F] border border-[#252830] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={displayItem.imageUrl}
                      alt={displayItem.title}
                      className="w-16 h-12 rounded-lg object-cover border border-[#282C35] shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#E81C5A] text-white font-bold">
                          {translateNewsTag(locale, displayItem.tag)}
                        </span>
                        <span className="font-mono text-[#9CA3AF]">{displayItem.date}</span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-white truncate">
                        {displayItem.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadNews(item)}
                      aria-label={`${m.common.edit} ${displayItem.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23262F] hover:bg-[#2E323D] text-xs font-medium text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{m.common.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNews(item.id);
                        if (editingNewsId === item.id) resetNewsForm();
                      }}
                      aria-label={`${m.common.delete} ${displayItem.title}`}
                      className="p-2 rounded-lg bg-[#1F1518] border border-[#3B1D27] text-[#FB7185] hover:bg-[#E81C5A] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. ВИКИ */}
      {activeTab === 'wiki' && (
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-5 items-start">
          <form
            onSubmit={handleWikiSubmit}
            className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                {editingWikiId ? m.admin.editWikiTitle : m.admin.addWikiTitle}
              </h2>
              {editingWikiId && (
                <button
                  type="button"
                  onClick={resetWikiForm}
                  className="text-xs text-[#9CA3AF] hover:text-white"
                >
                  {m.common.reset}
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-title" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiTitleLabel}
              </label>
              <input
                id="adm-wiki-title"
                type="text"
                value={wikiTitle}
                onChange={(e) => setWikiTitle(e.target.value)}
                placeholder={pickText(
                  locale,
                  'Настройка P2P хоста',
                  'P2P Host Setup',
                  'P2P-Host-Einrichtung'
                )}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-sub" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiSubLabel}
              </label>
              <input
                id="adm-wiki-sub"
                type="text"
                value={wikiSubtitle}
                onChange={(e) => setWikiSubtitle(e.target.value)}
                placeholder={pickText(
                  locale,
                  'Сетевые порты и код лобби',
                  'Network ports and lobby code',
                  'Netzwerkports und Lobby-Code'
                )}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-sum" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiBodyLabel}
              </label>
              <textarea
                id="adm-wiki-sum"
                rows={3}
                value={wikiSummary}
                onChange={(e) => setWikiSummary(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-ctitle" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiCodeFileLabel}
              </label>
              <input
                id="adm-wiki-ctitle"
                type="text"
                value={wikiCodeTitle}
                onChange={(e) => setWikiCodeTitle(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-code" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiCodeLabel}
              </label>
              <textarea
                id="adm-wiki-code"
                rows={3}
                value={wikiCodeSnippet}
                onChange={(e) => setWikiCodeSnippet(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs font-mono text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-wiki-bullets" className="block text-xs text-[#9CA3AF]">
                {m.admin.wikiBulletsLabel}
              </label>
              <textarea
                id="adm-wiki-bullets"
                rows={3}
                value={wikiBullets}
                onChange={(e) => setWikiBullets(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold transition-colors"
            >
              {editingWikiId ? m.admin.saveWikiBtn : m.admin.addWikiBtn}
            </motion.button>
          </form>

          <div className="space-y-3">
            {wikiSections.map((sec) => {
              const displaySec = localizeWikiSection(sec, locale);
              return (
                <div
                  key={sec.id}
                  className="bg-[#181A1F] border border-[#252830] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] text-[#E81C5A] font-medium">
                      {displaySec.subtitle}
                    </div>
                    <h3 className="font-display text-sm font-bold text-white truncate">
                      {displaySec.title}
                    </h3>
                    <p className="text-xs text-[#9CA3AF] line-clamp-2">{displaySec.summary}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadWiki(sec)}
                      aria-label={`${m.common.edit} ${displaySec.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23262F] hover:bg-[#2E323D] text-xs font-medium text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{m.common.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteWiki(sec.id);
                        if (editingWikiId === sec.id) resetWikiForm();
                      }}
                      aria-label={`${m.common.delete} ${displaySec.title}`}
                      className="p-2 rounded-lg bg-[#1F1518] border border-[#3B1D27] text-[#FB7185] hover:bg-[#E81C5A] hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. ВЫДАЧА ПОПОЛНЕНИЯ СЧЁТА */}
      {activeTab === 'balance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <form
            onSubmit={handleGrantSubmit}
            className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4"
          >
            <div>
              <h2 className="font-display text-base font-bold text-white">
                {m.admin.grantTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-1">
                {m.admin.grantDesc}
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-grant-nick" className="block text-xs text-[#9CA3AF]">
                {m.admin.grantNickLabel}
              </label>
              <input
                id="adm-grant-nick"
                type="text"
                value={grantNick}
                onChange={(e) => setGrantNick(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="adm-grant-amount" className="block text-xs text-[#9CA3AF]">
                {m.admin.grantAmountLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {[500, 1000, 5000, 10000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGrantAmount(String(preset))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      Number(grantAmount) === preset
                        ? 'bg-[#E81C5A] border-[#E81C5A] text-white'
                        : 'bg-[#121418] border-[#282C35] text-[#D1D5DB] hover:text-white'
                    }`}
                  >
                    +{formatNumberLocale(locale, preset)} ₽
                  </button>
                ))}
              </div>
              <input
                id="adm-grant-amount"
                type="number"
                min={1}
                value={grantAmount}
                onChange={(e) => setGrantAmount(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-grant-reason" className="block text-xs text-[#9CA3AF]">
                {m.admin.grantReasonLabel}
              </label>
              <input
                id="adm-grant-reason"
                type="text"
                value={grantReason}
                onChange={(e) => setGrantReason(e.target.value)}
                className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-3 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold uppercase tracking-wide transition-colors"
            >
              {m.admin.grantBtn}
            </motion.button>

            <div className="pt-4 border-t border-[#242730] space-y-2.5">
              <label htmlFor="adm-exact-bal" className="block text-xs text-[#9CA3AF]">
                {m.admin.exactBalanceLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="adm-exact-bal"
                  type="number"
                  min={0}
                  value={exactBalanceInput}
                  onChange={(e) => setExactBalanceInput(e.target.value)}
                  className="flex-1 bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-sm font-mono text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextVal = Math.max(0, Math.floor(Number(exactBalanceInput) || 0));
                    onSetExactBalance(
                      nextVal,
                      pickText(
                        locale,
                        'Ручная корректировка администратором',
                        'Manual adjustment by administrator',
                        'Manuelle Anpassung durch Admin'
                      )
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-[#23262F] hover:bg-[#2F3340] text-xs font-bold text-white"
                >
                  {m.admin.setExactBtn}
                </button>
              </div>
            </div>
          </form>

          <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                {m.admin.recentTxTitle}
              </h2>
              <span className="text-xs font-mono text-emerald-400">
                {m.admin.currentBalanceLabel} {formatNumberLocale(locale, balanceRub)} ₽
              </span>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {transactions.map((tx) => {
                const isPurchase = tx.method.startsWith('Покупка:');
                const displayMethod = isPurchase
                  ? `${m.store.purchasePrefix}${tx.method.slice('Покупка:'.length)}`
                  : tx.method.startsWith('Пополнение администратором')
                    ? pickText(locale, 'Пополнение администратором', 'Admin grant', 'Admin-Gutschrift') +
                      tx.method.slice('Пополнение администратором'.length)
                    : tx.method.startsWith('Корректировка баланса')
                      ? pickText(locale, 'Корректировка баланса', 'Balance adjustment', 'Kontostandsanpassung') +
                        tx.method.slice('Корректировка баланса'.length)
                      : translatePaymentMethod(locale, tx.method);
                return (
                  <div
                    key={tx.id}
                    className="bg-[#121418] border border-[#242730] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {displayMethod}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        {tx.date === 'Только что' ? m.community.justNow : tx.date}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-xs font-mono font-bold tabular-nums ${
                          isPurchase ? 'text-white' : 'text-emerald-400'
                        }`}
                      >
                        {isPurchase ? '-' : '+'}
                        {formatNumberLocale(locale, tx.amountRub)} ₽
                      </div>
                      <div className="text-[10px] text-[#9CA3AF]">
                        {translateTxStatus(locale, tx.status)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. ССЫЛКИ ФОРУМА/DISCORD И ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ */}
      {activeTab === 'links' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Блок редактирования внешних ссылок (Форум и Discord) */}
          <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                {m.admin.navLinksTitle}
              </h2>
              <p className="text-xs text-[#9CA3AF] mt-1">
                {m.admin.navLinksDesc}
              </p>
            </div>

            <div className="space-y-3">
              {/* Ссылка Форум */}
              <div className="bg-[#121418] border border-[#242730] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span>{m.nav.forum}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#E81C5A]" />
                  </div>
                  <div className="text-xs font-mono text-[#9CA3AF] truncate">
                    {externalLinks.forumUrl}
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setEditLinkTarget('forum')}
                  aria-label={`${m.common.edit} ${m.nav.forum}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#23262F] hover:bg-[#2F3340] text-xs font-bold text-white transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{m.common.edit}</span>
                </motion.button>
              </div>

              {/* Ссылка Discord */}
              <div className="bg-[#121418] border border-[#242730] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span>{m.nav.discord}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#818CF8]" />
                  </div>
                  <div className="text-xs font-mono text-[#9CA3AF] truncate">
                    {externalLinks.discordUrl}
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setEditLinkTarget('discord')}
                  aria-label={`${m.common.edit} ${m.nav.discord}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#23262F] hover:bg-[#2F3340] text-xs font-bold text-white transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{m.common.edit}</span>
                </motion.button>
              </div>
            </div>

            {/* Дополнительная функция: системное объявление / тех. работы */}
            <div className="pt-3 border-t border-[#242730] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Megaphone className="w-4 h-4 text-[#E81C5A]" />
                <span>{m.admin.bannerSectionTitle}</span>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="adm-banner-text" className="block text-xs text-[#9CA3AF]">
                  {m.admin.bannerTextLabel}
                </label>
                <input
                  id="adm-banner-text"
                  type="text"
                  value={bannerDraft.text}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({ ...prev, text: e.target.value }))
                  }
                  placeholder="sixm-server 0.4.0 update tonight at 20:00!"
                  className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#D1D5DB]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerDraft.enabled}
                    onChange={(e) =>
                      setBannerDraft((prev) => ({ ...prev, enabled: e.target.checked }))
                    }
                    className="accent-[#E81C5A]"
                  />
                  <span>{m.admin.showBannerCheck}</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bannerDraft.maintenanceMode}
                    onChange={(e) =>
                      setBannerDraft((prev) => ({
                        ...prev,
                        maintenanceMode: e.target.checked,
                      }))
                    }
                    className="accent-[#E81C5A]"
                  />
                  <span className="inline-flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-amber-400" />
                    {m.admin.maintenanceCheck}
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdateAdminBanner(bannerDraft);
                  onBroadcastToast(
                    'success',
                    m.common.success,
                    pickText(
                      locale,
                      'Статус объявления обновлён',
                      'Announcement status updated',
                      'Ankündigungsstatus aktualisiert'
                    )
                  );
                  onRecordAudit(
                    pickText(locale, 'Обновление объявления', 'Announcement update', 'Ankündigung aktualisiert'),
                    bannerDraft.enabled ? m.common.online : m.common.offline
                  );
                }}
                className="px-4 py-2 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-xs font-extrabold text-white transition-colors"
              >
                {m.admin.applyStatusBtn}
              </button>
            </div>
          </div>

          {/* Правая колонка: Рассылка уведомления, сброс данных и журнал действий */}
          <div className="space-y-4">
            <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Bell className="w-4 h-4 text-[#E81C5A]" />
                <span>{m.admin.quickToolsTitle}</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customToastText}
                  onChange={(e) => setCustomToastText(e.target.value)}
                  aria-label={m.admin.testToastBtn}
                  className="flex-1 bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onBroadcastToast('success', m.common.success, customToastText);
                    onRecordAudit(
                      pickText(locale, 'Отправка уведомления', 'Test toast sent', 'Test-Meldung gesendet'),
                      customToastText
                    );
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#23262F] hover:bg-[#2F3340] text-xs font-bold text-white whitespace-nowrap"
                >
                  {m.admin.testToastBtn}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={onResetAllData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1F1518] border border-[#3B1D27] hover:bg-[#E81C5A] text-xs font-semibold text-[#FB7185] hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{m.admin.resetContentBtn}</span>
                </button>
              </div>
            </div>

            <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>{m.admin.auditTitle}</span>
                </div>
                <span className="text-[11px] font-mono text-[#6B7280]">
                  {m.admin.auditCount} {auditLog.length}
                </span>
              </div>

              {auditLog.length === 0 ? (
                <div className="text-xs text-[#6B7280] py-4 text-center">
                  {m.admin.auditEmpty}
                </div>
              ) : (
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {auditLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="bg-[#121418] border border-[#242730] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="font-semibold text-white truncate">
                          {entry.action}
                        </span>
                        <span className="text-[#9CA3AF] truncate">— {entry.target}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#6B7280] shrink-0">
                        {entry.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Модал редактирования ссылки Форум / Discord (скриншоты 4-6) */}
      <EditLinkModal
        open={editLinkTarget !== null}
        targetLabel={editLinkTarget === 'forum' ? m.nav.forum : m.nav.discord}
        initialUrl={
          editLinkTarget === 'forum'
            ? externalLinks.forumUrl
            : externalLinks.discordUrl
        }
        onSubmit={(nextUrl) => {
          if (editLinkTarget) {
            onUpdateExternalLink(editLinkTarget, nextUrl);
            setEditLinkTarget(null);
          }
        }}
        onCancel={() => setEditLinkTarget(null)}
        onNotify={onBroadcastToast}
      />

      {/* Модал изменения данных сервера */}
      {editServerModalId !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={m.admin.editServerHeader}
          onClick={() => setEditServerModalId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.16 }}
            onSubmit={handleEditServerSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#101114] border border-[#23252C] rounded-2xl max-w-[440px] w-full p-5 sm:p-6 space-y-3.5 relative"
          >
            <div className="bg-[#1B1D21] rounded-xl py-2.5 px-10 text-center relative">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {m.admin.editServerHeader}
              </h2>
              <button
                type="button"
                onClick={() => setEditServerModalId(null)}
                aria-label={m.common.close}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#9CA3AF] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-srv-name"
                className="block text-center text-xs sm:text-sm font-bold text-white"
              >
                {m.admin.serverNameLabel}
              </label>
              <input
                id="edit-srv-name"
                type="text"
                value={editSrvName}
                onChange={(e) => setEditSrvName(e.target.value)}
                placeholder={m.admin.serverNamePlaceholder}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-center text-white placeholder-[#6B7280] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-srv-addr"
                className="block text-center text-xs sm:text-sm font-bold text-white"
              >
                {m.admin.serverAddrLabel}
              </label>
              <input
                id="edit-srv-addr"
                type="text"
                value={editSrvAddress}
                onChange={(e) => setEditSrvAddress(e.target.value)}
                placeholder={m.admin.serverAddrPlaceholder}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-center font-mono text-white placeholder-[#6B7280] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-srv-cat"
                  className="block text-center text-xs sm:text-sm font-bold text-white"
                >
                  {m.admin.categoryLabel}
                </label>
                <select
                  id="edit-srv-cat"
                  value={editSrvCategory}
                  onChange={(e) => setEditSrvCategory(e.target.value as SixMServer['category'])}
                  className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2.5 text-xs text-center text-white focus:outline-none"
                >
                  <option value="rp">RP</option>
                  <option value="freeroam">Freeroam</option>
                  <option value="dev">Dev / LARP</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-srv-rt"
                  className="block text-center text-xs sm:text-sm font-bold text-white"
                >
                  Runtime
                </label>
                <select
                  id="edit-srv-rt"
                  value={editSrvRuntime}
                  onChange={(e) => setEditSrvRuntime(e.target.value as SixMRuntime)}
                  className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2.5 text-xs text-center text-white focus:outline-none"
                >
                  <option value="native">Native</option>
                  <option value="larp">LARP</option>
                  <option value="gimzzy">GIMZZY</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-srv-pl"
                    className="block text-center text-xs sm:text-sm font-bold text-white"
                  >
                    {m.admin.onlineLabel}
                  </label>
                  <input
                    id="edit-srv-pl"
                    type="number"
                    min={0}
                    max={ADMIN_SERVER_MAX_SLOTS}
                    value={editSrvPlayers}
                    onChange={(e) => setEditSrvPlayers(e.target.value)}
                    className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2.5 text-xs text-center font-mono text-white focus:outline-none tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-srv-max"
                    className="block text-center text-xs sm:text-sm font-bold text-white"
                  >
                    {m.admin.slotsLabel}
                  </label>
                  <input
                    id="edit-srv-max"
                    type="number"
                    min={1}
                    max={ADMIN_SERVER_MAX_SLOTS}
                    value={editSrvMaxPlayers}
                    onChange={(e) => setEditSrvMaxPlayers(e.target.value)}
                    className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2.5 text-xs text-center font-mono text-white focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              <p className="text-[10.5px] leading-snug text-center text-[#6B7280] pt-0.5">
                {m.admin.slotsLimitNote}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-srv-status"
                className="block text-center text-xs sm:text-sm font-bold text-white"
              >
                {m.admin.statusLabel}
              </label>
              <select
                id="edit-srv-status"
                value={editSrvStatus}
                onChange={(e) => setEditSrvStatus(e.target.value as 'online' | 'offline')}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3 py-2.5 text-xs text-center text-white focus:outline-none"
              >
                <option value="online">{m.common.online}</option>
                <option value="offline">{m.common.offline}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-srv-desc"
                className="block text-center text-xs sm:text-sm font-bold text-white"
              >
                {m.admin.descLabel}
              </label>
              <textarea
                id="edit-srv-desc"
                rows={3}
                value={editSrvDesc}
                onChange={(e) => setEditSrvDesc(e.target.value)}
                className="w-full bg-[#1B1D21] border border-[#26282E] focus:border-[#E81C5A]/70 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-3 rounded-full bg-[#E81C5A] hover:bg-[#F32A67] text-white text-sm font-extrabold transition-colors shadow-lg shadow-[#E81C5A]/20"
            >
              {m.admin.saveChangesBtn}
            </motion.button>
          </motion.form>
        </div>
      )}

      {/* Модал предупреждения при удалении сервера */}
      {deleteConfirmServer !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={m.admin.deleteWarnTitle}
          onClick={() => setDeleteConfirmServer(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#101114] border border-[#23252C] rounded-2xl max-w-[420px] w-full p-6 text-center space-y-5"
          >
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-extrabold text-[#EF1E1E]">
                {m.admin.deleteWarnTitle}
              </h2>
              <p className="font-display text-lg font-extrabold text-white leading-tight">
                {m.admin.deleteWarnQuestion}
              </p>
              <p className="text-xs text-[#6B7280]">
                {m.admin.deleteWarnSub}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  const target = deleteConfirmServer;
                  setDeleteConfirmServer(null);
                  if (editServerModalId === target.id) {
                    setEditServerModalId(null);
                  }
                  onDeleteServer(target.id);
                }}
                className="py-3 rounded-xl bg-[#1B1D21] hover:bg-[#DC2626] text-white text-sm font-extrabold transition-colors"
              >
                {m.admin.confirmYes}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setDeleteConfirmServer(null)}
                className="py-3 rounded-xl bg-[#1B1D21] hover:bg-[#262930] text-white text-sm font-extrabold transition-colors"
              >
                {m.admin.confirmNo}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Плашка запуска нового сервера после создания */}
      {bootingServer !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={m.admin.serverBootingTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.16 }}
            className="bg-[#101114] border border-[#23252C] rounded-2xl max-w-[460px] w-full p-7 text-center space-y-6 relative"
          >
            <button
              type="button"
              onClick={() => setBootingServer(null)}
              aria-label={m.common.close}
              className="absolute right-3.5 top-3.5 p-1.5 rounded-lg text-[#6B7280] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-display text-base sm:text-lg font-extrabold text-white pr-4">
              {m.admin.serverBootingTitle}
            </h2>

            <div className="flex justify-center py-1">
              <div className="relative w-14 h-14" aria-hidden="true">
                <svg viewBox="0 0 56 56" className="w-14 h-14 animate-spin">
                  <defs>
                    <linearGradient id="sixmpBootRing" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                      <stop offset="55%" stopColor="#9CA3AF" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#374151" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="28"
                    cy="28"
                    r="23"
                    fill="none"
                    stroke="#23262E"
                    strokeWidth="4.5"
                  />
                  <path
                    d="M28 5 A23 23 0 1 1 8.5 40"
                    fill="none"
                    stroke="url(#sixmpBootRing)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="flex justify-center">
              <motion.button
                whileTap={bootingReady ? { scale: 0.97 } : undefined}
                type="button"
                disabled={!bootingReady}
                onClick={() => {
                  if (!bootingReady || !bootingServer) return;
                  const target = bootingServer;
                  setBootingServer(null);
                  onJoinServer?.(target);
                }}
                className={`min-w-[160px] py-3.5 px-8 rounded-xl bg-[#1B1D21] text-sm font-extrabold transition-colors ${
                  bootingReady
                    ? 'text-white hover:bg-[#262930] cursor-pointer'
                    : 'text-[#6B7280] cursor-not-allowed'
                }`}
              >
                {m.admin.joinServerBtn}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
