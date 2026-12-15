import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';
import { pickText } from '../i18n/translations';

export interface NotificationItem {
  id: string;
  type: 'success' | 'error';
  title: string;
  subtitle?: string;
}

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}

export function NotificationCenter({
  notifications,
  onDismiss,
}: NotificationCenterProps) {
  const { locale } = useI18n();
  return (
    <div
      aria-live="polite"
      aria-label={pickText(
        locale,
        'Уведомления лаунчера',
        'Launcher notifications',
        'Launcher-Benachrichtigungen'
      )}
      className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 pointer-events-none max-w-[340px] w-full items-end"
    >
      <AnimatePresence initial={false}>
        {notifications.map((item) => {
          const isSuccess = item.type === 'success';
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className="pointer-events-auto min-w-[220px] max-w-full bg-[#36393D]/95 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 shadow-2xl flex items-center gap-3"
            >
              {/* Круглая иконка как на 2-м и 3-м скриншотах */}
              <span
                aria-hidden="true"
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  isSuccess ? 'bg-[#28B446]' : 'bg-[#E51D2E]'
                }`}
              >
                {isSuccess ? (
                  <Check className="w-4 h-4 text-white stroke-[3]" />
                ) : (
                  <X className="w-4 h-4 text-white stroke-[3]" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] font-bold text-white leading-tight">
                  {item.title}
                </div>
                {item.subtitle && (
                  <div className="text-[11px] text-[#D1D5DB] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(item.id)}
                aria-label={pickText(
                  locale,
                  'Скрыть уведомление',
                  'Dismiss notification',
                  'Benachrichtigung ausblenden'
                )}
                className="p-1 rounded-md text-white/40 hover:text-white transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
