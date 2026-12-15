import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Check, Copy, Search } from 'lucide-react';
import type { WikiSection } from '../types/sixm';
import { WIKI_SECTIONS } from '../data/sixmSeedData';
import { useI18n } from '../i18n/LanguageContext';
import { localizeWikiSection } from '../i18n/seedTranslations';

interface WikiViewProps {
  sections?: WikiSection[];
  onNotify: (type: 'success' | 'error', title: string, subtitle?: string) => void;
}

export function WikiView({ sections = WIKI_SECTIONS, onNotify }: WikiViewProps) {
  const { locale, m } = useI18n();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const localizedSections = sections.map((sec) => localizeWikiSection(sec, locale));

  useEffect(() => {
    if (sections.length > 0 && !sections.some((s) => s.id === activeId)) {
      setActiveId(sections[0].id);
    }
  }, [sections, activeId]);

  const filtered = localizedSections.filter((sec) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q) ||
      (sec.codeSnippet ?? '').toLowerCase().includes(q)
    );
  });

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback без блокировки UI
    }
    setCopiedId(id);
    onNotify('success', m.common.success, m.wiki.codeCopiedToast);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="bg-gradient-to-r from-[#181A1F] via-[#1B181C] to-[#181A1F] border border-[#252830] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#E81C5A]/15 border border-[#E81C5A]/30 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#E81C5A]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {m.wiki.title}
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              {m.wiki.subtitle}
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={m.wiki.searchPlaceholder}
            aria-label={m.wiki.searchAria}
            className="w-full bg-[#111317] border border-[#282C35] focus:border-[#E81C5A]/70 focus:outline-none rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-[#6B7280] transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 items-start">
        {/* Навигация по разделам */}
        <aside className="bg-[#181A1F] border border-[#252830] rounded-2xl p-3 space-y-1 lg:sticky lg:top-2">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            {m.wiki.sectionsHeading}
          </div>
          {localizedSections.map((sec) => (
            <motion.button
              key={sec.id}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                setActiveId(sec.id);
                setQuery('');
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeId === sec.id
                  ? 'bg-[#23262F] text-white'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#1E2027]'
              }`}
            >
              {sec.title}
            </motion.button>
          ))}
        </aside>

        <div className="space-y-5">
          {filtered.length === 0 ? (
            <div className="bg-[#181A1F] border border-[#252830] rounded-2xl p-6 text-center text-xs text-[#9CA3AF]">
              {m.wiki.notFound} «{query}»
            </div>
          ) : (
            filtered.map((sec) => (
              <section
                key={sec.id}
                className={`bg-[#181A1F] border rounded-2xl p-5 space-y-4 transition-colors ${
                  activeId === sec.id ? 'border-[#3E4452]' : 'border-[#252830]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#9CA3AF] mb-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#E81C5A]" />
                    <span>{sec.subtitle}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">{sec.title}</h2>
                  <p className="mt-1.5 text-sm text-[#D1D5DB] leading-relaxed">{sec.summary}</p>
                </div>

                {sec.codeSnippet && (
                  <div className="bg-[#0E0F11] border border-[#23262F] rounded-xl overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-[#1E2026] flex items-center justify-between text-xs text-[#9CA3AF]">
                      <span className="font-mono">{sec.codeTitle}</span>
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => handleCopyCode(sec.id, sec.codeSnippet!)}
                        className="inline-flex items-center gap-1.5 text-[#D1D5DB] hover:text-white transition-colors"
                      >
                        {copiedId === sec.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === sec.id ? m.common.copied : m.common.copy}</span>
                      </motion.button>
                    </div>
                    <pre className="p-3.5 text-xs font-mono text-[#E5E7EB] overflow-x-auto leading-relaxed">
                      <code>{sec.codeSnippet}</code>
                    </pre>
                  </div>
                )}

                <ul className="space-y-1.5 text-xs text-[#9CA3AF] list-disc pl-4">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
