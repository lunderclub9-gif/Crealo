import { useState } from 'react';
import type { Lang } from '../../types';

interface CalculatorsToolProps {
  lang: Lang;
}

type CalcTab = 'youtube' | 'engagement' | 'sponsor';

const NICHE_RPM: Record<string, { labelEn: string; labelFr: string; min: number; max: number }> = {
  finance: { labelEn: 'Finance & Investing', labelFr: 'Finance & Investissement', min: 10, max: 22 },
  tech: { labelEn: 'Tech, SaaS & Tutorials', labelFr: 'Tech, SaaS & Tutoriels', min: 6, max: 14 },
  business: { labelEn: 'Business & Marketing', labelFr: 'Business & Marketing', min: 8, max: 18 },
  education: { labelEn: 'Education & Productivity', labelFr: 'Éducation & Productivité', min: 4, max: 9 },
  lifestyle: { labelEn: 'Lifestyle & Vlogs', labelFr: 'Lifestyle & Vlogs', min: 2, max: 5.5 },
  gaming: { labelEn: 'Gaming & Entertainment', labelFr: 'Gaming & Divertissement', min: 1.5, max: 4 },
};

const REGION_MULT: Record<string, { labelEn: string; labelFr: string; mult: number }> = {
  tier1: { labelEn: 'US / UK / Canada / Australia', labelFr: 'US / UK / Canada / Australie', mult: 1.2 },
  fr_eu: { labelEn: 'France / Belgium / Switzerland / EU', labelFr: 'France / Belgique / Suisse / UE', mult: 0.9 },
  mixed: { labelEn: 'Global / Mixed Audience', labelFr: 'Audience internationale mixte', mult: 0.65 },
  emerging: { labelEn: 'Developing Markets', labelFr: 'Marchés émergents', mult: 0.35 },
};

