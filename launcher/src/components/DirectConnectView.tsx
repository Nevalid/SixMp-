import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Clock,
  Cpu,
  Globe,
  Play,
  RefreshCw,
  Server,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  IpHistoryEntry,
  SixMPlayerEntry,
  SixMRuntime,
  SixMServerInfoPayload,
} from '../types/sixm';
import { parseServerAddress } from '../utils/sixmLogic';
import { useI18n } from '../i18n/LanguageContext';
import { pickText } from '../i18n/translations';

interface DirectConnectViewProps {
  defaultPort: number;
  activeRuntime: SixMRuntime;
  history: IpHistoryEntry[];
  onConnectAddress: (address: string, serverName?: string) => void;
  onRemoveHistory: (id: string) => void;
  onClearHistory: () => void;
  onLogMessage: (level: 'info' | 'warn' | 'error' | 'net', text: string) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

interface ProbeResponse {
  ok: boolean;
  source?: string;
  address?: string;
  error?: string;
  info?: SixMServerInfoPayload;
  playersList?: SixMPlayerEntry[];
}

export function DirectConnectView({
  defaultPort,
  activeRuntime,
  history,
  onConnectAddress,
  onRemoveHistory,
  onClearHistory,
  onLogMessage,
  onNotify,
}: DirectConnectViewProps) {
  const { locale, m } = useI18n();
  const [addressInput, setAddressInput] = useState(`127.0.0.1:${defaultPort}`);
  const [lobbyCode, setLobbyCode] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isProbing, setIsProbing] = useState(false);
  const [probeResult, setProbeResult] = useState<ProbeResponse | null>(null);

