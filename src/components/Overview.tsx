import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CalendarDays,
  Hash,
  QrCode,
  Scan,
  Search,
  Sparkles,
  UserSquare2,
} from 'lucide-react';
import type { Lang, Platform, RouteId } from '../types';
import { ASSETS, PLATFORM_LABELS } from '../lib/constants';
import { TRANSLATIONS } from '../i18n/translations';
import { AdSlot } from './AdSlot';

interface OverviewProps {
  lang: Lang;
  onNavigate: (route: RouteId) => void;
  showAdPreviews: boolean;
  consentGranted: boolean;
}

const TOOL_ORDER: {
  id: Exclude<RouteId, 'overview' | 'deploy' | 'privacy' | 'terms' | 'about' | 'contact'>;
  Icon: typeof Sparkles;
}[] = [
  { id: 'hooks', Icon: Sparkles },
  { id: 'hashtags', Icon: Hash },
  { id: 'bio', Icon: UserSquare2 },
  { id: 'preview', Icon: Scan },
  { id: 'calculators', Icon: Calculator },
  { id: 'planner', Icon: CalendarDays },
  { id: 'utilities', Icon: QrCode },
];

const PLATFORMS: (Platform | 'all')[] = ['all', 'youtube', 'tiktok', 'instagram', 'x', 'linkedin'];

export function Overview({ lang, onNavigate, showAdPreviews, consentGranted }: OverviewProps) {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [heroError, setHeroError] = useState(false);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOL_ORDER.filter(({ id }) => {
      const card = t.toolCards[id];
      const matchesPlatform = platformFilter === 'all' || card.platforms.includes(platformFilter);
      const matchesQuery =
        !q ||
        card.title.toLowerCase().includes(q) ||
        card.desc.toLowerCase().includes(q) ||
        card.meta.toLowerCase().includes(q);
      return matchesPlatform && matchesQuery;
    });
  }, [query, platformFilter, t.toolCards]);

  return (
    <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-2">
          <div>
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
              {t.overview.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-100">
              {t.overview.heroTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
              {t.overview.heroSubtitle}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('hooks')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.overview.primaryCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('deploy')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.overview.secondaryCta}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 min-h-[260px]">
          {!heroError ? (
            <img
              src={ASSETS.heroStudio}
              alt={lang === 'fr' ? 'Bureau de studio de création de contenu' : 'Modern content creator studio desk'}
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center p-8 text-center">
              <span className="font-display text-xl text-slate-700 dark:text-slate-300">
                Crealo Studio
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Metrics Strip (Full Width) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 dark:border-slate-800 py-5 gap-6">
        {t.overview.metrics.map((metric) => (
          <div key={metric.label} className="space-y-1">
            <div className="text-2xl font-semibold font-display text-slate-900 dark:text-slate-100 tabular-nums">
              {metric.value}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{metric.label}</div>
          </div>
        ))}
      </section>

      {/* Top Policy-Compliant Ad Placement */}
      <AdSlot
        placement="top"
        lang={lang}
        previewEnabled={showAdPreviews}
        consentGranted={consentGranted}
      />

      {/* Tool Directory */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {t.overview.toolsHeading}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {filteredTools.length} {t.overview.toolsCountLabel}
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.overview.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Platform Filter Tabs (Functional Controls) */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto w-fit max-w-full">
          {PLATFORMS.map((p) => {
            const active = platformFilter === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p === 'all' ? t.overview.filterAll : PLATFORM_LABELS[p]}
              </button>
            );
          })}
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.overview.emptySearch}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPlatformFilter('all');
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t.overview.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredTools.map(({ id, Icon }) => {
              const card = t.toolCards[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-blue-600/60 dark:hover:border-blue-500/60 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {card.meta}
                      </span>
                      <Icon
                        className="w-4 h-4 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {card.desc}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">
                      {card.platforms.slice(0, 3).map((p) => PLATFORM_LABELS[p]).join(' · ')}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
                      {t.overview.openTool}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* In-Feed Ad Placement */}
      <AdSlot
        placement="infeed"
        lang={lang}
        previewEnabled={showAdPreviews}
        consentGranted={consentGranted}
      />

      {/* Setup Workflow Strip */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {t.overview.workflowTitle}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('deploy')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.overview.secondaryCta}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800">
          {t.overview.workflowSteps.map((step) => (
            <div key={step.title} className="space-y-2 pt-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
