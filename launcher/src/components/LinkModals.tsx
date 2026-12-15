import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { normalizeExternalUrl } from '../utils/sixmLogic';
import { useI18n } from '../i18n/LanguageContext';

interface ExternalLinkConfirmModalProps {
  open: boolean;
  label: string;
  url: string;
  onConfirm: () => void;
  onCancel: () => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function ExternalLinkConfirmModal({
  open,
  label,
  url,
  onConfirm,
  onCancel,
  onNotify,
}: ExternalLinkConfirmModalProps) {
  const { m } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback без блокировки UI
    }
    setCopied(true);
    onNotify('success', m.common.success, `${m.links.linkCopiedToast} (${label})`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          role="dialog"
          aria-modal="true"
          aria-label={m.links.confirmTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[460px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Верхняя черная плашка с вопросом и полем ссылки */}
            <div className="bg-[#0B0C0E] border border-[#1E2026] rounded-2xl px-6 py-5 shadow-2xl space-y-4">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white text-center leading-snug">
                {m.links.confirmTitle}
              </h2>

              <div className="bg-[#181A1F] border border-[#242730] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-white truncate select-all">
                  {url}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={m.links.copyLinkAria}
                  className="p-1 rounded-md text-[#9CA3AF] hover:text-white transition-colors shrink-0"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Две отдельные кнопки: Перейти (зеленый hover) и Отмена (красный hover) */}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onConfirm}
                className="flex items-center justify-center py-3.5 px-5 rounded-xl bg-[#0B0C0E] border border-[#1E2026] hover:bg-[#00EC14] hover:border-[#00EC14] text-white font-display text-sm sm:text-base font-extrabold transition-colors duration-150 shadow-xl"
              >
                {m.links.goBtn}
              </a>

              <button
                type="button"
                onClick={onCancel}
                className="flex items-center justify-center py-3.5 px-5 rounded-xl bg-[#0B0C0E] border border-[#1E2026] hover:bg-[#FF0000] hover:border-[#FF0000] text-white font-display text-sm sm:text-base font-extrabold transition-colors duration-150 shadow-xl cursor-pointer"
              >
                {m.links.cancelBtn}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface EditLinkModalProps {
  open: boolean;
  targetLabel: string;
  initialUrl: string;
  onSubmit: (nextUrl: string) => void;
  onCancel: () => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function EditLinkModal({
  open,
  targetLabel,
  initialUrl,
  onSubmit,
  onCancel,
  onNotify,
}: EditLinkModalProps) {
  const { locale, m } = useI18n();
  const [draftUrl, setDraftUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraftUrl(initialUrl);
      setError(null);
    }
  }, [open, initialUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = normalizeExternalUrl(draftUrl);
    if (!res.valid) {
      const msg = locale === 'ru' ? res.error ?? m.links.invalidUrl : m.links.invalidUrl;
      setError(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    setError(null);
    onSubmit(res.normalized);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${m.links.editTitle}: ${targetLabel}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={onCancel}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            className="w-full max-w-[460px]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Черная плашка редактирования ссылки (скриншоты 4-6) */}
            <div className="bg-[#0B0C0E] border border-[#1E2026] rounded-2xl px-6 py-5 shadow-2xl space-y-4">
              <div className="text-center space-y-1">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {m.links.editTitle}
                </h2>
                <p className="text-[11px] font-medium text-[#6B7280]">
                  {m.links.sectionLabel} {targetLabel}
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={draftUrl}
                  onChange={(e) => {
                    setDraftUrl(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={m.links.urlPlaceholder}
                  aria-label={m.links.urlPlaceholder}
                  autoFocus
                  className="w-full bg-[#181A1F] border border-[#242730] focus:border-[#3B404E] focus:outline-none rounded-xl px-4 py-2.5 text-sm font-bold text-white placeholder:text-[#6B7280] text-center transition-colors"
                />
                {error && (
                  <p role="alert" className="text-xs text-[#FB7185] text-center">
                    {error}
                  </p>
                )}
              </div>
            </div>

            {/* Две отдельные кнопки: Изменить (зеленый hover) и Отмена (красный hover) */}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <button
                type="submit"
                className="flex items-center justify-center py-3.5 px-5 rounded-xl bg-[#0B0C0E] border border-[#1E2026] hover:bg-[#00EC14] hover:border-[#00EC14] text-white font-display text-sm sm:text-base font-extrabold transition-colors duration-150 shadow-xl cursor-pointer"
              >
                {m.links.submitEditBtn}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="flex items-center justify-center py-3.5 px-5 rounded-xl bg-[#0B0C0E] border border-[#1E2026] hover:bg-[#FF0000] hover:border-[#FF0000] text-white font-display text-sm sm:text-base font-extrabold transition-colors duration-150 shadow-xl cursor-pointer"
              >
                {m.links.cancelBtn}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