export function CalculatorsTool({ lang }: CalculatorsToolProps) {
  const [tab, setTab] = useState<CalcTab>('youtube');

  // YouTube Estimator
  const [monthlyViews, setMonthlyViews] = useState(120000);
  const [niche, setNiche] = useState('tech');
  const [region, setRegion] = useState('fr_eu');
  const [format, setFormat] = useState<'long' | 'shorts'>('long');

  // Engagement Rate
  const [followers, setFollowers] = useState(25000);
  const [likes, setLikes] = useState(980);
  const [comments, setComments] = useState(64);
  const [shares, setShares] = useState(110);
  const [saves, setSaves] = useState(145);

  // Sponsorship Quote
  const [avgViews, setAvgViews] = useState(35000);
  const [cpmRate, setCpmRate] = useState(25);
  const [deliverables, setDeliverables] = useState(1);
  const [usageRights, setUsageRights] = useState(false);
  const [exclusivity, setExclusivity] = useState(false);

  const selectedNiche = NICHE_RPM[niche];
  const selectedRegion = REGION_MULT[region];
  const formatFactor = format === 'shorts' ? 0.04 : 1;
  const estRpmLow = selectedNiche.min * selectedRegion.mult * formatFactor;
  const estRpmHigh = selectedNiche.max * selectedRegion.mult * formatFactor;
  const estMonthlyLow = (monthlyViews / 1000) * estRpmLow;
  const estMonthlyHigh = (monthlyViews / 1000) * estRpmHigh;
  const estYearlyMid = ((estMonthlyLow + estMonthlyHigh) / 2) * 12;

  const totalInteractions = likes + comments + shares + saves;
  const er = followers > 0 ? (totalInteractions / followers) * 100 : 0;
  const erBenchmark =
    er >= 6
      ? lang === 'fr'
        ? 'Très élevé (top créateurs de niche)'
        : 'Very strong (top niche benchmark)'
      : er >= 3
        ? lang === 'fr'
          ? 'Solide (au-dessus de la moyenne)'
          : 'Healthy (above typical average)'
        : er >= 1.2
          ? lang === 'fr'
            ? 'Dans la moyenne du marché'
            : 'Average range'
          : lang === 'fr'
            ? 'À renforcer (travaillez l’accroche)'
            : 'Below average (tighten opening hook)';

  const baseSponsor = (avgViews / 1000) * cpmRate * deliverables;
  const rightsAddon = usageRights ? baseSponsor * 0.35 : 0;
  const exclAddon = exclusivity ? baseSponsor * 0.25 : 0;
  const totalSponsor = baseSponsor + rightsAddon + exclAddon;

  const currencySymbol = lang === 'fr' ? '€' : '$';
  const formatMoney = (val: number) =>
    `${lang === 'fr' ? '' : currencySymbol}${Math.round(val).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}${
      lang === 'fr' ? ' €' : ''
    }`;

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Calculateurs de Revenus & Engagement' : 'Earnings & Engagement Calculators'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Des estimations transparentes pour anticiper vos revenus YouTube, mesurer la santé d’un compte et chiffrer vos collaborations.'
            : 'Transparent calculators for estimating YouTube AdSense revenue, benchmarking engagement, and pricing brand sponsorships.'}
        </p>
      </header>

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit max-w-full overflow-x-auto">
        {[
          { id: 'youtube', label: lang === 'fr' ? 'Revenus YouTube' : 'YouTube RPM' },
          { id: 'engagement', label: lang === 'fr' ? 'Taux d’engagement' : 'Engagement Rate' },
          { id: 'sponsor', label: lang === 'fr' ? 'Tarif partenariat' : 'Sponsorship Quote' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as CalcTab)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'youtube' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="yt-views" className="font-medium text-slate-800 dark:text-slate-200">
                  {lang === 'fr' ? 'Vues mensuelles estimées' : 'Estimated monthly views'}
                </label>
                <span className="font-mono text-sm font-medium text-violet-700 dark:text-violet-400 tabular-nums">
                  {monthlyViews.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}
                </span>
              </div>
              <input
                id="yt-views"
                type="range"
                min={5000}
                max={2000000}
                step={5000}
                value={monthlyViews}
                onChange={(e) => setMonthlyViews(Number(e.target.value))}
                className="w-full accent-violet-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="yt-niche" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'fr' ? 'Thématique' : 'Channel niche'}
                </label>
                <select
                  id="yt-niche"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {Object.entries(NICHE_RPM).map(([key, item]) => (
                    <option key={key} value={key}>
                      {lang === 'fr' ? item.labelFr : item.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="yt-region" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'fr' ? 'Zone géographique principale' : 'Primary audience region'}
                </label>
                <select
                  id="yt-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {Object.entries(REGION_MULT).map(([key, item]) => (
                    <option key={key} value={key}>
                      {lang === 'fr' ? item.labelFr : item.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setFormat('long')}
                className={`px-4 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  format === 'long'
                    ? 'border-violet-700 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'fr' ? 'Vidéos longues (8+ min)' : 'Long-form videos (8+ min)'}
              </button>
              <button
                type="button"
                onClick={() => setFormat('shorts')}
                className={`px-4 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  format === 'shorts'
                    ? 'border-violet-700 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                YouTube Shorts
              </button>
            </div>
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fr' ? 'Revenus mensuels estimés' : 'Estimated monthly AdSense range'}
              </p>
              <p className="text-3xl font-semibold font-display text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                {formatMoney(estMonthlyLow)} – {formatMoney(estMonthlyHigh)}
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  {lang === 'fr' ? 'RPM estimé' : 'Estimated RPM'}
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {currencySymbol}{estRpmLow.toFixed(2)} – {currencySymbol}{estRpmHigh.toFixed(2)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  {lang === 'fr' ? 'Projection annuelle médiane' : 'Projected annual midpoint'}
                </span>
                <span className="font-mono font-medium tabular-nums text-violet-700 dark:text-violet-400">
                  {formatMoney(estYearlyMid)}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'fr'
                ? 'Fourchettes indicatives basées sur les moyennes publicitaires observées. La saisonnalité (Q4) et la durée de visionnage font varier le RPM réel.'
                : 'Indicative estimates based on typical creator RPM ranges. Actual earnings fluctuate with seasonality (Q4 spikes), watch time, and ad blockers.'}
            </p>
          </section>
        </div>
      )}

      {tab === 'engagement' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'er-foll', label: lang === 'fr' ? 'Abonnés' : 'Followers', value: followers, setter: setFollowers },
              { id: 'er-likes', label: lang === 'fr' ? 'Mentions J’aime' : 'Likes', value: likes, setter: setLikes },
              { id: 'er-cmt', label: lang === 'fr' ? 'Commentaires' : 'Comments', value: comments, setter: setComments },
              { id: 'er-shr', label: lang === 'fr' ? 'Partages' : 'Shares', value: shares, setter: setShares },
              { id: 'er-sav', label: lang === 'fr' ? 'Enregistrements' : 'Saves', value: saves, setter: setSaves },
            ].map((field) => (
              <div key={field.id} className="space-y-1.5">
                <label htmlFor={field.id} className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  value={field.value}
                  onChange={(e) => field.setter(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            ))}
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fr' ? 'Taux d’engagement total' : 'Total engagement rate'}
            </p>
            <p className="text-4xl font-semibold font-display tabular-nums text-slate-900 dark:text-slate-100">
              {er.toFixed(2)}%
            </p>
            <p className="text-sm font-medium text-violet-700 dark:text-violet-400">{erBenchmark}</p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1 tabular-nums">
              <p>
                {lang === 'fr' ? 'Total interactions' : 'Total interactions'}: {totalInteractions.toLocaleString()}
              </p>
              <p>
                {lang === 'fr' ? 'Formule' : 'Formula'}: (Likes + Comments + Shares + Saves) ÷ Followers × 100
              </p>
            </div>
          </section>
        </div>
      )}

      {tab === 'sponsor' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sp-views" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'fr' ? 'Vues moyennes' : 'Average views'}
                </label>
                <input
                  id="sp-views"
                  type="number"
                  min={0}
                  value={avgViews}
                  onChange={(e) => setAvgViews(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sp-cpm" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'fr' ? `CPM cible (${currencySymbol})` : `Target CPM (${currencySymbol})`}
                </label>
                <input
                  id="sp-cpm"
                  type="number"
                  min={5}
                  value={cpmRate}
                  onChange={(e) => setCpmRate(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sp-deliv" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'fr' ? 'Nb. livrables' : 'Deliverables'}
                </label>
                <input
                  id="sp-deliv"
                  type="number"
                  min={1}
                  max={20}
                  value={deliverables}
                  onChange={(e) => setDeliverables(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={usageRights}
                  onChange={(e) => setUsageRights(e.target.checked)}
                  className="rounded accent-violet-700 w-4 h-4"
                />
                {lang === 'fr'
                  ? 'Droits d’utilisation publicitaire payants (+35 %)'
                  : 'Paid ad usage rights / whitelisting (+35%)'}
              </label>
              <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exclusivity}
                  onChange={(e) => setExclusivity(e.target.checked)}
                  className="rounded accent-violet-700 w-4 h-4"
                />
                {lang === 'fr' ? 'Exclusivité sectorielle 30 jours (+25 %)' : '30-day category exclusivity (+25%)'}
              </label>
            </div>
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fr' ? 'Tarif recommandé' : 'Recommended flat fee'}
            </p>
            <p className="text-4xl font-semibold font-display tabular-nums text-slate-900 dark:text-slate-100">
              {formatMoney(totalSponsor)}
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">{lang === 'fr' ? 'Base production' : 'Base fee'}</span>
                <span className="font-mono tabular-nums">{formatMoney(baseSponsor)}</span>
              </div>
              {usageRights && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{lang === 'fr' ? 'Droits média' : 'Usage rights'}</span>
                  <span className="font-mono tabular-nums">+ {formatMoney(rightsAddon)}</span>
                </div>
              )}
              {exclusivity && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{lang === 'fr' ? 'Exclusivité' : 'Exclusivity'}</span>
                  <span className="font-mono tabular-nums">+ {formatMoney(exclAddon)}</span>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
