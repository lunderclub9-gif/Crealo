import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Shuffle, Trash2 } from 'lucide-react';
import type { Lang, Platform, SavedSnippet } from '../../types';
import { HASHTAG_LIMITS, PLATFORM_LABELS } from '../../lib/constants';
import { deleteSnippet, listSavedSnippets, saveSnippet } from '../../lib/supabase';
import { CopyButton } from '../CopyButton';

interface HashtagToolProps {
  lang: Lang;
}

const PRESET_PACKS: Record<string, { labelEn: string; labelFr: string; tags: string[] }> = {
  creator: {
    labelEn: 'Creator & Video',
    labelFr: 'Création & Vidéo',
    tags: [
      '#contentcreator', '#videomarketing', '#editingtips', '#filmmaking',
      '#storytelling', '#shortformvideo', '#youtubetips', '#tiktokgrowth',
      '#reelsstrategy', '#creatorworkflow', '#behindthescenes', '#indiecreator',
    ],
  },
  tech: {
    labelEn: 'Tech & SaaS',
    labelFr: 'Tech & Logiciels',
    tags: [
      '#tech', '#productivity', '#webdev', '#saas', '#indiehacker',
      '#digitaltools', '#nocode', '#uxdesign', '#buildinpublic', '#minimaldesk',
      '#setup', '#softwaretips',
    ],
  },
  fitness: {
    labelEn: 'Fitness & Wellness',
    labelFr: 'Sport & Bien-être',
    tags: [
      '#fitness', '#workoutroutine', '#homeworkout', '#nutritiontips',
      '#strength', '#mobility', '#healthyhabits', '#morningroutine',
      '#runningcommunity', '#gymmotivation', '#recovery', '#wellness',
    ],
  },
  french: {
    labelEn: 'French Audience Pack',
    labelFr: 'Pack Audience Francophone',
    tags: [
      '#createurdecontenu', '#entrepreneuriat', '#marketingdigital', '#astuces',
      '#reseauxsociaux', '#montagevideo', '#productivite', '#conseilsmkt',
      '#youtubeur', '#reelsfrance', '#tiktokfrance', '#freelancefrance',
    ],
  },
};

