import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';

export interface AnimatedSelectOption<T extends string> {
  value: T;
  label: string;
  badge?: ReactNode;
}

interface AnimatedSelectProps<T extends string> {
  id?: string;
  ariaLabel: string;
  value: T;
  options: AnimatedSelectOption<T>[];
  leftIcon?: ReactNode;
  onChange: (value: T) => void;
  buttonClassName?: string;
}

export function AnimatedSelect<T extends string>({
  id,
  ariaLabel,
  value,
  options,
  leftIcon,
  onChange,
  buttonClassName = 'bg-[#181A1F] border-[#242730] py-2.5 text-xs sm:text-sm',
}: AnimatedSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <motion.button
        id={id}
        whileTap={{ scale: 0.99 }}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 text-left font-medium text-white transition-colors focus:outline-none ${
          open ? 'border-[#E81C5A]/70' : 'hover:border-[#3A3F4B]'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>}
          {selected?.badge && <span className="shrink-0 flex items-center">{selected.badge}</span>}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-white' : ''
          }`}
          aria-hidden="true"
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: -6, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.95 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-0 right-0 z-50 mt-1.5 rounded-xl border border-[#2C303A] bg-[#191B20] p-1.5 shadow-2xl overflow-hidden space-y-0.5"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#262932] text-white'
                        : 'text-[#9CA3AF] hover:text-white hover:bg-[#21242C]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {opt.badge && <span className="shrink-0 flex items-center">{opt.badge}</span>}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#E81C5A] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
