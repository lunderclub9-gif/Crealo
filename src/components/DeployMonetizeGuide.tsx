import { useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import type { Lang } from '../types';
import {
  ADS_TXT_SNIPPET,
  ENV_VARS_SNIPPET,
  SUPABASE_SQL_SNIPPET,
  VERCEL_CONFIG_SNIPPET,
} from '../lib/constants';
import { isSupabaseConfigured } from '../lib/supabase';
import { CopyButton } from './CopyButton';

interface DeployMonetizeGuideProps {
  lang: Lang;
  showAdPreviews: boolean;
  onToggleAdPreviews: (value: boolean) => void;
}

type GuideTab = 'supabase' | 'vercel' | 'adsense';

const CHECKLIST_KEY = 'crealo_launch_checklist_v1';

const DEFAULT_CHECKS: Record<string, boolean> = {
  sb_project: false,
  sb_sql: false,
  sb_keys: false,
  vc_repo: false,
  vc_env: false,
  vc_deploy: false,
  ad_apply: false,
  ad_txt: false,
  ad_consent: false,
};

export function DeployMonetizeGuide({
  lang,
  showAdPreviews,
  onToggleAdPreviews,
}: DeployMonetizeGuideProps) {
  const [tab, setTab] = useState<GuideTab>('supabase');
  const [monthlyPageviews, setMonthlyPageviews] = useState(100000);
  const [enSharePct, setEnSharePct] = useState(55);
  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_KEY);
      return saved ? { ...DEFAULT_CHECKS, ...(JSON.parse(saved) as Record<string, boolean>) } : DEFAULT_CHECKS;
    } catch {
      return DEFAULT_CHECKS;
    }
  });

  const toggleCheck = (key: string) => {
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // Blended site RPM estimator (EN SaaS/Creator ~$6-$12, FR ~$3.5-$7.5)
  const enRpmMid = 8.5;
  const frRpmMid = 5.2;
  const blendedRpm = (enSharePct / 100) * enRpmMid + ((100 - enSharePct) / 100) * frRpmMid;
  const estSiteMonthly = (monthlyPageviews / 1000) * blendedRpm;

  const doneCount = Object.values(checks).filter(Boolean).length;
  const totalCount = Object.keys(DEFAULT_CHECKS).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {lang === 'fr' ? 'Déployer & Monétiser (Supabase · Vercel · AdSense)' : 'Deploy & Monetize (Supabase · Vercel · AdSense)'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {lang === 'fr'
              ? 'Tout ce qu’il faut pour connecter votre base Supabase, mettre le site en ligne sur Vercel et activer vos revenus Google AdSense.'
              : 'Copy-ready SQL schemas, Vercel deployment config, and Google AdSense setup built directly into this app.'}
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
          {lang === 'fr' ? 'Progression' : 'Launch checklist'}: {doneCount}/{totalCount}
        </div>
      </header>

      {/* Live Ad Preview Toggle */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'fr' ? 'Aperçu des emplacements Google AdSense' : 'Preview Google AdSense placements'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {lang === 'fr'
              ? 'Affiche ou masque les cadres d’aperçu publicitaire sur l’accueil pour visualiser vos emplacements avant approbation.'
              : 'Toggle neutral ad placeholder frames across the Overview page to inspect layout balance before AdSense approval.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleAdPreviews(!showAdPreviews)}
          className={`px-4 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            showAdPreviews
              ? 'bg-violet-700 border-violet-700 text-white'
              : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          {showAdPreviews
            ? lang === 'fr'
              ? 'Aperçus visibles'
              : 'Previews visible'
            : lang === 'fr'
              ? 'Aperçus masqués'
              : 'Previews hidden'}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit overflow-x-auto max-w-full">
        {[
          { id: 'supabase', label: '1. Supabase DB' },
          { id: 'vercel', label: '2. Vercel Deploy' },
          { id: 'adsense', label: '3. Google AdSense' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as GuideTab)}
            className={`px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'supabase' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'fr' ? 'Connexion à Supabase PostgreSQL' : 'Connect Supabase PostgreSQL'}
              </h2>
              <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                {isSupabaseConfigured
                  ? lang === 'fr'
                    ? 'Clés détectées'
                    : 'Keys detected'
                  : lang === 'fr'
                    ? 'Mode local actif'
                    : 'Fallback local mode active'}
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'sb_project',
                  en: 'Create a free project at supabase.com and copy Project URL + Anon Key (Settings > API).',
                  fr: 'Créez un projet gratuit sur supabase.com et récupérez Project URL + Anon Key (Settings > API).',
                },
                {
                  key: 'sb_sql',
                  en: 'Open SQL Editor > New Query, paste the schema below, and click Run.',
                  fr: 'Ouvrez SQL Editor > New Query, collez le schéma SQL ci-dessous puis cliquez sur Run.',
                },
                {
                  key: 'sb_keys',
                  en: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and Vercel settings.',
                  fr: 'Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans votre fichier .env et sur Vercel.',
                },
              ].map((step) => (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => toggleCheck(step.key)}
                  className="w-full text-left flex items-start gap-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {checks[step.key] ? (
                    <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <span className={checks[step.key] ? 'line-through opacity-70' : ''}>{step[lang]}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                supabase/schema.sql
              </h3>
              <CopyButton text={SUPABASE_SQL_SNIPPET} lang={lang} />
            </div>
            <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-[340px]">
              {SUPABASE_SQL_SNIPPET}
            </pre>
          </section>
        </div>
      )}

      {tab === 'vercel' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'fr' ? 'Déploiement gratuit sur Vercel' : 'Deploy free on Vercel'}
            </h2>
            <div className="space-y-2.5">
              {[
                {
                  key: 'vc_repo',
                  en: 'Push this repository to GitHub, GitLab, or Bitbucket.',
                  fr: 'Poussez ce projet sur un dépôt GitHub, GitLab ou Bitbucket.',
                },
                {
                  key: 'vc_env',
                  en: 'Import the repo on vercel.com (Framework: Vite, Build: npm run build, Output: dist) and paste your environment variables.',
                  fr: 'Importez le dépôt sur vercel.com (Framework : Vite, Build : npm run build, Output : dist) et ajoutez vos variables.',
                },
                {
                  key: 'vc_deploy',
                  en: 'Click Deploy, use the public production URL you submitted to AdSense, and verify /ads.txt returns your exact publisher line.',
                  fr: 'Cliquez sur Deploy, utilisez l’URL publique de production soumise à AdSense et vérifiez que /ads.txt affiche votre ligne éditeur exacte.',
                },
              ].map((step) => (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => toggleCheck(step.key)}
                  className="w-full text-left flex items-start gap-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {checks[step.key] ? (
                    <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <span className={checks[step.key] ? 'line-through opacity-70' : ''}>{step[lang]}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {lang === 'fr' ? 'Variables d’environnement Vercel' : 'Vercel Environment Variables'}
                </h3>
                <CopyButton text={ENV_VARS_SNIPPET} lang={lang} />
              </div>
              <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto">
                {ENV_VARS_SNIPPET}
              </pre>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  vercel.json
                </h3>
                <CopyButton text={VERCEL_CONFIG_SNIPPET} lang={lang} />
              </div>
              <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto">
                {VERCEL_CONFIG_SNIPPET}
              </pre>
            </section>
          </div>
        </div>
      )}

      {tab === 'adsense' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'fr' ? 'Monétisation via Google AdSense' : 'Monetize with Google AdSense'}
            </h2>
            <div className="space-y-2.5">
              {[
                {
                  key: 'ad_apply',
                  en: 'Submit the public production URL you actually use on adsense.google.com (keep About, Contact, Privacy Policy, and Terms pages visible).',
                  fr: 'Soumettez l’URL publique de production utilisée sur adsense.google.com (conservez les pages À propos, Contact, Confidentialité et Conditions).',
                },
                {
                  key: 'ad_txt',
                  en: 'Keep public/ads.txt aligned with your AdSense account. This project is configured for publisher ID pub-8512268661537248; redeploy after any change.',
                  fr: 'Vérifiez que public/ads.txt correspond à votre compte AdSense. Ce projet utilise pub-8512268661537248 ; redéployez après toute modification.',
                },
                {
                  key: 'ad_consent',
                  en: 'Enable Google’s certified EU/GDPR CMP message inside AdSense Privacy & Messaging for French & European visitors.',
                  fr: 'Activez le message RGPD certifié Google (CMP) dans AdSense > Confidentialité pour le trafic France & Europe.',
                },
              ].map((step) => (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => toggleCheck(step.key)}
                  className="w-full text-left flex items-start gap-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {checks[step.key] ? (
                    <CheckSquare className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <span className={checks[step.key] ? 'line-through opacity-70' : ''}>{step[lang]}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">public/ads.txt</h3>
                <CopyButton text={ADS_TXT_SNIPPET} lang={lang} />
              </div>
              <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                {ADS_TXT_SNIPPET}
              </pre>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? 'Le composant AdSlot charge automatiquement vos annonces dès que VITE_ADSENSE_CLIENT_ID et les IDs de blocs sont configurés sur Vercel.'
                  : 'The built-in AdSlot component automatically loads live ads once VITE_ADSENSE_CLIENT_ID and slot IDs are configured on Vercel.'}
              </p>
            </section>

            <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'fr' ? 'Simulateur de revenus AdSense du site' : 'Site AdSense Revenue Estimator'}
              </h3>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">
                      {lang === 'fr' ? 'Pages vues par mois' : 'Monthly pageviews'}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {monthlyPageviews.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10000}
                    max={1000000}
                    step={10000}
                    value={monthlyPageviews}
                    onChange={(e) => setMonthlyPageviews(Number(e.target.value))}
                    className="w-full accent-violet-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">
                      {lang === 'fr' ? 'Part trafic Anglais vs Français' : 'English vs French traffic split'}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {enSharePct}% EN · {100 - enSharePct}% FR
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={enSharePct}
                    onChange={(e) => setEnSharePct(Number(e.target.value))}
                    className="w-full accent-violet-700"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'fr' ? 'Estimation mensuelle brute' : 'Estimated monthly ad revenue'}
                  </p>
                  <p className="text-3xl font-semibold font-display tabular-nums text-violet-700 dark:text-violet-400">
                    {lang === 'fr'
                      ? `${Math.round(estSiteMonthly).toLocaleString('fr-FR')} €`
                      : `$${Math.round(estSiteMonthly).toLocaleString('en-US')}`}
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  RPM {blendedRpm.toFixed(2)}
                </span>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