function parseHashtags(raw: string): string[] {
  const tokens = raw
    .split(/[\s,;\n]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .map((item) => (item.startsWith('#') ? item : `#${item}`))
    .map((item) => item.replace(/[^#\p{L}\p{N}_]/gu, ''))
    .filter((item) => item.length > 1);
  return Array.from(new Set(tokens));
}

export function HashtagTool({ lang }: HashtagToolProps) {
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [rawInput, setRawInput] = useState(
    '#contentcreator #videomarketing #editingtips #shortformvideo #filmmaking #indiecreator #creatorworkflow'
  );
  const [packName, setPackName] = useState('');
  const [savedPacks, setSavedPacks] = useState<SavedSnippet[]>([]);

  useEffect(() => {
    listSavedSnippets('hashtag_set').then(setSavedPacks);
  }, []);

  const uniqueTags = useMemo(() => parseHashtags(rawInput), [rawInput]);
  const rawTokenCount = rawInput
    .split(/[\s,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const duplicatesRemoved = Math.max(0, rawTokenCount - uniqueTags.length);
  const limits = HASHTAG_LIMITS[platform];
  const outputText = uniqueTags.join(' ');

  const statusTone =
    uniqueTags.length > limits.max
      ? 'text-red-700 dark:text-red-400'
      : uniqueTags.length > limits.optimal
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-emerald-700 dark:text-emerald-400';

  const statusLabel =
    uniqueTags.length > limits.max
      ? lang === 'fr'
        ? `Au-dessus de la limite (${limits.max} max)`
        : `Above platform limit (${limits.max} max)`
      : uniqueTags.length > limits.optimal
        ? lang === 'fr'
          ? `Valide, mais au-delà de l’optimal (${limits.optimal})`
          : `Valid, above optimal range (${limits.optimal})`
        : lang === 'fr'
          ? `Zone optimale (${limits.optimal} recommandés)`
          : `Optimal range (${limits.optimal} recommended)`;

  const handleShuffle = () => {
    const arr = [...uniqueTags];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setRawInput(arr.join(' '));
  };

  const handleAppendPack = (tags: string[]) => {
    const combined = Array.from(new Set([...uniqueTags, ...tags]));
    setRawInput(combined.join(' '));
  };

  const handleSavePack = async () => {
    if (!uniqueTags.length) return;
    const saved = await saveSnippet({
      kind: 'hashtag_set',
      platform,
      title: packName.trim() || `${PLATFORM_LABELS[platform]} (${uniqueTags.length})`,
      content: outputText,
      lang,
    });
    setSavedPacks((prev) => [saved, ...prev]);
    setPackName('');
  };

  const handleDeletePack = async (id: string) => {
    await deleteSnippet(id);
    setSavedPacks((prev) => prev.filter((item) => item.id !== id));
  };

  const progressPct = Math.min(100, (uniqueTags.length / limits.max) * 100);

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Banque & Mixeur de Hashtags' : 'Hashtag Vault & Mixer'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Nettoyez automatiquement les doublons, vérifiez les limites par plateforme et sauvegardez vos ensembles réutilisables.'
            : 'Deduplicate messy lists, verify optimal platform limits, shuffle combinations, and save reusable sets.'}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
              {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    platform === p
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {PLATFORM_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="hashtag-input" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Collez vos mots-clés ou hashtags' : 'Paste keywords or hashtags'}
            </label>
            <textarea
              id="hashtag-input"
              rows={5}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="#youtube #editing, filmmaking..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono leading-relaxed"
            />
          </div>

          {/* Progress Meter */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={`font-medium ${statusTone}`}>{statusLabel}</span>
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {uniqueTags.length} / {limits.max}
                {duplicatesRemoved > 0
                  ? ` · ${duplicatesRemoved} ${lang === 'fr' ? 'doublon(s) retiré(s)' : 'duplicate(s) removed'}`
                  : ''}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  uniqueTags.length > limits.max
                    ? 'bg-red-600'
                    : uniqueTags.length > limits.optimal
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Starter Packs */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {lang === 'fr' ? 'Ajouter un pack thématique' : 'Append starter pack'}
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(PRESET_PACKS).map(([key, pack]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleAppendPack(pack.tags)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-violet-600 hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer"
                >
                  + {lang === 'fr' ? pack.labelFr : pack.labelEn}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Clean Output & Save */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'fr' ? 'Liste nettoyée' : 'Cleaned output'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'fr' ? 'Mélanger' : 'Shuffle'}
              </button>
              <CopyButton text={outputText} lang={lang} />
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 min-h-[120px] font-mono text-xs leading-7 text-slate-800 dark:text-slate-200 break-words">
            {outputText || (lang === 'fr' ? 'Aucun hashtag pour le moment.' : 'No hashtags yet.')}
          </div>

          <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              value={packName}
              onChange={(e) => setPackName(e.target.value)}
              placeholder={lang === 'fr' ? 'Nom de la collection...' : 'Collection name...'}
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleSavePack}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              {lang === 'fr' ? 'Sauver' : 'Save'}
            </button>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setRawInput('')}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
            >
              {lang === 'fr' ? 'Vider l’éditeur' : 'Clear editor'}
            </button>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {outputText.length} {lang === 'fr' ? 'car.' : 'chars'}
            </span>
          </div>
        </section>
      </div>

      {/* Saved Collections */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Collections enregistrées' : 'Saved hashtag collections'}
        </h2>
        {savedPacks.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? 'Enregistrez vos meilleurs ensembles pour les réutiliser en un clic.'
              : 'Save your top hashtag sets here for one-click reuse.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {savedPacks.map((pack) => (
              <div key={pack.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {pack.title}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      · {PLATFORM_LABELS[pack.platform]}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-slate-600 dark:text-slate-400 truncate">
                    {pack.content}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRawInput(pack.content)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {lang === 'fr' ? 'Charger' : 'Load'}
                  </button>
                  <CopyButton text={pack.content} lang={lang} />
                  <button
                    type="button"
                    onClick={() => handleDeletePack(pack.id)}
                    aria-label={lang === 'fr' ? 'Supprimer' : 'Delete'}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
