import { useEffect, useState } from 'react';
import { Bookmark, RefreshCw, Trash2 } from 'lucide-react';
import type { Lang, Platform, SavedSnippet } from '../../types';
import { PLATFORM_LABELS } from '../../lib/constants';
import { deleteSnippet, listSavedSnippets, saveSnippet } from '../../lib/supabase';
import { CopyButton } from '../CopyButton';

interface HookCaptionToolProps {
  lang: Lang;
}

type Niche = 'tech' | 'fitness' | 'finance' | 'lifestyle' | 'business' | 'education';
type Tone = 'direct' | 'curious' | 'educational' | 'story';
type Framework = 'pas' | 'aida' | 'listicle';

const NICHES: Record<Niche, { en: string; fr: string }> = {
  tech: { en: 'Tech & Apps', fr: 'Tech & Outils' },
  fitness: { en: 'Fitness & Health', fr: 'Sport & Santé' },
  finance: { en: 'Finance & Career', fr: 'Finance & Carrière' },
  lifestyle: { en: 'Lifestyle & Travel', fr: 'Lifestyle & Voyage' },
  business: { en: 'Business & Marketing', fr: 'Business & Marketing' },
  education: { en: 'Education & Tips', fr: 'Pédagogie & Astuces' },
};

const TONES: Record<Tone, { en: string; fr: string }> = {
  direct: { en: 'Direct & Bold', fr: 'Direct & Percutant' },
  curious: { en: 'Curiosity Gap', fr: 'Curiosité' },
  educational: { en: 'Clear & Educational', fr: 'Clair & Pédagogique' },
  story: { en: 'Personal Story', fr: 'Récit personnel' },
};

const FRAMEWORKS: Record<Framework, { en: string; fr: string }> = {
  pas: { en: 'PAS (Problem · Agitate · Solve)', fr: 'PAS (Problème · Tension · Solution)' },
  aida: { en: 'AIDA (Attention · Interest · Desire · Action)', fr: 'AIDA (Attention · Intérêt · Désir · Action)' },
  listicle: { en: '3-Step Breakdown', fr: 'Format 3 Étapes' },
};

function buildHooks(lang: Lang, topic: string, platform: Platform, tone: Tone, audience: string): string[] {
  const t = topic.trim() || (lang === 'fr' ? 'votre contenu' : 'your content');
  const a = audience.trim() || (lang === 'fr' ? 'les créateurs' : 'creators');
  const p = PLATFORM_LABELS[platform];

  if (lang === 'fr') {
    const map: Record<Tone, string[]> = {
      direct: [
        `Arrêtez de perdre du temps sur ${t} avant d’avoir testé cette méthode.`,
        `La plupart des erreurs sur ${t} viennent d’un seul réglage que personne ne regarde.`,
        `Voici exactement comment ${a} peuvent obtenir de meilleurs résultats avec ${t} en 15 minutes.`,
        `Si je devais recommencer ${t} sur ${p} aujourd’hui, je ferais ces 3 choses d’abord.`,
      ],
      curious: [
        `Pourquoi 80 % des contenus sur ${t} stagnent dès les 3 premières secondes ?`,
        `J’ai testé 2 approches totalement opposées pour ${t}. Le résultat m’a surpris.`,
        `Personne ne parle de ce détail discret sur ${t}, et pourtant il change tout.`,
        `Ce que j’aurais aimé comprendre sur ${t} il y a 12 mois.`,
      ],
      educational: [
        `Le guide simple en 3 étapes pour maîtriser ${t} sans équipement coûteux.`,
        `3 règles concrètes que ${a} utilisent pour rendre ${t} plus efficace sur ${p}.`,
        `Comment structurer ${t} pour que votre audience reste jusqu’à la fin.`,
        `La checklist rapide à garder avant de publier sur ${t}.`,
      ],
      story: [
        `Il y a 6 mois, je pensais que ${t} ne marcherait jamais sur mon compte ${p}.`,
        `Une erreur de débutant sur ${t} m’a coûté des semaines — voici comment l’éviter.`,
        `J’ai failli abandonner ${t}. Puis j’ai simplifié une seule étape.`,
        `Voici ce qui a changé la donne entre mes anciens et mes nouveaux posts sur ${t}.`,
      ],
    };
    return map[tone];
  }

  const map: Record<Tone, string[]> = {
    direct: [
      `Stop guessing at ${t} before you fix this one bottleneck.`,
      `Most ${a} overcomplicate ${t} — here is the simple workflow that actually works.`,
      `If I restarted ${t} on ${p} from zero today, I would do these 3 things first.`,
      `You do not need expensive gear to get sharper results with ${t}.`,
    ],
    curious: [
      `Why do most posts about ${t} lose viewers inside the first 3 seconds?`,
      `I tested two opposite approaches to ${t} on ${p}. One beat the other decisively.`,
      `Almost nobody checks this subtle detail on ${t}, and it changes everything.`,
      `What I wish someone told me about ${t} a year ago.`,
    ],
    educational: [
      `The clean 3-step blueprint for mastering ${t} without burning out.`,
      `3 practical habits ${a} use to improve ${t} results on ${p}.`,
      `How to structure ${t} so people actually save and share your post.`,
      `Save this quick pre-publish checklist for your next ${t} piece.`,
    ],
    story: [
      `Six months ago, I assumed ${t} would never click for my ${p} audience.`,
      `One small mistake on ${t} cost me weeks of momentum — here is the fix.`,
      `I almost dropped ${t} altogether until I simplified one step.`,
      `Here is the exact shift that made my ${t} posts finally hold attention.`,
    ],
  };
  return map[tone];
}