  const handleProbe = async (targetRaw?: string) => {
    const raw = targetRaw ?? addressInput;
    const parsed = parseServerAddress(raw, defaultPort);
    if (!parsed.valid) {
      const msg =
        locale === 'ru'
          ? parsed.error ?? m.directIp.errInvalidAddress
          : m.directIp.errInvalidAddress;
      setValidationError(msg);
      setProbeResult(null);
      onNotify('error', m.common.error, msg);
      return;
    }

    setValidationError(null);
    setAddressInput(parsed.normalized);
    setIsProbing(true);
    onLogMessage('net', `[probe] HTTP GET http://${parsed.normalized}/info.json ...`);

    try {
      const resp = await fetch(
        `/api/sixm/probe?address=${encodeURIComponent(parsed.normalized)}`
      );
      const data = (await resp.json()) as ProbeResponse;
      setProbeResult(data);
      if (data.ok && data.info) {
        onLogMessage(
          'info',
          `[probe] Ответ от ${parsed.normalized}: "${data.info.vars.sv_projectName}" (${data.info.players}/${data.info.maxPlayers} игроков)`
        );
        onNotify(
          'success',
          m.common.success,
          `${data.info.vars.sv_projectName} (${data.info.players}/${data.info.maxPlayers})`
        );
      } else {
        const err = data.error ?? m.directIp.errServerUnavailable;
        onLogMessage('warn', `[probe] ${err}`);
        onNotify('error', m.common.error, err);
      }
    } catch {
      const errResp: ProbeResponse = {
        ok: false,
        address: parsed.normalized,
        error: m.directIp.errProbeFailed,
      };
      setProbeResult(errResp);
      onLogMessage('error', `[probe] Не удалось опросить ${parsed.normalized}`);
      onNotify('error', m.common.error, m.directIp.errProbeFailed);
    } finally {
      setIsProbing(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseServerAddress(addressInput, defaultPort);
    if (!parsed.valid) {
      const msg =
        locale === 'ru'
          ? parsed.error ?? m.directIp.errInvalidAddress
          : m.directIp.errInvalidAddress;
      setValidationError(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    const cleanCode = lobbyCode.trim().toUpperCase();
    if (cleanCode && !/^[A-Z0-9]{6}$/.test(cleanCode)) {
      const msg = m.directIp.errLobbyCode;
      setValidationError(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    setValidationError(null);
    setAddressInput(parsed.normalized);
    if (cleanCode) {
      onLogMessage('net', `[sixm-host] Передан код лобби: ${cleanCode}`);
    }
    const lobbyPrefix = pickText(locale, 'Лобби', 'Lobby', 'Lobby');
    const serverTitle = probeResult?.ok
      ? probeResult.info?.vars.sv_projectName
      : cleanCode
        ? `${lobbyPrefix} ${cleanCode}`
        : undefined;
    onConnectAddress(parsed.normalized, serverTitle);
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Шапка раздела */}
      <div className="bg-gradient-to-r from-[#181A1F] via-[#1B181C] to-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#E81C5A]/15 border border-[#E81C5A]/30 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-[#E81C5A]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {m.directIp.title}
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              {m.directIp.subtitlePrefix} ({m.directIp.subtitlePort}{' '}
              <span className="font-mono text-white">{defaultPort}</span>).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#121317] border border-[#242730] text-xs font-mono text-[#D1D5DB]">
          <Cpu className="w-3.5 h-3.5 text-[#E81C5A]" />
          <span>
            {m.directIp.profileLabel} {activeRuntime.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Форма ввода IP */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4"
      >
        <div className="space-y-2">
          <label
            htmlFor="sixm-ip-input"
            className="block text-xs font-semibold uppercase tracking-wide text-[#9CA3AF]"
          >
            {m.directIp.inputLabel}
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="sixm-ip-input"
              type="text"
              value={addressInput}
              onChange={(e) => {
                setAddressInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={`127.0.0.1:${defaultPort}`}
              className="flex-1 bg-[#111317] border border-[#282C35] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder:text-[#6B7280] transition-colors"
            />
            <input
              id="sixm-lobby-code"
              type="text"
              maxLength={6}
              value={lobbyCode}
              onChange={(e) => {
                setLobbyCode(e.target.value.toUpperCase());
                if (validationError) setValidationError(null);
              }}
              placeholder={m.directIp.lobbyCodePlaceholder}
              aria-label={m.directIp.lobbyCodeAria}
              className="w-full sm:w-36 bg-[#111317] border border-[#282C35] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase tracking-widest text-white placeholder:text-[#6B7280] placeholder:tracking-normal transition-colors"
            />
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => handleProbe()}
              disabled={isProbing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#23262F] hover:bg-[#2C303B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProbing ? 'animate-spin' : ''}`} />
              <span>{m.directIp.probeBtn}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.96 }}
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E81C5A] hover:bg-[#F32A67] text-white text-xs font-extrabold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 shadow-lg shadow-[#E81C5A]/20"
            >
              <Play className="w-3.5 h-3.5" fill="currentColor" />
              <span>{m.directIp.connectBtn}</span>
            </motion.button>
          </div>

          {validationError && (
            <p role="alert" className="text-xs text-[#FB7185]">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#9CA3AF]">
          <span>{m.directIp.quickNodes}</span>
          {[
            { addr: '127.0.0.1:30120', tag: 'Local Dev' },
            { addr: 'play.sixm.win:30120', tag: 'Leonida RP' },
            { addr: 'freeroam.sixm.win:30120', tag: 'Vice Freeroam' },
          ].map((preset) => (
            <motion.button
              key={preset.addr}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                setAddressInput(preset.addr);
                handleProbe(preset.addr);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#121418] border border-[#262932] hover:border-[#4B5563] font-mono text-xs text-[#D1D5DB] hover:text-white transition-colors"
            >
              {preset.addr} · {preset.tag}
            </motion.button>
          ))}
        </div>
      </form>

      {/* Результат опроса /info.json и /players.json */}
      {probeResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5"
        >
          {probeResult.ok && probeResult.info ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h2 className="font-display text-lg font-bold text-white">
                      {probeResult.info.vars.sv_projectName}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {probeResult.info.vars.sv_projectDesc || 'SixM Server'}
                  </p>
                </div>

                <div className="text-right font-mono text-xs text-[#D1D5DB] tabular-nums space-y-0.5">
                  <div className="text-white font-semibold">{probeResult.address}</div>
                  <div className="text-[#9CA3AF]">
                    {m.directIp.playersLabel} {probeResult.info.players} / {probeResult.info.maxPlayers}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3.5">
                  <div className="text-[#6B7280] mb-1">{m.directIp.engineVersion}</div>
                  <div className="font-mono text-white font-medium">{probeResult.info.server}</div>
                </div>
                <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3.5">
                  <div className="text-[#6B7280] mb-1">{m.directIp.scripting}</div>
                  <div className="font-mono text-white font-medium">
                    {probeResult.info.vars.sixm_luaVersion || 'Lua 5.4'}
                  </div>
                </div>
                <div className="bg-[#121418] border border-[#23262F] rounded-xl p-3.5">
                  <div className="text-[#6B7280] mb-1">{m.directIp.resourcesLabel}</div>
                  <div className="font-mono text-white truncate">
                    {probeResult.info.resources.join(', ')}
                  </div>
                </div>
              </div>

              {probeResult.playersList && probeResult.playersList.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9CA3AF] mb-2">
                    <Users className="w-3.5 h-3.5" />
                    <span>{m.directIp.activePlayers}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {probeResult.playersList.map((p) => (
                      <span
                        key={p.id}
                        className="px-3 py-1.5 rounded-lg bg-[#121418] border border-[#23262F] text-xs font-mono text-[#D1D5DB] tabular-nums"
                      >
                        #{p.id} {p.name} · {p.ping} ms
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm text-[#FB7185]">
              <Activity className="w-4 h-4 shrink-0" />
              <span>{probeResult.error}</span>
            </div>
          )}
        </motion.div>
      )}

      {/* История подключений */}
      <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#9CA3AF]" />
            <h2 className="font-display text-base font-bold text-white">
              {m.directIp.historyTitle}
            </h2>
          </div>

          {history.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                onClearHistory();
                onNotify('success', m.common.success, m.directIp.historyClearedToast);
              }}
              className="text-xs text-[#9CA3AF] hover:text-white transition-colors"
            >
              {m.directIp.clearHistoryBtn}
            </motion.button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-[#9CA3AF]">
            {m.directIp.historyEmpty}
          </p>
        ) : (
          <div className="divide-y divide-[#23262F]">
            {history.map((item) => (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#121418] border border-[#23262F] flex items-center justify-center shrink-0">
                    <Server className="w-4 h-4 text-[#9CA3AF]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {item.serverName}
                    </div>
                    <div className="text-xs text-[#9CA3AF] font-mono tabular-nums truncate">
                      {item.address} · {item.runtime.toUpperCase()} · {item.lastConnectedAt}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => {
                      setAddressInput(item.address);
                      onConnectAddress(item.address, item.serverName);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#ECEEF2] hover:bg-white text-[#0E0F11] text-xs font-extrabold transition-colors whitespace-nowrap"
                  >
                    {m.nav.play}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => onRemoveHistory(item.id)}
                    aria-label={`${m.directIp.removeHistoryAria}: ${item.address}`}
                    className="p-1.5 rounded-md text-[#6B7280] hover:text-[#FB7185] hover:bg-[#23262F] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
