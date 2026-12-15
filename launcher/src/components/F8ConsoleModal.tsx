import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Terminal, Trash2, X } from 'lucide-react';
import type { ConsoleLogEntry } from '../types/sixm';
import { useI18n } from '../i18n/LanguageContext';

interface F8ConsoleModalProps {
  open: boolean;
  logs: ConsoleLogEntry[];
  activeServerAddress: string | null;
  onClose: () => void;
  onExecuteCommand: (command: string) => void;
  onClearLogs: () => void;
}

export function F8ConsoleModal({
  open,
  logs,
  activeServerAddress,
  onClose,
  onExecuteCommand,
  onClearLogs,
}: F8ConsoleModalProps) {
  const { m } = useI18n();
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([
    'connect 127.0.0.1:30120',
    'status',
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryIndex(-1);
    onExecuteCommand(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getLevelColor = (level: ConsoleLogEntry['level']) => {
    switch (level) {
      case 'error':
        return 'text-red-400';
      case 'warn':
        return 'text-amber-300';
      case 'net':
        return 'text-sky-300';
      case 'cmd':
        return 'text-white font-semibold';
      default:
        return 'text-[#D1D5DB]';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.f8.dialogAria}
      className="fixed inset-x-0 top-10 z-50 mx-auto max-w-4xl px-3 sm:px-6"
    >
      <div className="bg-[#0B0C0E]/95 backdrop-blur-md border border-[#2C303A] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[68vh]">
        {/* Заголовок консоли */}
        <div className="px-4 py-2.5 bg-[#13151A] border-b border-[#22252E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-white font-mono">
            <Terminal className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span>SixM F8 Console</span>
            <span className="text-[#6B7280]">·</span>
            <span className="text-[#9CA3AF]">
              {activeServerAddress
                ? `${m.f8.serverPrefix} ${activeServerAddress}`
                : m.f8.waitingConnection}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearLogs}
              aria-label={m.f8.clearAria}
              className="p-1.5 rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#1E2129] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={m.f8.closeAria}
              className="p-1.5 rounded-md text-[#9CA3AF] hover:text-white hover:bg-[#1E2129] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Поток логов */}
        <div
          className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1.5"
          data-testid="f8-console-log"
        >
          {logs.map((entry) => (
            <div key={entry.id} className="leading-relaxed break-words">
              <span className="text-[#6B7280] mr-2 tabular-nums">[{entry.timestamp}]</span>
              <span className={getLevelColor(entry.level)}>{entry.text}</span>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Быстрые команды и строка ввода */}
        <div className="border-t border-[#22252E] bg-[#121418] p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            <span className="text-[#6B7280] mr-1">{m.f8.hintsLabel}</span>
            {['connect 127.0.0.1:30120', 'status', 'resmon', 'runtime larp', 'help'].map(
              (cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => setInput(cmd)}
                  className="px-2 py-0.5 rounded bg-[#1B1E26] hover:bg-[#252934] text-[#D1D5DB] transition-colors"
                >
                  {cmd}
                </button>
              )
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#9CA3AF] pl-1">{'>'}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={m.f8.inputPlaceholder}
              aria-label={m.f8.inputAria}
              className="flex-1 bg-transparent text-xs font-mono text-white placeholder:text-[#6B7280] focus:outline-none py-1.5"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-md bg-[#E5E7EB] hover:bg-white text-[#0E0F11] text-xs font-bold transition-colors"
            >
              {m.f8.executeBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
