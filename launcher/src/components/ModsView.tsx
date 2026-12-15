import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Code2,
  Download,
  FileWarning,
  Filter,
  HardDrive,
  Heart,
  LayoutGrid,
  Link2,
  Maximize2,
  Play,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { LuaResourceMod, ModCategory, SixMRuntime } from '../types/sixm';
import { filterMods, validateManifestLua } from '../utils/sixmLogic';
import { AnimatedSelect } from './AnimatedSelect';
import { useI18n } from '../i18n/LanguageContext';
import { localizeMod } from '../i18n/seedTranslations';
import {
  formatNumberLocale,
  pickText,
  translateModCategory,
} from '../i18n/translations';

interface ModsViewProps {
  resources: LuaResourceMod[];
  activeRuntime: SixMRuntime;
  onSelectRuntime: (runtime: SixMRuntime) => void;
  onToggleInstallMod: (id: string) => void;
  onToggleResource: (id: string) => void;
  onAddResource: (mod: LuaResourceMod) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

function ModArtwork({
  mod,
  large = false,
}: {
  mod: LuaResourceMod;
  large?: boolean;
}) {
  const art = mod.artType ?? 'lua';

  if (art === 'reshade') {
    return (
      <div className="flex items-center justify-center gap-4 select-none">
        <span
          className={`${
            large ? 'w-20 h-20 border-[9px]' : 'w-12 h-12 border-[6px]'
          } rounded-full border-[#E81C5A]/90 shadow-[0_0_32px_rgba(232,28,90,0.35)]`}
        />
        <span
          className={`font-display ${
            large ? 'text-4xl sm:text-6xl text-white' : 'text-2xl text-white/60 group-hover:text-white/95'
          } font-extrabold tracking-tight transition-colors`}
        >
          {mod.name}
        </span>
      </div>
    );
  }

  if (art === 'sound') {
    return (
      <div className="flex items-center justify-center gap-4 select-none">
        <Volume2
          className={`${
            large ? 'w-20 h-20 text-white' : 'w-12 h-12 text-white/55 group-hover:text-white/95'
          } transition-colors`}
        />
        <div
          className={`font-display ${
            large ? 'text-2xl sm:text-4xl text-white' : 'text-lg text-white/65 group-hover:text-white'
          } font-extrabold leading-none uppercase transition-colors`}
        >
          <div>Realistic</div>
          <div>Sounds</div>
        </div>
      </div>
    );
  }

  if (art === 'wave') {
    const heights = large
      ? [28, 52, 36, 68, 44, 78, 48, 62, 32, 54, 26]
      : [18, 34, 24, 42, 28, 48, 30, 38, 20, 32, 16];
    return (
      <div className={`flex items-end justify-center gap-1.5 ${large ? 'h-24' : 'h-14'} select-none`}>
        {heights.map((h, i) => (
          <motion.span
            key={i}
            animate={large ? { height: [`${h}px`, `${Math.max(18, h - 18)}px`, `${h}px`] } : undefined}
            transition={{ duration: 1.1 + i * 0.08, repeat: Infinity, ease: 'easeInOut' }}
            style={{ height: `${h}px` }}
            className={`${
              large ? 'w-2.5 bg-white/80' : 'w-1.5 bg-white/45 group-hover:bg-white'
            } rounded-full transition-colors`}
          />
        ))}
      </div>
    );
  }

  if (art === 'aurora') {
    return (
      <div className="flex flex-col items-center justify-center gap-2 select-none">
        <div
          className={`${
            large ? 'w-56 h-20' : 'w-28 h-10'
          } rounded-full bg-gradient-to-r from-emerald-400/45 via-teal-300/45 to-[#E81C5A]/55 blur-lg`}
        />
        <span
          className={`font-display ${
            large ? 'text-3xl sm:text-5xl text-white' : 'text-lg text-white/70 group-hover:text-white'
          } font-extrabold tracking-wide transition-colors`}
        >
          AURORA SKY
        </span>
      </div>
    );
  }

  if (art === 'hud') {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5 select-none">
        <span
          className={`font-mono ${
            large ? 'text-4xl sm:text-6xl text-white' : 'text-2xl text-white/65 group-hover:text-white'
          } font-black tracking-tight transition-colors`}
        >
          184 KM/H
        </span>
        <span
          className={`${
            large ? 'text-sm text-white/75' : 'text-[11px] text-white/45 group-hover:text-white/85'
          } font-mono uppercase tracking-widest`}
        >
          LEONIDA HUD
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 select-none">
      <Code2
        className={`${
          large ? 'w-16 h-16 text-white' : 'w-10 h-10 text-white/55 group-hover:text-white/95'
        } transition-colors`}
      />
      <span
        className={`font-mono ${
          large ? 'text-3xl sm:text-5xl text-white' : 'text-xl text-white/65 group-hover:text-white'
        } font-bold transition-colors`}
      >
        {mod.name}
      </span>
    </div>
  );
}

export function ModsView({
  resources,
  onToggleInstallMod,
  onToggleResource,
  onAddResource,
  onNotify,
}: ModsViewProps) {
  const { locale, m } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ModCategory>('Все');
  const [oneClickMode, setOneClickMode] = useState(false);
  const [selectedModId, setSelectedModId] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [likedModIds, setLikedModIds] = useState<string[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newManifest, setNewManifest] = useState(
    `sixm_version '0.4.0'\nlua54 'yes'\n\nclient_scripts {\n  'client/main.lua'\n}`
  );
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const categoryOptions: { value: ModCategory; label: string }[] = [
    { value: 'Все', label: m.mods.categoryAllLabel },
    { value: 'Графика', label: translateModCategory(locale, 'Графика') },
    { value: 'Звуки', label: translateModCategory(locale, 'Звуки') },
    { value: 'HUD и UI', label: translateModCategory(locale, 'HUD и UI') },
    { value: 'Lua 5.4', label: translateModCategory(locale, 'Lua 5.4') },
  ];

  const localizedResources = resources.map((mod) => localizeMod(mod, locale));
  const filteredMods = filterMods(localizedResources, searchQuery, selectedCategory);
  const installedMods = filteredMods.filter((mod) => mod.installed !== false);
  const libraryMods = filteredMods.filter((mod) => mod.installed === false);
  const selectedMod = selectedModId
    ? localizedResources.find((mod) => mod.id === selectedModId) ?? null
    : null;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (lightboxOpen) {
        setLightboxOpen(false);
      } else if (selectedModId) {
        setSelectedModId(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [lightboxOpen, selectedModId]);

  const performInstallToggle = (mod: LuaResourceMod) => {
    if (installingId === mod.id) return;
    const wasInstalled = mod.installed !== false;
    setInstallingId(mod.id);
    window.setTimeout(() => {
      onToggleInstallMod(mod.id);
      setInstallingId(null);
      onNotify(
        'success',
        m.common.success,
        wasInstalled
          ? `${mod.name} — ${m.mods.modRemovedToast}`
          : `${mod.name} — ${m.mods.modInstalledToast}`
      );
    }, 340);
  };

  const handleCardClick = (mod: LuaResourceMod) => {
    if (oneClickMode) {
      performInstallToggle(mod);
      return;
    }
    setSelectedModId(mod.id);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];
    if (!newName.trim()) {
      errors.push(m.mods.errResourceName);
    }
    const manifestValidation = validateManifestLua(newManifest);
    if (!manifestValidation.valid) {
      errors.push(...manifestValidation.errors);
    }

    if (errors.length > 0) {
      setFormErrors(errors);
      onNotify('error', m.common.error, errors[0]);
      return;
    }

    setFormErrors([]);
    const created: LuaResourceMod = {
      id: `mod-${Date.now()}`,
      name: newName.trim(),
      version: '0.1.0',
      author: newAuthor.trim() || 'Local Dev',
      description: pickText(
        locale,
        'Пользовательский локальный ресурс Lua 5.4.',
        'Custom local Lua 5.4 resource.',
        'Benutzerdefinierte lokale Lua 5.4 Ressource.'
      ),
      enabled: true,
      installed: true,
      isNew: true,
      category: 'Lua 5.4',
      downloads: 1,
      likes: 1,
      sizeMb: 8,
      features: [
        pickText(
          locale,
          'Изолированная среда выполнения mlua 5.4',
          'Isolated mlua 5.4 execution sandbox',
          'Isolierte mlua 5.4 Laufzeitumgebung'
        ),
        pickText(
          locale,
          'Готовый manifest.lua с автопроверкой скриптов',
          'Ready manifest.lua with script validation',
          'Fertige manifest.lua mit Skriptprüfung'
        ),
      ],
      artType: 'lua',
      runtimeTarget: 'all',
      manifestSource: newManifest.trim(),
    };
    onAddResource(created);
    onNotify('success', m.common.success, `${m.mods.resourceAddedToast}: ${created.name}`);
    setNewName('');
    setNewAuthor('');
    setShowAddForm(false);
  };

  const renderModCard = (mod: LuaResourceMod, showNewBadge: boolean) => {
    const isBusy = installingId === mod.id;
    const isModLiked = likedModIds.includes(mod.id);

    return (
      <motion.div
        key={mod.id}
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative h-[226px] rounded-2xl overflow-hidden border border-[#242730] hover:border-[#E81C5A]/70 bg-[#131418] group transition-colors"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(255,255,255,0.04),transparent_65%)] pointer-events-none"
        />

        {/* Малиново-розовое свечение при наведении (00:22-00:25 в видео) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[linear-gradient(135deg,rgba(26,15,21,0.94)_0%,rgba(122,15,56,0.9)_56%,rgba(224,22,90,0.96)_100%)]"
        />

        <button
          type="button"
          onClick={() => handleCardClick(mod)}
          aria-label={`Открыть мод ${mod.name}`}
          className="relative z-10 w-full h-full p-4 flex flex-col justify-between text-left focus:outline-none"
        >
          <div className="flex items-center justify-between gap-2">
            {showNewBadge && mod.isNew ? (
              <span className="inline-block px-3 py-1 rounded-md bg-[#E81C5A] text-white text-xs font-bold shadow">
                {m.mods.badgeNew}
              </span>
            ) : (
              <span />
            )}

            <span className="text-[11px] font-mono text-white/50 group-hover:text-white/90 transition-colors">
              {isBusy ? m.mods.processing : `v${mod.version}`}
            </span>
          </div>

          <div className="relative flex-1 flex items-center justify-center px-2">
            <div className="transition-transform duration-300 group-hover:scale-105">
              <ModArtwork mod={mod} />
            </div>

            {/* Центральная кнопка Play / предпросмотр при наведении как на 00:23-00:25 */}
            {!oneClickMode && (
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none"
              >
                <span className="w-11 h-11 rounded-full bg-black/55 border border-white/25 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  <Play className="w-4 h-4 text-white ml-0.5" fill="currentColor" />
                </span>
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-white truncate">
              {mod.name}
            </div>
            <div className="flex items-center gap-3 text-xs text-[#9CA3AF] group-hover:text-white/95 transition-colors tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{formatNumberLocale(locale, mod.downloads ?? 1200)}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart
                  className={`w-3.5 h-3.5 ${isModLiked ? 'text-[#E81C5A]' : ''}`}
                  fill="currentColor"
                  aria-hidden="true"
                />
                <span>{formatNumberLocale(locale, (mod.likes ?? 95) + (isModLiked ? 1 : 0))}</span>
              </span>
            </div>
          </div>
        </button>
      </motion.div>
    );
  };

  return (
    <div className="max-w-6xl">
      <AnimatePresence mode="wait">
        {selectedMod ? (
          <motion.div
            key={`mod-detail-${selectedMod.id}`}
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {/* Верхняя панель: «Вернуться назад» + автор мода как на 00:26-00:32 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setSelectedModId(null)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#181A1F] border border-[#242730] hover:border-[#3A3F4B] text-xs sm:text-sm font-medium text-[#D1D5DB] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{m.common.back}</span>
              </motion.button>

              <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                <span>{m.mods.modAuthor}</span>
                <span className="px-2.5 py-1 rounded-md bg-[#181A1F] border border-[#252830] font-semibold text-white">
                  {selectedMod.author}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  aria-label={m.mods.copyModLinkAria}
                  onClick={() => {
                    navigator.clipboard?.writeText(`sixm://mod/${selectedMod.id}`).catch(() => {});
                    onNotify('success', m.common.success, `${m.mods.linkCopied}: ${selectedMod.name}`);
                  }}
                  className="p-1.5 rounded-lg bg-[#181A1F] border border-[#252830] hover:border-[#3A3F4B] text-[#9CA3AF] hover:text-white transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>

            {/* Крупный интерактивный баннер предпросмотра с кнопкой полноэкранного лайтбокса (00:29-00:31) */}
            <div className="relative h-[250px] sm:h-[320px] rounded-2xl overflow-hidden border border-[#262933] bg-[radial-gradient(circle_at_30%_30%,rgba(232,28,90,0.22),rgba(19,20,24,0.98)_70%)] flex items-center justify-center group">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff10_1px,transparent_1px)] [background-size:20px_20px] opacity-30"
              />

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={`${m.mods.fullscreenPreviewAria}: ${selectedMod.name}`}
                className="relative z-10 w-full h-full flex items-center justify-center focus:outline-none"
              >
                <ModArtwork mod={selectedMod} large />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={m.mods.expandImageAria}
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-xl bg-black/55 hover:bg-black/80 border border-white/15 flex items-center justify-center text-white transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </motion.button>

              <div className="absolute bottom-3.5 left-4 z-20 flex items-center gap-2 pointer-events-none">
                <span className="px-2.5 py-1 rounded-md bg-black/55 border border-white/10 text-[11px] font-mono text-white/85">
                  v{selectedMod.version} ·{' '}
                  {selectedMod.category
                    ? translateModCategory(locale, selectedMod.category)
                    : 'Lua 5.4'}
                </span>
              </div>
            </div>

            {/* Название, метрики размера/скачиваний и кнопка УСТАНОВИТЬ / УДАЛИТЬ как на 00:26-00:32 */}
            <div className="bg-[#14161A] border border-[#23262F] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {selectedMod.name}
                </h1>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#9CA3AF] tabular-nums">
                    <HardDrive className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {selectedMod.sizeMb ?? 64} {m.mods.mbUnit}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#9CA3AF] tabular-nums">
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{formatNumberLocale(locale, selectedMod.downloads ?? 1200)}</span>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    type="button"
                    onClick={() =>
                      setLikedModIds((prev) =>
                        prev.includes(selectedMod.id)
                          ? prev.filter((id) => id !== selectedMod.id)
                          : [...prev, selectedMod.id]
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                      likedModIds.includes(selectedMod.id)
                        ? 'bg-[#E81C5A]/15 border-[#E81C5A]/60 text-[#E81C5A]'
                        : 'bg-[#181A1F] border-[#262933] text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" fill="currentColor" />
                    <span>
                      {formatNumberLocale(
                        locale,
                        (selectedMod.likes ?? 95) + (likedModIds.includes(selectedMod.id) ? 1 : 0)
                      )}
                    </span>
                  </motion.button>

                  {selectedMod.installed !== false && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => {
                        onToggleResource(selectedMod.id);
                        onNotify(
                          'success',
                          m.common.success,
                          selectedMod.enabled
                            ? `${selectedMod.name} — ${m.mods.vmDisabledToast}`
                            : `${selectedMod.name} — ${m.mods.vmEnabledToast}`
                        );
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        selectedMod.enabled
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                          : 'bg-[#1B1D23] border-[#2A2D37] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      {selectedMod.enabled ? m.mods.vmActive : m.mods.vmEnable}
                    </motion.button>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    disabled={installingId === selectedMod.id}
                    onClick={() => performInstallToggle(selectedMod)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-colors ${
                      selectedMod.installed !== false
                        ? 'bg-[#25272E] hover:bg-[#E81C5A] text-white'
                        : 'bg-[#E81C5A] hover:bg-[#F32A67] text-white'
                    }`}
                  >
                    {installingId === selectedMod.id
                      ? m.mods.executing
                      : selectedMod.installed !== false
                        ? m.mods.uninstall
                        : m.mods.install}
                  </motion.button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-[#D1D5DB] leading-relaxed">
                  {selectedMod.description}
                </p>

                {selectedMod.features && selectedMod.features.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#9CA3AF] list-disc pl-5">
                    {selectedMod.features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Технический блок manifest.lua для SixM */}
              <div className="bg-[#0E0F11] border border-[#23262F] rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                  <span className="font-mono">resources/{selectedMod.name}/manifest.lua</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Lua 5.4 ({validateManifestLua(selectedMod.manifestSource).scriptsCount} {m.mods.scriptsUnit})
                  </span>
                </div>
                <pre className="text-xs font-mono text-[#D1D5DB] overflow-x-auto leading-relaxed">
                  <code>{selectedMod.manifestSource}</code>
                </pre>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="mods-library"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {/* Шапка раздела */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <LayoutGrid className="w-5 h-5 text-[#E81C5A] shrink-0" />
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {m.mods.title}
                  </h1>
                </div>
                <p className="text-xs sm:text-sm text-[#9CA3AF]">
                  {m.mods.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setShowAddForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181A1F] border border-[#282B36] hover:border-[#4B5563] text-xs font-semibold text-[#D1D5DB] hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{m.mods.addLuaBtn}</span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  aria-pressed={oneClickMode}
                  onClick={() => {
                    const next = !oneClickMode;
                    setOneClickMode(next);
                    onNotify(
                      'success',
                      m.common.success,
                      next ? m.mods.oneClickOn : m.mods.oneClickOff
                    );
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-extrabold uppercase tracking-wide transition-colors whitespace-nowrap ${
                    oneClickMode
                      ? 'bg-[#E81C5A] border-[#E81C5A] text-white'
                      : 'bg-[#1F2127] border-[#2C2F39] hover:border-[#4B5563] text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{m.mods.oneClickBtn}</span>
                </motion.button>
              </div>
            </div>

            {/* Поиск модов и анимированный выбор категорий */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_210px] gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={m.mods.searchPlaceholder}
                  aria-label={m.mods.searchAria}
                  className="w-full bg-[#181A1F] border border-[#242730] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#6B7280] transition-colors"
                />
              </div>

              <AnimatedSelect
                ariaLabel={m.mods.categoryAria}
                value={selectedCategory}
                options={categoryOptions}
                leftIcon={<Filter className="w-4 h-4 text-[#9CA3AF]" />}
                onChange={(value) => setSelectedCategory(value)}
              />
            </div>

            {/* Форма добавления пользовательского ресурса manifest.lua */}
            <AnimatePresence>
              {showAddForm && (
                <motion.form
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleAddSubmit}
                  className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4"
                >
                  <h2 className="font-display text-base font-bold text-white">
                    {m.mods.addFormTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="mod-name" className="block text-xs text-[#9CA3AF]">
                        {m.mods.resourceNameLabel}
                      </label>
                      <input
                        id="mod-name"
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="leonida-speedometer"
                        className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#E81C5A]/70"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="mod-author" className="block text-xs text-[#9CA3AF]">
                        {m.mods.authorLabel}
                      </label>
                      <input
                        id="mod-author"
                        type="text"
                        value={newAuthor}
                        onChange={(e) => setNewAuthor(e.target.value)}
                        placeholder="LeonidaRunner"
                        className="w-full bg-[#111317] border border-[#282C35] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#E81C5A]/70"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="mod-manifest" className="block text-xs text-[#9CA3AF]">
                      {m.mods.manifestLabel}
                    </label>
                    <textarea
                      id="mod-manifest"
                      rows={4}
                      value={newManifest}
                      onChange={(e) => setNewManifest(e.target.value)}
                      className="w-full bg-[#0E0F11] border border-[#282C35] rounded-xl p-3.5 text-xs font-mono text-[#E5E7EB] focus:outline-none focus:border-[#E81C5A]/70"
                    />
                  </div>

                  {formErrors.length > 0 && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 space-y-1">
                      {formErrors.map((err, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-red-300">
                          <FileWarning className="w-3.5 h-3.5 shrink-0" />
                          <span>{err}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 rounded-xl bg-[#23262F] text-xs text-[#D1D5DB] hover:text-white"
                    >
                      {m.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold"
                    >
                      {m.mods.verifyAndAddBtn}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Секция: Установленные */}
            <section aria-label={m.mods.installedAria} className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#28B446] stroke-[3]" />
                <h2 className="font-display text-sm font-bold text-white">
                  {m.mods.installedSection}
                </h2>
                <div className="h-px bg-[#23262F] flex-1" />
              </div>

              {installedMods.length === 0 ? (
                <div className="bg-[#14161A] border border-dashed border-[#2A2D37] rounded-2xl p-6 text-center space-y-1">
                  <p className="text-xs font-semibold text-white">{m.mods.emptyInstalledTitle}</p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {m.mods.emptyInstalledDesc}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {installedMods.map((mod) => renderModCard(mod, false))}
                </div>
              )}
            </section>

            {/* Секция: Библиотека модов */}
            <section aria-label={m.mods.libraryAria} className="space-y-3.5 pt-1">
              <h2 className="font-display text-sm font-bold text-white">
                {m.mods.librarySection}
              </h2>

              {libraryMods.length === 0 ? (
                <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-6 text-xs text-[#9CA3AF]">
                  {m.mods.allInstalledDesc}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {libraryMods.map((mod) => renderModCard(mod, true))}
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Полноэкранный лайтбокс предпросмотра мода как на 00:30-00:31 в видео */}
      <AnimatePresence>
        {lightboxOpen && selectedMod && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${m.mods.fullscreenPreviewAria}: ${selectedMod.name}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl aspect-[16/9] rounded-2xl border border-white/15 bg-[radial-gradient(circle_at_35%_30%,rgba(232,28,90,0.28),rgba(14,15,18,0.98)_72%)] shadow-2xl flex flex-col items-center justify-center p-8 overflow-hidden"
            >
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label={m.mods.closePreviewAria}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-[#E81C5A] hover:bg-[#F32A67] text-white flex items-center justify-center shadow-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>

              <ModArtwork mod={selectedMod} large />

              <div className="mt-6 text-center max-w-xl space-y-1">
                <div className="text-sm font-semibold text-white">{selectedMod.name}</div>
                <p className="text-xs text-[#9CA3AF]">{selectedMod.description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
