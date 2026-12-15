import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlignLeft,
  Globe,
  LayoutGrid,
  MoreHorizontal,
  Settings,
  X,
} from 'lucide-react';
import type { LauncherSettings, SixMRuntime } from '../types/sixm';
import { AnimatedSelect, type AnimatedSelectOption } from './AnimatedSelect';
import { playUiFeedback } from '../utils/uiSound';
import { useI18n } from '../i18n/LanguageContext';
import {
  MESSAGES,
  pickText,
  resolveLocale,
  translateRegionLabel,
} from '../i18n/translations';

type SettingsTabId = 'general' | 'advanced' | 'mods';

interface SettingsModalProps {
  open: boolean;
  settings: LauncherSettings;
  onClose: () => void;
  onSaveSettings: (next: LauncherSettings) => void;
  onResetSettings: () => void;
  onClearCache: () => void;
  onCheckUpdates: () => void;
  onLogAction: (text: string) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

function FlagRu() {
  return (
    <svg viewBox="0 0 20 20" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
      <clipPath id="ru-circle">
        <circle cx="10" cy="10" r="10" />
      </clipPath>
      <g clipPath="url(#ru-circle)">
        <rect width="20" height="7" y="0" fill="#FFFFFF" />
        <rect width="20" height="7" y="6.6" fill="#0039A6" />
        <rect width="20" height="7" y="13.3" fill="#D52B1E" />
      </g>
    </svg>
  );
}

function FlagEn() {
  return (
    <svg viewBox="0 0 20 20" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
      <clipPath id="en-circle">
        <circle cx="10" cy="10" r="10" />
      </clipPath>
      <g clipPath="url(#en-circle)">
        <rect width="20" height="20" fill="#012169" />
        <path d="M0 0L20 20M20 0L0 20" stroke="#FFF" strokeWidth="3.2" />
        <path d="M10 0V20M0 10H20" stroke="#FFF" strokeWidth="5" />
        <path d="M10 0V20M0 10H20" stroke="#C8102E" strokeWidth="3" />
      </g>
    </svg>
  );
}

function FlagDe() {
  return (
    <svg viewBox="0 0 20 20" className="w-4 h-4 rounded-full shrink-0" aria-hidden="true">
      <clipPath id="de-circle">
        <circle cx="10" cy="10" r="10" />
      </clipPath>
      <g clipPath="url(#de-circle)">
        <rect width="20" height="7" y="0" fill="#111111" />
        <rect width="20" height="7" y="6.6" fill="#DD0000" />
        <rect width="20" height="7" y="13.3" fill="#FFCE00" />
      </g>
    </svg>
  );
}

const REGION_VALUES = ['СНГ', 'Европа (EU)', 'Северная Америка (NA)', 'Азия (AS)'];

const LANGUAGE_OPTIONS: AnimatedSelectOption<string>[] = [
  { value: 'Русский', label: 'Русский', badge: <FlagRu /> },
  { value: 'English', label: 'English', badge: <FlagEn /> },
  { value: 'Deutsch', label: 'Deutsch', badge: <FlagDe /> },
];

const RUNTIME_OPTIONS: AnimatedSelectOption<SixMRuntime>[] = [
  { value: 'native', label: 'Native sixm-client (Rust)' },
  { value: 'larp', label: 'LARP Runtime (Dev Compat)' },
  { value: 'gimzzy', label: 'GIMZZY Branch' },
];

function CrimsonSwitch({
  id,
  checked,
  label,
  onToggle,
}: {
  id: string;
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <motion.button
      id={id}
      whileTap={{ scale: 0.9 }}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-[#E81C5A]' : 'bg-[#2C2F36]'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={`block w-4 h-4 rounded-full bg-white shadow ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </motion.button>
  );
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onSaveSettings,
  onResetSettings,
  onClearCache,
  onCheckUpdates,
  onLogAction,
  onNotify,
}: SettingsModalProps) {
  const { locale, m } = useI18n();
  const [activeTab, setActiveTab] = useState<SettingsTabId>('general');
  const [draft, setDraft] = useState<LauncherSettings>(settings);
  const [editingPathKey, setEditingPathKey] = useState<'gtaLegacyPath' | 'sixmpInstallPath' | null>(null);
  const [pathInput, setPathInput] = useState('');

  useEffect(() => {
    setDraft(settings);
  }, [settings, open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const regionOptions: AnimatedSelectOption<string>[] = REGION_VALUES.map((val) => ({
    value: val,
    label: translateRegionLabel(locale, val),
  }));

  const updateAndSave = (
    patch: Partial<LauncherSettings>,
    toastBuilder?: (nextLocaleMessages: typeof m) => string
  ) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onSaveSettings(next);
    playUiFeedback('click', next.uiVolume, next.disableUiSounds);
    if (toastBuilder) {
      const nextMessages = MESSAGES[resolveLocale(next.language)];
      onNotify('success', nextMessages.common.success, toastBuilder(nextMessages));
    }
  };

  const handleOpenPathEditor = (key: 'gtaLegacyPath' | 'sixmpInstallPath') => {
    playUiFeedback('click', draft.uiVolume, draft.disableUiSounds);
    if (editingPathKey === key) {
      setEditingPathKey(null);
      return;
    }
    setEditingPathKey(key);
    setPathInput(draft[key]);
  };

  const handleSavePathEditor = (e: FormEvent) => {
    e.preventDefault();
    if (!editingPathKey || !pathInput.trim()) {
      onNotify('error', m.common.error, m.settings.toastInvalidPath);
      return;
    }
    const targetLabel =
      editingPathKey === 'gtaLegacyPath' ? 'GTA VI Legacy' : 'SixMp';
    updateAndSave(
      { [editingPathKey]: pathInput.trim() },
      (msgs) => `${targetLabel}: ${msgs.settings.toastPathUpdated}`
    );
    onLogAction(`[sixm-fs] ${targetLabel}: ${pathInput.trim()}`);
    setEditingPathKey(null);
  };

  const handleModsSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.nickname.trim()) {
      onNotify('error', m.common.error, m.settings.toastNeedNickname);
      return;
    }
    if (draft.defaultPort < 1 || draft.defaultPort > 65535) {
      onNotify('error', m.common.error, m.settings.toastInvalidPort);
      return;
    }
    onSaveSettings(draft);
    playUiFeedback('success', draft.uiVolume, draft.disableUiSounds);
    onNotify('success', m.common.success, m.settings.toastModsSaved);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={m.settings.dialogAria}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[920px] h-[640px] max-h-[90vh] bg-[#16171B] border border-[#262830] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl"
          >
            {/* Левая колонка вкладок */}
            <aside className="w-full md:w-[225px] shrink-0 bg-[#131418] border-b md:border-b-0 md:border-r border-[#22242C] p-5 flex flex-col justify-between select-none">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-5 h-5 text-[#E81C5A]" />
                    <span className="font-display text-base font-bold text-white">
                      {m.settings.title}
                    </span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={onClose}
                    aria-label={m.settings.closeAria}
                    className="md:hidden w-8 h-8 rounded-lg bg-[#22242B] border border-[#30333D] flex items-center justify-center text-[#9CA3AF] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </div>

                <nav aria-label={m.settings.navAria} className="flex md:flex-col gap-1.5 overflow-x-auto">
                  {[
                    { id: 'general' as const, label: m.settings.tabGeneral, icon: AlignLeft },
                    { id: 'advanced' as const, label: m.settings.tabAdvanced, icon: MoreHorizontal },
                    { id: 'mods' as const, label: m.settings.tabMods, icon: LayoutGrid },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          playUiFeedback('tab', draft.uiVolume, draft.disableUiSounds);
                        }}
                        className={`relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'text-white'
                            : 'text-[#9CA3AF] hover:text-white hover:bg-[#191B21]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="settings-tab-highlight"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-[#1D1519] border border-[#E81C5A]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`relative z-10 w-4 h-4 shrink-0 ${
                            active ? 'text-[#E81C5A]' : 'text-[#7A808D]'
                          }`}
                        />
                        <span className="relative z-10">{tab.label}</span>
                      </motion.button>
                    );
                  })}
                </nav>
              </div>

              <div className="hidden md:block text-[11px] font-mono text-[#6B7280] pt-4">
                {m.settings.launcherVersion}
              </div>
            </aside>

            {/* Правая область настроек */}
            <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#16171B]">
              <div className="hidden md:flex justify-end px-5 pt-4 pb-1 shrink-0">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={onClose}
                  aria-label={m.settings.closeAria}
                  className="w-8 h-8 rounded-lg bg-[#22242B] border border-[#30333D] hover:border-[#4B5563] flex items-center justify-center text-[#9CA3AF] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 sm:px-8 pb-7 pt-3 md:pt-1">
                <AnimatePresence mode="wait">
                  {activeTab === 'general' && (
                    <motion.div
                      key="tab-general"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-6"
                    >
                      {/* Регион */}
                      <div className="space-y-2">
                        <div>
                          <label
                            htmlFor="settings-region"
                            className="block font-display text-sm font-bold text-white"
                          >
                            {m.settings.regionTitle}
                          </label>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.regionDesc}
                          </p>
                        </div>
                        <AnimatedSelect
                          id="settings-region"
                          ariaLabel={m.settings.regionTitle}
                          value={draft.region}
                          options={regionOptions}
                          leftIcon={<Globe className="w-4 h-4 text-[#E81C5A]" />}
                          buttonClassName="bg-[#1E2026] border-[#2B2E38] py-3 text-sm"
                          onChange={(region) =>
                            updateAndSave(
                              { region },
                              (msgs) => `${msgs.settings.toastRegion} ${translateRegionLabel(resolveLocale(draft.language), region)}`
                            )
                          }
                        />
                      </div>

                      {/* Язык с кастомным выпадающим списком */}
                      <div className="space-y-2">
                        <div>
                          <label
                            htmlFor="settings-language"
                            className="block font-display text-sm font-bold text-white"
                          >
                            {m.settings.languageTitle}
                          </label>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.languageDesc}
                          </p>
                        </div>
                        <AnimatedSelect
                          id="settings-language"
                          ariaLabel={m.settings.languageTitle}
                          value={draft.language}
                          options={LANGUAGE_OPTIONS}
                          buttonClassName="bg-[#1E2026] border-[#2B2E38] py-3 text-sm"
                          onChange={(language) =>
                            updateAndSave(
                              { language },
                              (msgs) => `${msgs.settings.toastLanguage} ${language}`
                            )
                          }
                        />
                      </div>

                      {/* Громкость интерфейса */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                        <div>
                          <label
                            htmlFor="settings-volume"
                            className="block font-display text-sm font-bold text-white"
                          >
                            {m.settings.volumeTitle}
                          </label>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.volumeDesc}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-52 shrink-0">
                          <input
                            id="settings-volume"
                            type="range"
                            min={0}
                            max={100}
                            value={draft.uiVolume}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setDraft((prev) => ({ ...prev, uiVolume: val }));
                            }}
                            onMouseUp={() => updateAndSave({ uiVolume: draft.uiVolume })}
                            onTouchEnd={() => updateAndSave({ uiVolume: draft.uiVolume })}
                            style={{
                              background: `linear-gradient(to right, #E81C5A 0%, #E81C5A ${draft.uiVolume}%, #2D3039 ${draft.uiVolume}%, #2D3039 100%)`,
                            }}
                            className="w-full h-1.5 rounded-full appearance-none accent-[#E81C5A] cursor-pointer"
                          />
                          <span className="w-7 text-right font-mono text-xs font-semibold text-white tabular-nums">
                            {draft.uiVolume}
                          </span>
                        </div>
                      </div>

                      {/* Папка с файлами мультиплеера */}
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <div>
                          <div className="font-display text-sm font-bold text-white">
                            {m.settings.mpFolderTitle}
                          </div>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.mpFolderDesc}
                          </p>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={() => {
                            playUiFeedback('click', draft.uiVolume, draft.disableUiSounds);
                            onLogAction(`[sixm-fs] ${draft.sixmpInstallPath}`);
                            onNotify(
                              'success',
                              m.common.success,
                              `${m.settings.toastFolder} ${draft.sixmpInstallPath}`
                            );
                          }}
                          className="px-4 py-2 rounded-lg bg-[#25272E] hover:bg-[#31343D] text-xs font-extrabold uppercase tracking-wide text-white transition-colors shrink-0"
                        >
                          {m.settings.openBtn}
                        </motion.button>
                      </div>

                      {/* Сворачивать лаунчер после запуска игры */}
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <div>
                          <label
                            htmlFor="switch-minimize"
                            className="block font-display text-sm font-bold text-white cursor-pointer"
                          >
                            {m.settings.minimizeTitle}
                          </label>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.minimizeDesc}
                          </p>
                        </div>

                        <CrimsonSwitch
                          id="switch-minimize"
                          checked={draft.minimizeOnLaunch}
                          label={m.settings.minimizeTitle}
                          onToggle={() =>
                            updateAndSave(
                              { minimizeOnLaunch: !draft.minimizeOnLaunch },
                              (msgs) =>
                                !draft.minimizeOnLaunch
                                  ? msgs.settings.toastMinOn
                                  : msgs.settings.toastMinOff
                            )
                          }
                        />
                      </div>

                      {/* Показывать скрытые сервера */}
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <div>
                          <label
                            htmlFor="switch-hidden-servers"
                            className="block font-display text-sm font-bold text-white cursor-pointer"
                          >
                            {m.settings.hiddenServersTitle}
                          </label>
                          <p className="text-xs text-[#9CA3AF] mt-0.5">
                            {m.settings.hiddenServersDesc}
                          </p>
                        </div>

                        <CrimsonSwitch
                          id="switch-hidden-servers"
                          checked={draft.showHiddenServers}
                          label={m.settings.hiddenServersTitle}
                          onToggle={() =>
                            updateAndSave(
                              { showHiddenServers: !draft.showHiddenServers },
                              (msgs) =>
                                !draft.showHiddenServers
                                  ? msgs.settings.toastHiddenOn
                                  : msgs.settings.toastHiddenOff
                            )
                          }
                        />
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'advanced' && (
                    <motion.div
                      key="tab-advanced"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-4"
                    >
                      {editingPathKey && (
                        <form
                          onSubmit={handleSavePathEditor}
                          className="bg-[#1C1E24] border border-[#E81C5A]/50 rounded-xl p-4 space-y-3"
                        >
                          <div className="text-xs font-bold text-white">
                            {editingPathKey === 'gtaLegacyPath'
                              ? m.settings.gtaPathPrompt
                              : m.settings.sixmpPathPrompt}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={pathInput}
                              onChange={(e) => setPathInput(e.target.value)}
                              className="flex-1 bg-[#111317] border border-[#2C2F3A] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#E81C5A]"
                            />
                            <button
                              type="submit"
                              className="px-3.5 py-2 rounded-lg bg-[#E81C5A] text-white text-xs font-bold"
                            >
                              {m.settings.savePathBtn}
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="divide-y divide-[#22242C]/80">
                        {[
                          {
                            title: m.settings.gtaLegacyTitle,
                            desc: `${m.settings.gtaLegacyDesc} (${draft.gtaLegacyPath})`,
                            btn: m.settings.changeBtn,
                            action: () => handleOpenPathEditor('gtaLegacyPath'),
                          },
                          {
                            title: m.settings.sixmpPathTitle,
                            desc: `${m.settings.sixmpPathDesc} (${draft.sixmpInstallPath})`,
                            btn: m.settings.changeBtn,
                            action: () => handleOpenPathEditor('sixmpInstallPath'),
                          },
                          {
                            title: m.settings.clearBackupsTitle,
                            desc: m.settings.clearBackupsDesc,
                            btn: m.settings.clearBtn,
                            action: () => {
                              playUiFeedback('success', draft.uiVolume, draft.disableUiSounds);
                              onLogAction('[sixm-cleanup] Temporary files and backups deleted');
                              onNotify('success', m.common.success, m.settings.toastBackupsCleared);
                            },
                          },
                          {
                            title: m.settings.clearCacheTitle,
                            desc: `${m.settings.clearCacheDesc} (${draft.cacheSizeMb} ${m.mods.mbUnit})`,
                            btn: m.settings.clearBtn,
                            action: () => {
                              onClearCache();
                              setDraft((prev) => ({ ...prev, cacheSizeMb: 0 }));
                              playUiFeedback('success', draft.uiVolume, draft.disableUiSounds);
                              onNotify('success', m.common.success, m.settings.toastCacheCleared);
                            },
                          },
                        ].map((row) => (
                          <div
                            key={row.title}
                            className="flex items-center justify-between gap-4 py-3.5 first:pt-0"
                          >
                            <div className="min-w-0">
                              <div className="font-display text-sm font-bold text-white">
                                {row.title}
                              </div>
                              <p className="text-xs text-[#9CA3AF] mt-0.5 truncate">
                                {row.desc}
                              </p>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={row.action}
                              className="px-4 py-2 rounded-lg bg-[#25272E] hover:bg-[#31343D] text-xs font-extrabold uppercase tracking-wide text-white transition-colors shrink-0"
                            >
                              {row.btn}
                            </motion.button>
                          </div>
                        ))}

                        {/* Отключить звуки интерфейса */}
                        <div className="flex items-center justify-between gap-4 py-3.5">
                          <div>
                            <label
                              htmlFor="switch-mute-ui"
                              className="block font-display text-sm font-bold text-white cursor-pointer"
                            >
                              {m.settings.muteUiTitle}
                            </label>
                            <p className="text-xs text-[#9CA3AF] mt-0.5">
                              {m.settings.muteUiDesc}
                            </p>
                          </div>

                          <CrimsonSwitch
                            id="switch-mute-ui"
                            checked={Boolean(draft.disableUiSounds)}
                            label={m.settings.muteUiTitle}
                            onToggle={() =>
                              updateAndSave(
                                { disableUiSounds: !draft.disableUiSounds },
                                (msgs) =>
                                  !draft.disableUiSounds
                                    ? msgs.settings.toastSoundsMuted
                                    : msgs.settings.toastSoundsEnabled
                              )
                            }
                          />
                        </div>

                        {[
                          {
                            title: pickText(locale, 'Обновление лаунчера', 'Launcher updates', 'Launcher-Updates'),
                            desc: pickText(locale, 'Проверить GitHub Releases и автоматически загрузить новую версию.', 'Check GitHub Releases and automatically download a newer version.', 'GitHub Releases prüfen und eine neue Version automatisch herunterladen.'),
                            btn: pickText(locale, 'Проверить', 'Check', 'Prüfen'),
                            action: onCheckUpdates,
                          },
                          {
                            title: m.settings.fixAclTitle,
                            desc: m.settings.fixAclDesc,
                            btn: m.settings.fixBtn,
                            action: () => {
                              playUiFeedback('success', draft.uiVolume, draft.disableUiSounds);
                              onLogAction('[sixm-fs] Binary ACL permissions restored');
                              onNotify('success', m.common.success, m.settings.toastAclFixed);
                            },
                          },
                          {
                            title: m.settings.verifyFilesTitle,
                            desc: m.settings.verifyFilesDesc,
                            btn: m.settings.verifyBtn,
                            action: () => {
                              onNotify(
                                'error',
                                m.common.error,
                                pickText(locale, 'Проверка файлов пока недоступна.', 'File verification is not available yet.', 'Dateiprüfung ist noch nicht verfügbar.')
                              );
                            },
                          },
                          {
                            title: m.settings.reinstallDxTitle,
                            desc: m.settings.reinstallDxDesc,
                            btn: m.settings.installBtn,
                            action: () => {
                              playUiFeedback('success', draft.uiVolume, draft.disableUiSounds);
                              onLogAction('[sixm-deps] DirectX Runtime verified');
                              onNotify('success', m.common.success, m.settings.toastDxInstalled);
                            },
                          },
                          {
                            title: m.settings.deleteProjectTitle,
                            desc: m.settings.deleteProjectDesc,
                            btn: m.settings.deleteBtn,
                            action: () => {
                              onNotify('error', m.common.error, m.settings.toastStopActiveSession);
                            },
                          },
                        ].map((row) => (
                          <div
                            key={row.title}
                            className="flex items-center justify-between gap-4 py-3.5"
                          >
                            <div className="min-w-0">
                              <div className="font-display text-sm font-bold text-white">
                                {row.title}
                              </div>
                              <p className="text-xs text-[#9CA3AF] mt-0.5 truncate">
                                {row.desc}
                              </p>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={row.action}
                              className="px-4 py-2 rounded-lg bg-[#25272E] hover:bg-[#31343D] text-xs font-extrabold uppercase tracking-wide text-white transition-colors shrink-0"
                            >
                              {row.btn}
                            </motion.button>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'mods' && (
                    <motion.form
                      key="tab-mods"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      onSubmit={handleModsSubmit}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="cfg-nick" className="block text-xs font-medium text-[#9CA3AF]">
                            {m.settings.nicknameLabel}
                          </label>
                          <input
                            id="cfg-nick"
                            type="text"
                            value={draft.nickname}
                            onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
                            className="w-full bg-[#1E2026] border border-[#2B2E38] focus:border-[#E81C5A] focus:outline-none rounded-xl px-3.5 py-2.5 text-sm text-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="cfg-runtime" className="block text-xs font-medium text-[#9CA3AF]">
                            {m.settings.runtimeLabel}
                          </label>
                          <AnimatedSelect
                            id="cfg-runtime"
                            ariaLabel={m.settings.runtimeLabel}
                            value={draft.activeRuntime}
                            options={RUNTIME_OPTIONS}
                            buttonClassName="bg-[#1E2026] border-[#2B2E38] py-2.5 text-sm"
                            onChange={(activeRuntime) =>
                              setDraft({ ...draft, activeRuntime })
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2 space-y-1.5">
                          <label htmlFor="cfg-master" className="block text-xs font-medium text-[#9CA3AF]">
                            {m.settings.masterUrlLabel}
                          </label>
                          <input
                            id="cfg-master"
                            type="text"
                            value={draft.masterListUrl}
                            onChange={(e) => setDraft({ ...draft, masterListUrl: e.target.value })}
                            className="w-full bg-[#1E2026] border border-[#2B2E38] focus:border-[#E81C5A] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs font-mono text-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="cfg-port" className="block text-xs font-medium text-[#9CA3AF]">
                            {m.settings.defaultPortLabel}
                          </label>
                          <input
                            id="cfg-port"
                            type="number"
                            value={draft.defaultPort}
                            onChange={(e) =>
                              setDraft({ ...draft, defaultPort: Number(e.target.value) || 30120 })
                            }
                            className="w-full bg-[#1E2026] border border-[#2B2E38] focus:border-[#E81C5A] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs font-mono text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="cfg-args" className="block text-xs font-medium text-[#9CA3AF]">
                          {m.settings.cliArgsLabel}
                        </label>
                        <input
                          id="cfg-args"
                          type="text"
                          value={draft.launchArgs}
                          onChange={(e) => setDraft({ ...draft, launchArgs: e.target.value })}
                          className="w-full bg-[#1E2026] border border-[#2B2E38] focus:border-[#E81C5A] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs font-mono text-white"
                        />
                      </div>

                      <div className="space-y-4 pt-2 border-t border-[#22242C]">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="font-display text-sm font-bold text-white">
                              {m.settings.discordRpcTitle}
                            </div>
                            <p className="text-xs text-[#9CA3AF]">
                              {m.settings.discordRpcDesc}
                            </p>
                          </div>
                          <CrimsonSwitch
                            id="switch-discord-rpc"
                            checked={draft.enableDiscordRpc}
                            label={m.settings.discordRpcTitle}
                            onToggle={() =>
                              setDraft((prev) => ({
                                ...prev,
                                enableDiscordRpc: !prev.enableDiscordRpc,
                              }))
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="font-display text-sm font-bold text-white">
                              {m.settings.f8ConsoleTitle}
                            </div>
                            <p className="text-xs text-[#9CA3AF]">
                              {m.settings.f8ConsoleDesc}
                            </p>
                          </div>
                          <CrimsonSwitch
                            id="switch-f8-console"
                            checked={draft.enableF8Console}
                            label={m.settings.f8ConsoleTitle}
                            onToggle={() =>
                              setDraft((prev) => ({
                                ...prev,
                                enableF8Console: !prev.enableF8Console,
                              }))
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="font-display text-sm font-bold text-white">
                              {m.settings.autoProbeTitle}
                            </div>
                            <p className="text-xs text-[#9CA3AF]">
                              {m.settings.autoProbeDesc}
                            </p>
                          </div>
                          <CrimsonSwitch
                            id="switch-probe-json"
                            checked={draft.autoProbeInfoJson}
                            label={m.settings.autoProbeTitle}
                            onToggle={() =>
                              setDraft((prev) => ({
                                ...prev,
                                autoProbeInfoJson: !prev.autoProbeInfoJson,
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#22242C]">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => {
                            onResetSettings();
                            onNotify('success', m.common.success, m.settings.toastResetDone);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#22242B] hover:bg-[#2C2F38] text-xs font-semibold text-[#D1D5DB] hover:text-white transition-colors"
                        >
                          {m.common.reset}
                        </motion.button>

                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="submit"
                          className="px-5 py-2.5 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold uppercase tracking-wide transition-colors"
                        >
                          {m.settings.saveSettingsBtn}
                        </motion.button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
