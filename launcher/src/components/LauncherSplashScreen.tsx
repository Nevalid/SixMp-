import { AnimatePresence, motion } from 'motion/react';
import type { LauncherBootPhase } from '../types/sixm';
import { useI18n } from '../i18n/LanguageContext';

interface LauncherSplashScreenProps {
  phase: Exclude<LauncherBootPhase, 'ready'>;
  downloadedMb: number;
  totalMb: number;
  speedMbPerSec: number;
  onSkip: () => void;
}

export function LauncherSplashScreen({
  phase,
  downloadedMb,
  totalMb,
  speedMbPerSec,
  onSkip,
}: LauncherSplashScreenProps) {
  const { m } = useI18n();
  const progressPct = Math.min(100, Math.max(0, (downloadedMb / totalMb) * 100));

  // Фаза 00:04: плашка «Загрузка информации» поверх размытого окна лаунчера
  if (phase === 'loading-info') {
    return (
      <motion.div
        role="status"
        aria-live="polite"
        aria-label={m.splash.loadingInfoAria}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 flex items-end justify-center pb-14 bg-[#090A0D]/55 backdrop-blur-sm pointer-events-auto"
      >
        <motion.button
          type="button"
          onClick={onSkip}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-[#15161B]/95 border border-white/10 shadow-2xl"
        >
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-[2.5px] border-white/15 border-t-[#E81C5A] border-r-[#E81C5A] animate-spin shrink-0"
          />
          <span className="font-display text-sm sm:text-base font-semibold text-white tracking-tight">
            {m.splash.loadingInfo}
          </span>
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={
        phase === 'checking'
          ? m.splash.checkingAria
          : m.splash.updatingAria
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 bg-[#090A0C] flex items-center justify-center p-4"
    >
      {/* Карточка загрузки и обновления лаунчера */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -6 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[440px] aspect-[440/530] rounded-2xl overflow-hidden border border-white/10 bg-[#140F12] shadow-2xl select-none flex flex-col justify-between"
      >
        <img
          src="/assets/aistudio/image_4cfc52d6.png"
          alt="SixMp Launcher Artwork"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[22%] bg-[#170E13]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[22%] h-10 bg-gradient-to-b from-[#170E13] to-transparent"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[21%] h-14 bg-gradient-to-t from-[#120D10] to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[21%] bg-[#120D10]"
        />

        {/* Верхняя зона: логотип SixMp + малиновый бейдж Launcher */}
        <div className="relative z-10 pt-8 px-6 flex items-center justify-center gap-3">
          <div className="relative font-display italic font-black text-[34px] sm:text-[38px] tracking-tight text-white leading-none">
            <span>SixMp</span>
            {phase === 'updating' && (
              <span
                aria-hidden="true"
                className="absolute top-[2px] left-[45px] w-2 h-2 rounded-full bg-[#E81C5A]"
              />
            )}
          </div>
          <span className="px-4 py-1.5 rounded-xl bg-[#E81C5A] font-display italic font-extrabold text-[22px] sm:text-[24px] text-white leading-none shadow-md">
            Launcher
          </span>
        </div>

        {/* Нижняя зона: проверка обновлений или прогресс-бар */}
        <div className="relative z-10 px-6 pb-5 pt-6">
          <AnimatePresence mode="wait">
            {phase === 'checking' ? (
              <motion.div
                key="checking"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="flex items-center justify-center gap-3 pb-3"
              >
                <div
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full border-[3px] border-white/15 border-t-[#E81C5A] border-r-[#E81C5A] animate-spin"
                />
                <span className="font-display text-lg sm:text-[19px] font-semibold text-white tracking-tight">
                  {m.splash.checkingUpdates}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="updating"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="space-y-3"
              >
                <div className="text-center font-display text-lg sm:text-[19px] font-semibold text-white tracking-tight">
                  {m.splash.updatingLauncher}
                </div>

                <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E81C5A] transition-[width] duration-150 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs sm:text-[13px] font-semibold text-[#D1D5DB] tabular-nums">
                  <span>
                    {downloadedMb.toFixed(0)} MB {m.splash.mbOf} {totalMb} MB
                  </span>
                  <span>{speedMbPerSec.toFixed(2)} MB/s</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={onSkip}
              className="text-[11px] font-medium text-white/45 hover:text-white/85 transition-colors"
            >
              {m.splash.skipToLauncher}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
