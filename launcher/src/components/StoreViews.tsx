import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Check, Shirt, ShoppingBag, X } from 'lucide-react';
import donateExecutiveArt from '../assets/images/sixmp_donate_executive_1797237991646.jpg';
import type { MerchItem } from '../types/sixm';
import { MERCH_CATALOG } from '../data/sixmSeedData';
import { useI18n } from '../i18n/LanguageContext';
import { localizeMerchItem } from '../i18n/seedTranslations';
import { formatNumberLocale } from '../i18n/translations';
import { validateDonationCheckout } from '../utils/sixmLogic';

interface TopUpViewProps {
  onTopUp: (amountRub: number, method: string) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

interface PaymentTileDef {
  id: string;
  labelKey?:
    | 'pmBank'
    | 'pmEuCards'
    | 'pmSteam'
    | 'pmUsdtTrc'
    | 'pmUsdtErc'
    | 'pmBitcoin'
    | 'pmEthereum'
    | 'pmOtherCrypto';
  fixedLabel?: string;
  iconOnly?: boolean;
  renderIcon: () => ReactNode;
}

const PAYMENT_TILES: PaymentTileDef[] = [
  {
    id: 'bank',
    labelKey: 'pmBank',
    renderIcon: () => (
      <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF]" fill="currentColor" aria-hidden="true">
          <path d="M12 2L3 7v2h18V7l-9-5zm-7 9v7h2v-7H5zm4 0v7h2v-7H9zm4 0v7h2v-7h-2zm4 0v7h2v-7h-2zM3 20v2h18v-2H3z" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full overflow-hidden border border-[#16171B] flex flex-col">
          <span className="flex-1 bg-[#111827]" />
          <span className="flex-1 bg-[#DC2626]" />
          <span className="flex-1 bg-[#FACC15]" />
        </span>
      </div>
    ),
  },
  {
    id: 'eu_cards',
    labelKey: 'pmEuCards',
    renderIcon: () => (
      <div className="relative w-7 h-5 shrink-0" aria-hidden="true">
        <div className="absolute top-0 left-0 w-5 h-3.5 rounded-[3px] bg-[#1E3A8A] border border-[#3B82F6]/40" />
        <div className="absolute bottom-0 right-0 w-5 h-3.5 rounded-[3px] bg-[#374151] border border-white/15 flex items-center justify-end px-0.5">
          <span className="text-[4.5px] font-black text-[#93C5FD] tracking-tighter">VISA</span>
        </div>
      </div>
    ),
  },
  {
    id: 'blik',
    fixedLabel: 'bl!k',
    iconOnly: true,
    renderIcon: () => (
      <svg viewBox="0 0 64 24" className="h-5 w-auto" fill="none" aria-hidden="true">
        <text
          x="32"
          y="18"
          textAnchor="middle"
          fill="#D1D5DB"
          fontSize="18"
          fontWeight="800"
          fontFamily="var(--font-display)"
          letterSpacing="-0.5"
        >
          bl!k
        </text>
      </svg>
    ),
  },
  {
    id: 'p24',
    fixedLabel: 'Przelewy24',
    iconOnly: true,
    renderIcon: () => (
      <svg viewBox="0 0 96 28" className="h-6 w-auto" fill="none" aria-hidden="true">
        <path
          d="M18 8C34 2 62 2 78 8"
          stroke="#9CA3AF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <text
          x="48"
          y="21"
          textAnchor="middle"
          fill="#9CA3AF"
          fontSize="12"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="var(--font-display)"
        >
          Przelewy24
        </text>
      </svg>
    ),
  },
  {
    id: 'steam',
    labelKey: 'pmSteam',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF] shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 00-9.8 8.03l5.35 2.21a2.7 2.7 0 011.53-.47c.11 0 .22.01.32.02l2.4-3.48v-.05a3.6 3.6 0 113.6 3.6h-.08l-3.42 2.45a2.7 2.7 0 01-5.26.76L2.4 13.3A10 10 0 1012 2zm-2.9 14.3a1.9 1.9 0 01-1.78-1.22l1.28.53a1.4 1.4 0 101.08-2.59l-1.23-.51a1.9 1.9 0 11.65 3.79zm6.3-6.44a2.4 2.4 0 100-4.8 2.4 2.4 0 000 4.8z" />
      </svg>
    ),
  },
  {
    id: 'usdt_trc20',
    labelKey: 'pmUsdtTrc',
    renderIcon: () => (
      <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF]" fill="currentColor" aria-hidden="true">
          <path d="M5 4h14l3 5-10 12L2 9l3-5zm3 4v2h3v6h2v-6h3V8H8z" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#DC2626] border border-[#16171B]" />
      </div>
    ),
  },
  {
    id: 'usdt_erc20',
    labelKey: 'pmUsdtErc',
    renderIcon: () => (
      <div className="relative w-6 h-6 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF]" fill="currentColor" aria-hidden="true">
          <path d="M5 4h14l3 5-10 12L2 9l3-5zm3 4v2h3v6h2v-6h3V8H8z" />
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#2563EB] border border-[#16171B]" />
      </div>
    ),
  },
  {
    id: 'bitcoin',
    labelKey: 'pmBitcoin',
    renderIcon: () => (
      <div className="w-5 h-5 rounded-full bg-[#4B5563]/60 text-[#E5E7EB] flex items-center justify-center text-xs font-black shrink-0">
        ₿
      </div>
    ),
  },
  {
    id: 'ethereum',
    labelKey: 'pmEthereum',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF] shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2L5.5 12.2 12 16l6.5-3.8L12 2zm0 15.5L5.5 13.7 12 22l6.5-8.3L12 17.5z" />
      </svg>
    ),
  },
  {
    id: 'other_crypto',
    labelKey: 'pmOtherCrypto',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9CA3AF] shrink-0" fill="currentColor" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="2.5" />
        <path d="M5 9.5v3c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-3c-1.5 1.1-4.1 1.7-7 1.7s-5.5-.6-7-1.7zm0 5v3c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-3c-1.5 1.1-4.1 1.7-7 1.7s-5.5-.6-7-1.7z" />
      </svg>
    ),
  },
  {
    id: 'ideal',
    fixedLabel: 'iDEAL',
    iconOnly: true,
    renderIcon: () => (
      <div className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full border border-[#4B5563] text-[#D1D5DB]">
        <span className="text-[11px] font-black leading-none">i</span>
        <span className="text-[8px] font-extrabold tracking-tight bg-[#374151] px-1 py-0.5 rounded-sm leading-none">
          DEAL
        </span>
      </div>
    ),
  },
];

