import type { ComponentType } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Boxes,
  Gamepad2,
  Globe,
  LogIn,
  LogOut,
  MessageSquare,
  Newspaper,
  Server,
  Settings,
  ShieldCheck,
  Shirt,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSectionId } from '../types/sixm';
import { LAUNCHER_ASSETS } from '../data/sixmSeedData';
import { SixMpBrandEmblem } from './ServerEmblem';
import { useI18n } from '../i18n/LanguageContext';

interface SidebarProps {
  activeSection: NavSectionId;
  settingsOpen: boolean;
  hostRunning: boolean;
  onSelectSection: (section: NavSectionId) => void;
  onRequestExternalLink: (target: 'forum' | 'discord') => void;
  onOpenSettings: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  accountNickname: string;
  isGuestMode: boolean;
  onOpenAuth: () => void;
}

interface NavItem {
  id: NavSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export function Sidebar({
  activeSection,
  settingsOpen,
  hostRunning,
  onSelectSection,
  onRequestExternalLink,
  onOpenSettings,
  mobileOpen,
  onCloseMobile,
  accountNickname,
  isGuestMode,
  onOpenAuth,
}: SidebarProps) {
  const { m } = useI18n();

  const primaryNav: NavItem[] = [
    { id: 'play', label: m.nav.play, icon: Gamepad2 },
    { id: 'direct-ip', label: m.nav.directIp, icon: Globe },
    { id: 'host', label: m.nav.host, icon: Server },
    { id: 'news', label: m.nav.news, icon: Newspaper },
    { id: 'forum', label: m.nav.forum, icon: MessageSquare },
  ];

  const secondaryNav: NavItem[] = [
    { id: 'topup', label: m.nav.topup, icon: Wallet },
    { id: 'merch', label: m.nav.merch, icon: Shirt },
    { id: 'wiki', label: m.nav.wiki, icon: BookOpen },
  ];

  const handleSelect = (id: NavSectionId) => {
    if (id === 'forum') {
      onCloseMobile();
      onRequestExternalLink('forum');
      return;
    }
    onSelectSection(id);
    onCloseMobile();
  };

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = !settingsOpen && activeSection === item.id;
    return (
      <motion.button
        key={item.id}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={() => handleSelect(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`relative w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap ${
          isActive
            ? 'text-white'
            : 'text-[#9CA3AF] hover:text-white hover:bg-[#191B20]'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="sidebar-active-pill"
            transition={{ type: 'spring', stiffness: 480, damping: 36 }}
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-[#1D161A] border border-[#E81C5A]/75"
          />
        )}
        <span className="relative z-10 flex items-center gap-3 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E81C5A]' : 'text-[#7A808D]'}`} />
          <span className="truncate">{item.label}</span>
        </span>
        {item.id === 'host' && hostRunning && (
          <span
            title={m.nav.hostRunningTitle}
            className="relative z-10 w-2 h-2 rounded-full bg-emerald-400 shrink-0"
          />
        )}
      </motion.button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#131417] border-r border-[#1E2026] px-3.5 py-3 select-none">
      {/* Верхний квадратный постер-карточка */}
      <div className="relative mb-2.5 rounded-xl overflow-hidden border border-[#252830] aspect-square shrink-0 group">
        <img
          src={LAUNCHER_ASSETS.sidebarBadge}
          alt={m.nav.sidebarCoverAlt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center brightness-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11]/90 via-[#0E0F11]/35 to-[#0E0F11]/30 flex flex-col items-center justify-center p-3 text-center">
          <span className="font-display italic font-black text-[28px] tracking-tight text-white leading-none drop-shadow">
            SixMp
          </span>
          <span className="mt-1 text-xs font-semibold tracking-wide text-white/90">
            Launcher
          </span>
        </div>
      </div>

      {/* Активный профиль проекта SixMp с боковой подсветкой */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => handleSelect('play')}
        className="relative flex items-center gap-2.5 px-3 py-2 mb-2.5 rounded-lg bg-[#191B20] border border-[#242730] text-left hover:bg-[#1E2128] transition-colors"
      >
        <span
          aria-hidden="true"
          className="absolute -left-3.5 top-2 bottom-2 w-1 rounded-r-full bg-[#E81C5A]"
        />
        <SixMpBrandEmblem className="w-6 h-6 shrink-0" />
        <span className="text-sm font-semibold text-white tracking-tight truncate">
          SixMp
        </span>
      </motion.button>

      {/* Основная навигация */}
      <nav aria-label={m.nav.mainNavLabel} className="flex-1 flex flex-col justify-between overflow-y-auto pr-0.5">
        <div className="space-y-2.5">
          <div className="space-y-0.5">
            {primaryNav.map(renderNavButton)}
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                onCloseMobile();
                onRequestExternalLink('discord');
              }}
              className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap border text-[#9CA3AF] border-transparent hover:text-white hover:bg-[#191B20]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 shrink-0 text-[#7A808D]"
                aria-hidden="true"
              >
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
              </svg>
              <span>{m.nav.discord}</span>
            </motion.button>
          </div>

          <div className="pt-2.5 border-t border-[#1E2026] space-y-0.5">
            {secondaryNav.map(renderNavButton)}
          </div>
        </div>

        <div className="pt-2.5 mt-2 border-t border-[#1E2026] space-y-0.5">
          {renderNavButton({ id: 'mods', label: m.nav.mods, icon: Boxes })}
          {renderNavButton({ id: 'admin', label: m.nav.admin, icon: ShieldCheck })}

          {/* Настройки открывают модальное окно настроек */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenSettings();
            }}
            className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap border ${
              settingsOpen
                ? 'text-white bg-[#1D161A] border-[#E81C5A]/75'
                : 'text-[#9CA3AF] border-transparent hover:text-white hover:bg-[#191B20]'
            }`}
          >
            <Settings
              className={`w-4 h-4 shrink-0 ${settingsOpen ? 'text-[#E81C5A]' : 'text-[#7A808D]'}`}
            />
            <span>{m.nav.settings}</span>
          </motion.button>

          {/* Переход к окну входа/регистрации SixMp ID */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenAuth();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 mt-0.5 rounded-lg text-[13px] font-medium text-[#9CA3AF] hover:text-white hover:bg-[#191B20] transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {isGuestMode ? (
                <LogIn className="w-4 h-4 text-[#E81C5A] shrink-0" />
              ) : (
                <LogOut className="w-4 h-4 text-[#7A808D] shrink-0" />
              )}
              <span className="truncate">
                {isGuestMode ? m.nav.signInSixMp : accountNickname}
              </span>
            </span>
          </motion.button>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-[238px] shrink-0 h-full">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <button
            type="button"
            aria-label={m.nav.closeMenu}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70"
          />
          <aside className="relative z-50 w-[256px] max-w-[82vw] h-full">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={m.nav.closeNavPanel}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-md bg-[#181A1F]/90 text-[#9CA3AF] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