function buildCaption(
  lang: Lang,
  topic: string,
  platform: Platform,
  niche: Niche,
  framework: Framework,
  hook: string
): string {
  const t = topic.trim() || (lang === 'fr' ? 'ce sujet' : 'this topic');
  const p = PLATFORM_LABELS[platform];

  if (lang === 'fr') {
    const tagLine = `#${niche} #${platform} #createurdecontenu #conseils`;
    if (framework === 'pas') {
      return `${hook}\n\nLe problème : beaucoup de créateurs passent des heures sur ${t} sans plan clair.\n\nCe qui freine vraiment la portée : l’absence de structure dans les premières lignes sur ${p}.\n\nLa solution simple :\n• Allez droit au point dès la première phrase\n• Illustrez avec un exemple concret et mesurable\n• Terminez par une question simple pour lancer la discussion\n\nEnregistrez ce post pour votre prochaine création et dites-moi en commentaire où vous bloquez.\n\n${tagLine}`;
    }
    if (framework === 'aida') {
      return `${hook}\n\nIntérêt : comprendre ${t} change la façon dont votre audience réagit à chaque publication.\n\nRésultat : un format plus lisible, plus d’enregistrements et une production plus rapide sur ${p}.\n\nAction : testez cette structure sur votre prochain post cette semaine et comparez votre rétention.\n\n${tagLine}`;
    }
    return `${hook}\n\n1. Préparez l’angle principal autour de ${t} en une phrase claire.\n2. Retirez tout remplissage avant votre meilleure idée.\n3. Ajoutez un appel à l’action utile (enregistrer, tester ou partager).\n\nQuelle étape allez-vous appliquer en premier ?\n\n${tagLine}`;
  }

  const tagLine = `#${niche} #${platform} #creatorworkflow #contenttips`;
  if (framework === 'pas') {
    return `${hook}\n\nThe problem: too many creators spend hours on ${t} without a repeatable structure.\n\nWhy it stalls: viewers decide in seconds whether your ${p} post earns their attention.\n\nThe simple fix:\n• Lead with the sharpest insight in line one\n• Back it up with one concrete, usable example\n• Close with one direct question that invites a reply\n\nSave this for your next upload and tell me which step you are testing first.\n\n${tagLine}`;
  }
  if (framework === 'aida') {
    return `${hook}\n\nInterest: once you streamline ${t}, producing consistent content feels far lighter.\n\nDesire: stronger retention, higher save rates, and less second-guessing on ${p}.\n\nAction: apply this outline to your next post this week and compare the results.\n\n${tagLine}`;
  }
  return `${hook}\n\n1. Define your single core takeaway on ${t} in one sentence.\n2. Trim any throat-clearing before your strongest visual or line.\n3. End with a helpful prompt (save, share, or reply with your setup).\n\nWhich step makes the biggest difference for you?\n\n${tagLine}`;
}