export function TopUpView({ onTopUp, onNotify }: TopUpViewProps) {
  const { locale, m } = useI18n();
  const [amount, setAmount] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [acceptedOffer, setAcceptedOffer] = useState(false);
  const [acceptedActivation, setAcceptedActivation] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [artFailed, setArtFailed] = useState(false);

  const checkout = validateDonationCheckout({
    amountRaw: amount,
    email,
    methodId: selectedMethod,
    acceptedOffer,
    acceptedActivation,
  });

  useEffect(() => {
    if (!offerModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOfferModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [offerModalOpen]);

  const getTileLabel = (tile: PaymentTileDef): string =>
    tile.labelKey ? m.store[tile.labelKey] : (tile.fixedLabel ?? tile.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!checkout.valid || !selectedMethod) {
      return;
    }
    const tile = PAYMENT_TILES.find((t) => t.id === selectedMethod);
    const methodLabel = tile ? getTileLabel(tile) : selectedMethod;
    onTopUp(checkout.amount, methodLabel);
    onNotify(
      'success',
      m.common.success,
      `${m.store.topupSuccessToast} ${formatNumberLocale(locale, checkout.amount)} ₽ (+${formatNumberLocale(locale, checkout.coins)} SC)`
    );
    setAmount('');
  };

  return (
    <div className="max-w-6xl">
      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch min-h-[560px]">
        {/* Левая колонка: ввод суммы, почты, сетка способов оплаты, чекбоксы и CTA */}
        <form onSubmit={handleSubmit} className="flex flex-col justify-between">
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                htmlFor="donate-amount"
                className="bg-[#16171B] border border-[#23252C] focus-within:border-[#E81C5A]/75 rounded-lg px-4 py-3 flex items-center justify-between gap-3 cursor-text transition-colors"
              >
                <span className="text-xs sm:text-[13px] text-[#6B7280] select-none shrink-0">
                  {m.store.amountPlaceholder}
                </span>
                <input
                  id="donate-amount"
                  type="number"
                  min={1}
                  max={100000}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-28 bg-transparent text-right text-sm font-semibold text-white placeholder-[#D1D5DB] tabular-nums focus:outline-none"
                />
              </label>

              <div className="bg-[#16171B] border border-[#23252C] focus-within:border-[#E81C5A]/75 rounded-lg px-4 py-3 flex items-center transition-colors">
                <input
                  id="donate-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={m.store.emailPlaceholder}
                  aria-label={m.store.emailPlaceholder}
                  className="w-full bg-transparent text-xs sm:text-[13px] text-white placeholder-[#6B7280] focus:outline-none"
                />
              </div>
            </div>

            <h1 className="mt-6 mb-3 font-display text-sm font-extrabold uppercase tracking-wide text-white">
              {m.store.chooseMethodTitle}
            </h1>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PAYMENT_TILES.map((tile) => {
                const selected = selectedMethod === tile.id;
                const label = getTileLabel(tile);
                return (
                  <motion.button
                    key={tile.id}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    data-selected={selected}
                    aria-pressed={selected}
                    aria-label={label}
                    onClick={() => setSelectedMethod(tile.id)}
                    className={`payment-tile group bg-[#16171B] border rounded-lg min-h-[64px] px-2.5 py-2.5 flex items-center ${
                      tile.iconOnly ? 'justify-center' : 'justify-start gap-2 text-left'
                    } ${
                      selected
                        ? 'border-[#EF4444]/85 text-white'
                        : 'border-[#23252C] text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <span className="relative z-10 flex items-center gap-2 min-w-0">
                      {tile.renderIcon()}
                      {!tile.iconOnly && (
                        <span className="text-[9.5px] font-bold uppercase leading-[1.2] tracking-tight text-[#9CA3AF] group-hover:text-white transition-colors line-clamp-2">
                          {label}
                        </span>
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2.5 text-[11px] text-[#6B7280]">
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={acceptedOffer}
                  aria-label={`${m.store.agreeOfferPrefix} ${m.store.agreeOfferLink}`}
                  onClick={() => setAcceptedOffer((v) => !v)}
                  className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                    acceptedOffer
                      ? 'bg-[#E81C5A] border-[#E81C5A] text-white'
                      : 'bg-[#16171B] border-[#2C303A] hover:border-[#4B5563]'
                  }`}
                >
                  {acceptedOffer && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
                <span className="leading-snug">
                  <span
                    onClick={() => setAcceptedOffer((v) => !v)}
                    className="cursor-pointer select-none"
                  >
                    {m.store.agreeOfferPrefix}{' '}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOfferModalOpen(true)}
                    className="text-[#E5E7EB] hover:text-white underline underline-offset-2 transition-colors"
                  >
                    {m.store.agreeOfferLink}
                  </button>
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={acceptedActivation}
                  aria-label={m.store.agreeActivation}
                  onClick={() => setAcceptedActivation((v) => !v)}
                  className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                    acceptedActivation
                      ? 'bg-[#E81C5A] border-[#E81C5A] text-white'
                      : 'bg-[#16171B] border-[#2C303A] hover:border-[#4B5563]'
                  }`}
                >
                  {acceptedActivation && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
                <span
                  onClick={() => setAcceptedActivation((v) => !v)}
                  className="leading-snug cursor-pointer select-none max-w-lg"
                >
                  {m.store.agreeActivation}
                </span>
              </div>
            </div>
          </div>

          <motion.button
            whileTap={checkout.valid ? { scale: 0.99 } : undefined}
            type="submit"
            disabled={!checkout.valid}
            className={`mt-6 w-full py-3.5 px-5 rounded-lg text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all ${
              checkout.valid
                ? 'bg-gradient-to-r from-[#DC2626] via-[#E81C5A] to-[#B91C1C] hover:brightness-110 text-white shadow-lg shadow-[#DC2626]/25 cursor-pointer'
                : 'bg-[#191B20] border border-[#242730] text-[#5B606B] cursor-not-allowed'
            }`}
          >
            {checkout.valid ? m.store.proceedToPayCta : m.store.fillFormCta}
          </motion.button>
        </form>

        {/* Правая колонка: О ДОНАТЕ, курс валюты 1 / 160 / coins и арт персонажа */}
        <div className="relative overflow-hidden rounded-2xl bg-[#0E0F11] min-h-[520px] flex flex-col justify-between p-1 sm:p-2">
          {/* Студийное малиново-красное свечение */}
          <div
            aria-hidden="true"
            className="absolute -bottom-16 -right-12 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(232,28,90,0.34)_0%,rgba(185,28,28,0.16)_45%,transparent_72%)] blur-2xl pointer-events-none"
          />

          <div className="relative z-10 space-y-4 max-w-md">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-white">
              {m.store.aboutDonateTitle}
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#7E8594]">
              {m.store.aboutDonateDesc1}
            </p>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#7E8594]">
              {m.store.aboutDonateDesc2}
            </p>

            <div className="pt-1 space-y-2.5">
              <div className="text-xs font-bold text-white">{m.store.exchangeRateLabel}</div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-5 py-1.5 rounded-full bg-[#191B20] border border-[#252830] text-xs font-semibold text-white tabular-nums">
                  1
                </span>
                <span className="px-5 py-1.5 rounded-full bg-[#191B20] border border-[#252830] text-xs font-semibold text-white tabular-nums">
                  160
                </span>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#191B20] border border-[#252830] text-xs font-semibold text-white tabular-nums">
                  <span
                    aria-hidden="true"
                    className="w-4 h-4 rounded-full bg-gradient-to-br from-[#4ADE80] to-[#16A34A] shadow-sm shadow-emerald-500/40 shrink-0"
                  />
                  <span>
                    {formatNumberLocale(
                      locale,
                      checkout.coins > 0 ? checkout.coins : 16000
                    )}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="relative mt-4 sm:mt-0 h-72 sm:h-80 w-full flex items-end justify-end pointer-events-none select-none">
            {!artFailed ? (
              <div className="relative w-72 sm:w-80 h-full overflow-hidden rounded-xl">
                <img
                  src={donateExecutiveArt}
                  alt="SixMp Coins"
                  referrerPolicy="no-referrer"
                  onError={() => setArtFailed(true)}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0E0F11] via-[#0E0F11]/20 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E0F11] via-transparent to-[#0E0F11]/85"
                />
              </div>
            ) : (
              <div className="w-64 h-64 rounded-full bg-gradient-to-br from-[#E81C5A]/20 to-[#181A1F] border border-[#E81C5A]/25 flex items-center justify-center">
                <span className="font-display italic font-black text-3xl text-white/40">
                  SixMp
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Модал условий оферты */}
      {offerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={m.store.offerModalTitle}
          onClick={() => setOfferModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#14161A] border border-[#252830] rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                {m.store.offerModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setOfferModalOpen(false)}
                aria-label={m.common.close}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#23262F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#9CA3AF]">
              {m.store.offerModalBody}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAcceptedOffer(true);
                  setOfferModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#E81C5A] hover:bg-[#F32A67] text-xs font-extrabold text-white transition-colors"
              >
                {m.common.close}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

interface MerchViewProps {
  balanceRub: number;
  onPurchaseItem: (item: MerchItem, size: string) => boolean;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

function MerchPreviewArt({ id }: { id: string }) {
  if (id.includes('hoodie')) {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-16 text-[#E5E7EB]" fill="none" aria-hidden="true">
        <path
          d="M42 14C46 8 53 6 60 6C67 6 74 8 78 14L96 24L88 42L80 37V64H40V37L32 42L24 24L42 14Z"
          fill="#1D2028"
          stroke="#4B5563"
          strokeWidth="2"
        />
        <text x="60" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" fontStyle="italic">
          SixMp
        </text>
      </svg>
    );
  }
  if (id.includes('cap')) {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-16" fill="none" aria-hidden="true">
        <path
          d="M28 42C28 24 42 16 60 16C78 16 90 25 90 42H28Z"
          fill="#1D2028"
          stroke="#4B5563"
          strokeWidth="2"
        />
        <path d="M26 42H98C98 48 86 52 70 50L26 46V42Z" fill="#2A2F3A" stroke="#6B7280" strokeWidth="1.5" />
        <text x="58" y="34" textAnchor="middle" fill="#E81C5A" fontSize="10" fontWeight="900">
          6M
        </text>
      </svg>
    );
  }
  if (id.includes('bottle')) {
    return (
      <svg viewBox="0 0 120 72" className="w-24 h-16" fill="none" aria-hidden="true">
        <rect x="49" y="10" width="22" height="8" rx="2" fill="#E81C5A" />
        <rect x="44" y="18" width="32" height="44" rx="7" fill="#1D2028" stroke="#4B5563" strokeWidth="2" />
        <text x="60" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800" fontStyle="italic">
          SixMp
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-24 h-16" fill="none" aria-hidden="true">
      <rect x="20" y="18" width="80" height="36" rx="6" fill="#1D2028" stroke="#4B5563" strokeWidth="2" />
      <rect x="28" y="25" width="44" height="6" rx="2" fill="#E81C5A" />
      <rect x="28" y="36" width="64" height="4" rx="2" fill="#6B7280" />
      <rect x="28" y="44" width="40" height="4" rx="2" fill="#4B5563" />
    </svg>
  );
}

export function MerchView({
  balanceRub,
  onPurchaseItem,
  onNotify,
}: MerchViewProps) {
  const { locale, m } = useI18n();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  const localizedCatalog = MERCH_CATALOG.map((item) => localizeMerchItem(item, locale));

  const handleBuy = (item: MerchItem) => {
    const size = selectedSizes[item.id] ?? item.sizes[0];
    const ok = onPurchaseItem(item, size);
    if (ok) {
      onNotify('success', m.common.success, `${m.store.orderSuccessToast} ${item.title} (${size})`);
    } else {
      onNotify('error', m.common.error, m.store.insufficientFundsToast);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="bg-gradient-to-r from-[#181A1F] via-[#1B181C] to-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#E81C5A]/15 border border-[#E81C5A]/30 flex items-center justify-center shrink-0">
            <Shirt className="w-5 h-5 text-[#E81C5A]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {m.store.merchTitle}
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              {m.store.merchSubtitle}
            </p>
          </div>
        </div>

        <div className="bg-[#121418] border border-[#242730] rounded-xl px-4 py-2.5 text-xs text-[#9CA3AF] font-mono tabular-nums">
          {m.store.availableLabel}{' '}
          <span className="text-white font-bold">
            {formatNumberLocale(locale, balanceRub)} ₽
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {localizedCatalog.map((item, idx) => {
          const currentSize = selectedSizes[item.id] ?? item.sizes[0];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.16,
                delay: idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-[#181A1F] border border-[#252830] hover:border-[#373D4A] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
            >
              {/* Иллюстрация товара */}
              <div className="bg-gradient-to-br from-[#121419] to-[#181A22] border-b border-[#23262F] px-5 py-5 flex items-center justify-between">
                <span className="text-xs font-medium text-[#9CA3AF]">{item.category}</span>
                <MerchPreviewArt id={item.id} />
                <span className="font-mono text-base font-extrabold text-white tabular-nums">
                  {formatNumberLocale(locale, item.priceRub)} ₽
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-white">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#23262F]">
                  <div className="flex items-center gap-1.5">
                    {item.sizes.map((size) => (
                      <motion.button
                        key={size}
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({ ...prev, [item.id]: size }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                          currentSize === size
                            ? 'bg-[#2A2E39] text-white border border-[#4B5563]'
                            : 'bg-[#121418] text-[#9CA3AF] hover:text-white border border-transparent'
                        }`}
                      >
                        {size}
                      </motion.button>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => handleBuy(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ECEEF2] hover:bg-white text-[#0E0F11] text-xs font-extrabold transition-colors whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{m.store.orderBtn}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
