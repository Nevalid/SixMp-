import { motion } from 'motion/react';
import { Menu, Minus, Square, Terminal, X } from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';

interface WindowTitleBarProps {
  version: string;
  activeServerAddress: string | null;
  isMaximized: boolean;
  onToggleMaximize: () => void;
  onMinimize: () => void;
  onRequestClose: () => void;
  onOpenConsole: () => void;
  onToggleMobileMenu: () => void;
}

export function WindowTitleBar({
  version,
  activeServerAddress,
  isMaximized,
  onToggleMaximize,
  onMinimize,
  onRequestClose,
  onOpenConsole,
  onToggleMobileMenu,
}: WindowTitleBarProps) {
  const { m } = useI18n();

  return (
    <header className="h-10 shrink-0 bg-[#0E0F11] border-b border-[#1E2026] px-3 sm:px-4 flex items-center justify-between select-none">
      <div className="flex items-center gap-2 min-w-0">
        <motion.button
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={m.titleBar.openNavMenu}
          className="md:hidden p-1.5 rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#181A1F] transition-colors"
        >
          <Menu className="w-4 h-4" />
        </motion.button>

        {activeServerAddress && (
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#9CA3AF] truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate font-mono">
              sixm-client: {activeServerAddress}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onOpenConsole}
          title={m.titleBar.openF8Title}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#9CA3AF] hover:text-white hover:bg-[#181A1F] border border-transparent hover:border-[#262932] transition-colors whitespace-nowrap shrink-0"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{m.titleBar.f8Console}</span>
        </motion.button>

        <span className="text-xs font-mono text-[#6B7280] px-2 tabular-nums whitespace-nowrap shrink-0">
          v. {version}
        </span>

        <div className="flex items-center gap-0.5 ml-1">
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={onMinimize}
            aria-label={m.titleBar.minimize}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#181A1F] transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={onToggleMaximize}
            aria-label={isMaximized ? m.titleBar.restore : m.titleBar.maximize}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#181A1F] transition-colors"
          >
            <Square className="w-3 h-3" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={onRequestClose}
            aria-label={m.titleBar.closeLauncher}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#9CA3AF] hover:text-red-300 hover:bg-red-500/20 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
