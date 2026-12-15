import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Eye, EyeOff, Info, Lock, Mail, User } from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';

export interface AuthSession {
  mode: 'account' | 'guest';
  email?: string;
  nickname: string;
}

interface AuthViewProps {
  initialNickname: string;
  onAuthenticated: (session: AuthSession) => void;
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function AuthView({
  initialNickname,
  onAuthenticated,
  onNotify,
}: AuthViewProps) {
  const { m } = useI18n();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState(initialNickname || 'LeonidaRunner');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [publicPc, setPublicPc] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      const msg = m.auth.errEmail;
      setErrorMessage(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    if (password.length < 4) {
      const msg = m.auth.errPasswordLen;
      setErrorMessage(msg);
      onNotify('error', m.common.error, msg);
      return;
    }
    if (isRegisterMode) {
      if (!nickname.trim()) {
        const msg = m.auth.errNickname;
        setErrorMessage(msg);
        onNotify('error', m.common.error, msg);
        return;
      }
      if (password !== confirmPassword) {
        const msg = m.auth.errPasswordMatch;
        setErrorMessage(msg);
        onNotify('error', m.common.error, msg);
        return;
      }
    }

    setErrorMessage(null);
    const finalNick = isRegisterMode
      ? nickname.trim()
      : cleanEmail.split('@')[0] || initialNickname;

    onNotify(
      'success',
      m.common.success,
      isRegisterMode
        ? `${m.auth.accountCreated} (${finalNick})`
        : `${m.auth.welcomeBack}, ${finalNick}`
    );

    onAuthenticated({
      mode: 'account',
      email: cleanEmail,
      nickname: finalNick,
    });
  };

  const handleGuestPlay = () => {
    onNotify('success', m.common.success, m.auth.guestSignedIn);
    onAuthenticated({
      mode: 'guest',
      nickname: initialNickname || 'LeonidaRunner',
    });
  };

  const handleRecovery = () => {
    if (!email.trim() || !email.includes('@')) {
      onNotify('error', m.common.error, m.auth.recoverNeedEmail);
      return;
    }
    onNotify('success', m.common.success, `${m.auth.recoverSent} ${email.trim()}`);
  };

  return (
    <div className="min-h-screen bg-[#0E0F11] text-white flex flex-col md:flex-row overflow-hidden">
      {/* Левая колонка формы входа / регистрации */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="w-full md:w-[348px] shrink-0 bg-[#121316] border-b md:border-b-0 md:border-r border-white/5 px-7 py-8 flex flex-col justify-between z-10"
      >
        <div className="space-y-6">
          <div className="text-center space-y-2.5 pt-2">
            <div className="inline-block relative font-display italic font-black text-[34px] tracking-tight text-white leading-none">
              <span>SixMp</span>
              <span
                aria-hidden="true"
                className="absolute top-[2px] left-[19px] w-1.5 h-1.5 rounded-full bg-[#E81C5A]"
              />
            </div>

            <p className="text-xs font-semibold text-[#D1D5DB] leading-relaxed max-w-[260px] mx-auto">
              {m.auth.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegisterMode && (
              <div className="space-y-1.5">
                <label htmlFor="auth-nick" className="block text-[11px] font-medium text-[#9CA3AF]">
                  {m.auth.nicknameLabel}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-nick"
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="LeonidaRunner"
                    className="w-full bg-[#1C1E24] border border-[#282B33] focus:border-[#E81C5A]/70 focus:outline-none rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-[#6B7280] transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-[11px] font-medium text-[#9CA3AF]">
                {m.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={m.auth.emailPlaceholder}
                  className="w-full bg-[#1C1E24] border border-[#282B33] focus:border-[#E81C5A]/70 focus:outline-none rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-[#6B7280] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-[11px] font-medium text-[#9CA3AF]">
                {m.auth.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={m.auth.passwordPlaceholder}
                  className="w-full bg-[#1C1E24] border border-[#282B33] focus:border-[#E81C5A]/70 focus:outline-none rounded-lg pl-9 pr-9 py-2.5 text-xs text-white placeholder:text-[#6B7280] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? m.auth.hidePassword : m.auth.showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm"
                  className="block text-[11px] font-medium text-[#9CA3AF]"
                >
                  {m.auth.confirmPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={m.auth.confirmPasswordPlaceholder}
                    className="w-full bg-[#1C1E24] border border-[#282B33] focus:border-[#E81C5A]/70 focus:outline-none rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-[#6B7280] transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2.5 text-xs text-[#D1D5DB] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#374151] bg-[#1C1E24] accent-[#E81C5A]"
                />
                <span>{m.auth.rememberMe}</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-[#D1D5DB] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={publicPc}
                  onChange={(e) => setPublicPc(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#374151] bg-[#1C1E24] accent-[#E81C5A]"
                />
                <span>{m.auth.publicPc}</span>
              </label>
            </div>

            {errorMessage && (
              <p role="alert" className="text-xs text-[#FB7185]">
                {errorMessage}
              </p>
            )}

            <div className="space-y-2.5 pt-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#E81C5A] hover:bg-[#F32A67] text-white font-display text-xs font-extrabold tracking-wider uppercase transition-colors shadow-lg shadow-[#E81C5A]/20"
              >
                {isRegisterMode ? m.auth.createAccount : m.auth.signIn}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  setIsRegisterMode((v) => !v);
                  setErrorMessage(null);
                }}
                className="w-full py-2.5 rounded-lg bg-[#22242A] hover:bg-[#2B2E36] text-white font-display text-xs font-extrabold tracking-wider uppercase transition-colors"
              >
                {isRegisterMode ? m.auth.alreadyHaveAccount : m.auth.registration}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleGuestPlay}
                className="w-full py-2.5 rounded-lg bg-transparent border border-[#2B2E36] hover:bg-[#1B1D23] text-[#E5E7EB] font-display text-xs font-bold tracking-wider uppercase transition-colors"
              >
                {m.auth.playWithoutId}
              </motion.button>
            </div>
          </form>
        </div>

        <div className="pt-6 flex items-center justify-between text-xs text-[#9CA3AF]">
          <span>{m.auth.forgotPassword}</span>
          <button
            type="button"
            onClick={handleRecovery}
            className="text-white hover:underline font-medium"
          >
            {m.auth.recover}
          </button>
        </div>
      </motion.aside>

      {/* Правая промо-зона */}
      <div className="relative flex-1 min-h-[320px] bg-[#0B0C0E] overflow-hidden">
        <img
          src="/assets/aistudio/image_73cd0492.png"
          alt="SixMp Auth"
          className="w-full h-full object-cover object-right scale-[1.28] origin-right pointer-events-none select-none"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#121316]/80 via-transparent to-black/35 pointer-events-none"
        />

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleGuestPlay}
          className="absolute top-5 left-5 max-w-xs bg-[#121316]/80 hover:bg-[#181A20]/90 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 text-left flex items-center gap-3 transition-colors shadow-xl"
        >
          <Info className="w-4 h-4 text-[#D1D5DB] shrink-0" />
          <span className="text-xs text-white/95 leading-snug">
            {m.auth.guestBanner}
          </span>
          <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
        </motion.button>

        {/* Верхний правый индикатор версии и языка */}
        <div className="absolute top-5 right-6 flex items-center gap-3 text-xs font-mono text-white/80 drop-shadow">
          <span>v. 0.4.0</span>
          <span className="font-sans font-bold tracking-wide">{m.auth.langBadge}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
        </div>

        <div className="absolute bottom-0 right-0 px-7 py-5 bg-gradient-to-tl from-[#0B0C0E] via-[#0B0C0E]/90 to-transparent">
          <div className="relative font-display italic font-black text-3xl tracking-tight text-white leading-none">
            <span>SixMp</span>
            <span
              aria-hidden="true"
              className="absolute top-[1px] left-[16px] w-1.5 h-1.5 rounded-full bg-[#E81C5A]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
