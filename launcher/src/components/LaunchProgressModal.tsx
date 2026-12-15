import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n/LanguageContext';

interface LaunchProgressModalProps {
  open: boolean;
  serverName: string;
  serverAddress: string;
  stageLabel: string;
  progressPct: number;
  onCancel: () => void;
}

export function LaunchProgressModal({
  open,
  serverName,
  serverAddress,
  stageLabel,
  progressPct,
  onCancel,
}: LaunchProgressModalProps) {
  const { m } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${m.launch.launchAria} — ${serverName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0D]/72 backdrop-blur-md p-4"
        >
          {/* Центрированная карточка запуска */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[356px] rounded-2xl border border-white/10 bg-[#151215]/95 shadow-2xl overflow-hidden px-7 py-7 text-center"
          >
            {/* Мягкое пульсирующее малиновое свечение */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.65, 1, 0.65], scale: [0.96, 1.05, 0.96] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full bg-[#E81C5A]/18 blur-2xl"
            />

            {/* Фоновый полупрозрачный силуэт эмблемы SixMp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 opacity-[0.07]"
            >
              <svg viewBox="0 0 120 120" className="w-32 h-32 fill-[#E81C5A]">
                <path d="M60 8L108 35V85L60 112L12 85V35L60 8Z" />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-12 h-12 mb-3 flex items-center justify-center"
              >
                <svg viewBox="0 0 48 48" fill="none" className="w-11 h-11" aria-hidden="true">
                  <path d="M24 4L41 14V34L24 44L7 34V14L24 4Z" fill="#E81C5A" />
                  <text
                    x="24"
                    y="30"
                    textAnchor="middle"
                    fill="#151215"
                    fontSize="20"
                    fontWeight="900"
                    fontStyle="italic"
                    fontFamily="Manrope, sans-serif"
                  >
                    6
                  </text>
                </svg>
              </motion.div>

              <h2 className="font-display text-xl font-extrabold tracking-tight text-white">
                {serverName}
              </h2>
              <div className="mt-0.5 text-[11px] font-mono text-[#6B7280]">
                {serverAddress}
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-sm font-medium text-white">{stageLabel}</p>
                <p className="text-sm text-[#D1D5DB]">{m.launch.pleaseWait}</p>
              </div>

              {/* Прогресс-бар с бегущим сегментом */}
              <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-5 mb-5">
                <motion.div
                  className="h-full rounded-full bg-[#E81C5A]"
                  initial={{ width: '8%' }}
                  animate={{ width: `${Math.min(100, Math.max(12, progressPct))}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-40%', '140%'] }}
                  transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={onCancel}
                className="w-full py-3 rounded-xl bg-[#24262B] hover:bg-[#2F3239] text-white font-display text-xs font-extrabold tracking-wider uppercase transition-colors"
              >
                {m.launch.cancelLaunch}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
