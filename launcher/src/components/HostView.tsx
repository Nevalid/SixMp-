import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Play,
  RefreshCw,
  Server,
  Users,
} from 'lucide-react';
import type { HostLobbyState } from '../types/sixm';
import { useI18n } from '../i18n/LanguageContext';

interface HostViewProps {
  hostState: HostLobbyState;
  onToggleHost: () => void;
  onRegenerateCode: () => void;
  onConnectSelf: (address: string) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function HostView({
  hostState,
  onToggleHost,
  onRegenerateCode,
  onConnectSelf,
  onNotify,
}: HostViewProps) {
  const { m } = useI18n();
  const [maskCode, setMaskCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(hostState.lobbyCode);
    } catch {
      // Fallback без блокировки UI
    }
    setCopiedCode(true);
    onNotify('success', m.common.success, `${m.host.toastCodeCopied}: ${hostState.lobbyCode}`);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCopyAddress = async () => {
    const addr = `${hostState.externalIpHint}:${hostState.port}`;
    try {
      await navigator.clipboard.writeText(addr);
    } catch {
      // Fallback без блокировки UI
    }
    setCopiedAddr(true);
    onNotify('success', m.common.success, `${m.host.toastIpCopied}: ${addr}`);
    setTimeout(() => setCopiedAddr(false), 1800);
  };

  return (
    <div className="max-w-4xl space-y-5">
      {/* Заголовок как на 1-м скриншоте-референсе */}
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold text-white">
          {m.host.title}
        </h1>
        <p className="text-sm text-[#9CA3AF] leading-relaxed">
          {m.host.subtitle}
        </p>
      </div>

      {/* Единый блок управления хостом как на 1-м скриншоте */}
      <section
        aria-label={m.host.sectionAria}
        className="bg-[#141519] border border-[#242730] rounded-2xl divide-y divide-[#22242C] overflow-hidden"
      >
        {/* Переключатель запуска сервера на этом ПК */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <label
              htmlFor="host-server-switch"
              className="block font-display text-sm sm:text-[15px] font-bold text-white cursor-pointer"
            >
              {m.host.toggleTitle}
            </label>
            <p className="text-xs text-[#9CA3AF]">
              {m.host.toggleDesc}
            </p>
          </div>

          <motion.button
            id="host-server-switch"
            whileTap={{ scale: 0.92 }}
            type="button"
            role="switch"
            aria-checked={hostState.isRunning}
            aria-label={m.host.toggleTitle}
            onClick={onToggleHost}
            className={`relative w-12 h-6 rounded-full transition-colors shrink-0 ${
              hostState.isRunning ? 'bg-[#E81C5A]' : 'bg-[#2C2F36]'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                hostState.isRunning ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </motion.button>
        </div>

        {/* Блок «Код лобби» */}
        <div className="p-5 space-y-3">
          <div className="space-y-1">
            <h2 className="font-display text-sm sm:text-[15px] font-bold text-white">
              {m.host.lobbyCodeTitle}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              {m.host.lobbyCodeDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="min-w-[180px] bg-[#1E2027] border border-[#2C2F3A] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
              <span
                data-testid="host-lobby-code"
                className={`font-mono text-base font-extrabold tracking-[0.22em] text-white select-all transition-all ${
                  maskCode ? 'blur-[5px]' : ''
                }`}
              >
                {hostState.lobbyCode}
              </span>

              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => setMaskCode((v) => !v)}
                aria-label={maskCode ? m.host.showCodeAria : m.host.hideCodeAria}
                className="text-[#9CA3AF] hover:text-white transition-colors"
              >
                {maskCode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </motion.button>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#22242C] hover:bg-[#2C2F3A] text-xs font-semibold text-white transition-colors"
            >
              {copiedCode ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedCode ? m.common.copied : m.host.copyCodeBtn}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onRegenerateCode}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#181A20] border border-[#292C36] hover:border-[#4B5563] text-xs font-medium text-[#D1D5DB] hover:text-white transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{m.host.newCodeBtn}</span>
            </motion.button>
          </div>
        </div>

        {/* Инструкция «Как запустить онлайн» */}
        <div className="p-5 bg-[#121317]">
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            {m.host.howToTitle}
          </p>
        </div>
      </section>

      {/* Статус активного хост-лобби при запуске */}
      {hostState.isRunning && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          aria-label={m.host.activeHostAria}
          className="bg-[#181A1F] border border-[#2B303C] rounded-2xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Server className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <h3 className="font-display text-sm font-bold text-white">
                    {m.host.runningHeading}
                  </h3>
                </div>
                <p className="text-xs text-[#9CA3AF] font-mono mt-0.5 tabular-nums">
                  {hostState.externalIpHint}:{hostState.port} · {m.host.lobbyCodeInline}{' '}
                  {hostState.lobbyCode}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#23262F] hover:bg-[#2D313D] text-xs font-semibold text-white transition-colors"
              >
                {copiedAddr ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedAddr ? m.host.ipCopiedBtn : m.host.copyIpBtn}</span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => onConnectSelf(`127.0.0.1:${hostState.port}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ECEEF2] hover:bg-white text-[#0E0F11] text-xs font-extrabold transition-colors"
              >
                <Play className="w-3.5 h-3.5" fill="currentColor" />
                <span>{m.host.joinOwnLobbyBtn}</span>
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3">
              <div className="text-[#9CA3AF]">{m.host.playerSlotsLabel}</div>
              <div className="mt-1 flex items-center gap-1.5 font-mono font-bold text-white tabular-nums">
                <Users className="w-3.5 h-3.5 text-[#E81C5A]" />
                <span>
                  {hostState.connectedPlayers.length} / {hostState.maxPlayers}
                </span>
              </div>
            </div>

            <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3">
              <div className="text-[#9CA3AF]">{m.host.worldHostLabel}</div>
              <div className="mt-1 font-mono font-bold text-white truncate">
                {hostState.connectedPlayers[0] ?? m.host.waitingFirstPlayer}
              </div>
            </div>

            <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3">
              <div className="text-[#9CA3AF]">{m.host.portForwardLabel}</div>
              <div className="mt-1 font-mono font-bold text-white tabular-nums">
                {hostState.port}
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
}