export function HookCaptionTool({ lang }: HookCaptionToolProps) {
  const [platform, setPlatform] = useState<Platform>('tiktok');
  const [niche, setNiche] = useState<Niche>('tech');
  const [tone, setTone] = useState<Tone>('direct');
  const [framework, setFramework] = useState<Framework>('pas');
  const [topic, setTopic] = useState(
    lang === 'fr' ? 'montage vidéo court' : 'short-form video editing'
  );
  const [audience, setAudience] = useState(lang === 'fr' ? 'les créateurs' : 'creators');
  const [variantOffset, setVariantOffset] = useState(0);
  const [selectedHookIndex, setSelectedHookIndex] = useState(0);
  const [savedList, setSavedList] = useState<SavedSnippet[]>([]);
  const [justSaved, setJustSaved] = useState<string | null>(null);

  useEffect(() => {
    listSavedSnippets('hook').then(setSavedList);
  }, []);

  const hooks = buildHooks(lang, topic, platform, tone, audience);
  const orderedHooks = [...hooks.slice(variantOffset % hooks.length), ...hooks.slice(0, variantOffset % hooks.length)];
  const activeHook = orderedHooks[selectedHookIndex] ?? orderedHooks[0];
  const caption = buildCaption(lang, topic, platform, niche, framework, activeHook);

  const handleSave = async (kind: 'hook' | 'caption', text: string, keyId: string) => {
    const saved = await saveSnippet({
      kind,
      platform,
      title: topic.trim().slice(0, 60) || PLATFORM_LABELS[platform],
      content: text,
      lang,
    });
    if (kind === 'hook') {
      setSavedList((prev) => [saved, ...prev]);
    }
    setJustSaved(keyId);
    window.setTimeout(() => setJustSaved(null), 1600);
  };

  const handleDelete = async (id: string) => {
    await deleteSnippet(id);
    setSavedList((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Studio Accroches & Légendes' : 'Hook & Caption Studio'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Générez instantanément des accroches à forte rétention et des légendes structurées selon votre plateforme et votre ton.'
            : 'Build high-retention opening hooks and structured captions tailored to your platform, niche, and tone — instantly in your browser.'}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300" htmlFor="hook-topic">
              {lang === 'fr' ? 'Sujet de votre vidéo / post' : 'Topic of your video or post'}
            </label>
            <input
              id="hook-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={lang === 'fr' ? 'ex. éclairage studio à petit budget' : 'e.g. budget desk lighting setup'}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300" htmlFor="hook-audience">
              {lang === 'fr' ? 'Audience cible' : 'Target audience'}
            </label>
            <input
              id="hook-audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder={lang === 'fr' ? 'ex. photographes débutants' : 'e.g. solo founders'}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300" htmlFor="hook-platform">
                {lang === 'fr' ? 'Plateforme' : 'Platform'}
              </label>
              <select
                id="hook-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                  <option key={p} value={p}>
                    {PLATFORM_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300" htmlFor="hook-niche">
                {lang === 'fr' ? 'Thématique' : 'Niche'}
              </label>
              <select
                id="hook-niche"
                value={niche}
                onChange={(e) => setNiche(e.target.value as Niche)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {(Object.keys(NICHES) as Niche[]).map((n) => (
                  <option key={n} value={n}>
                    {NICHES[n][lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Ton éditorial' : 'Tone'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TONES) as Tone[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTone(item)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    tone === item
                      ? 'border-violet-700 dark:border-violet-500 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {TONES[item][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300" htmlFor="hook-framework">
              {lang === 'fr' ? 'Structure de légende' : 'Caption structure'}
            </label>
            <select
              id="hook-framework"
              value={framework}
              onChange={(e) => setFramework(e.target.value as Framework)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {(Object.keys(FRAMEWORKS) as Framework[]).map((fw) => (
                <option key={fw} value={fw}>
                  {FRAMEWORKS[fw][lang]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setVariantOffset((n) => n + 1)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            {lang === 'fr' ? 'Varier l’ordre des accroches' : 'Shuffle hook order'}
          </button>
        </section>

        {/* Results */}
        <section className="xl:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'fr' ? 'Accroches suggérées' : 'Opening hooks'}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {PLATFORM_LABELS[platform]} · {TONES[tone][lang]}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {orderedHooks.map((hook, idx) => {
                const isSelected = idx === selectedHookIndex;
                return (
                  <div key={`${idx}-${hook.slice(0, 12)}`} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedHookIndex(idx)}
                      className={`text-left text-sm leading-relaxed flex-1 cursor-pointer ${
                        isSelected
                          ? 'text-violet-800 dark:text-violet-300 font-medium'
                          : 'text-slate-800 dark:text-slate-200 hover:text-violet-700 dark:hover:text-violet-400'
                      }`}
                    >
                      <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                        0{idx + 1}.
                      </span>
                      {hook}
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSave('hook', hook, `hook-${idx}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        {justSaved === `hook-${idx}`
                          ? lang === 'fr'
                            ? 'Enregistré'
                            : 'Saved'
                          : lang === 'fr'
                            ? 'Sauver'
                            : 'Save'}
                      </button>
                      <CopyButton text={hook} lang={lang} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {lang === 'fr' ? 'Légende complète prête à publier' : 'Ready-to-post caption'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {caption.length} {lang === 'fr' ? 'caractères' : 'characters'} · {FRAMEWORKS[framework][lang]}
                </p>
              </div>
              <CopyButton text={caption} lang={lang} size="md" />
            </div>

            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 rounded-lg p-4 border border-slate-200 dark:border-slate-800">
              {caption}
            </pre>
          </div>
        </section>
      </div>

      {/* Saved Vault */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'fr' ? 'Accroches sauvegardées' : 'Saved hook vault'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {savedList.length}
          </span>
        </div>

        {savedList.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? 'Cliquez sur « Sauver » à côté d’une accroche pour la garder dans votre coffre.'
              : 'Click "Save" beside any hook to keep it in your reusable vault.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {savedList.map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {PLATFORM_LABELS[item.platform]} · {item.lang.toUpperCase()}
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{item.content}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <CopyButton text={item.content} lang={lang} />
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={lang === 'fr' ? 'Supprimer' : 'Delete'}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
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
