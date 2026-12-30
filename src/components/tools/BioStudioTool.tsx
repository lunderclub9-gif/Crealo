import { useState } from 'react';
import { Download, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import type { BioProfileData, Lang } from '../../types';
import { ASSETS } from '../../lib/constants';
import { CopyButton } from '../CopyButton';

interface BioStudioToolProps {
  lang: Lang;
}

const ACCENTS = ['#1D4ED8', '#0F172A', '#0F766E', '#B45309', '#BE123C'];

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildStandaloneHtml(profile: BioProfileData): string {
  const linksMarkup = profile.links
    .map(
      (link) =>
        `    <a class="link" href="${escapeHtml(safeUrl(link.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(
          link.label
        )}</a>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.displayName)} — Links</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; display: flex; justify-content: center; padding: 48px 16px; }
    .card { width: 100%; max-width: 420px; text-align: center; }
    h1 { margin: 16px 0 4px; font-size: 22px; }
    .handle { color: #64748b; font-size: 14px; margin-bottom: 12px; }
    .bio { font-size: 14px; line-height: 1.5; color: #334155; margin-bottom: 24px; white-space: pre-line; }
    .link { display: block; text-decoration: none; background: ${escapeHtml(profile.accentColor)}; color: #fff; padding: 14px 18px; border-radius: 10px; margin-bottom: 12px; font-weight: 600; font-size: 14px; }
  </style>
</head>
<body>
  <main class="card">
    <h1>${escapeHtml(profile.displayName)}</h1>
    <div class="handle">@${escapeHtml(profile.handle.replace(/^@/, ''))}</div>
    <p class="bio">${escapeHtml(profile.bio)}</p>
${linksMarkup}
  </main>
</body>
</html>`;
}

export function BioStudioTool({ lang }: BioStudioToolProps) {
  const [platformView, setPlatformView] = useState<'instagram' | 'tiktok' | 'linkpage'>('linkpage');
  const [profile, setProfile] = useState<BioProfileData>({
    displayName: 'Claire Moreau',
    handle: 'clairecreates',
    category: lang === 'fr' ? 'Vidéaste & Créatrice' : 'Filmmaker & Creator',
    bio:
      lang === 'fr'
        ? 'Tutoriels montage, setup minimaliste et coulisses vidéo.\nNouvelle vidéo chaque mardi.'
        : 'Editing breakdowns, minimal desk setups, and filmmaking notes.\nNew video every Tuesday.',
    avatarUrl: ASSETS.creatorAvatar,
    accentColor: '#1D4ED8',
    links: [
      { id: '1', label: lang === 'fr' ? 'Dernière vidéo YouTube' : 'Latest YouTube Video', url: 'https://youtube.com' },
      { id: '2', label: lang === 'fr' ? 'Pack de LUTs gratuit' : 'Free Color Grading LUTs', url: 'https://example.com/luts' },
      { id: '3', label: lang === 'fr' ? 'Collaboration / Media kit' : 'Sponsorship Media Kit', url: 'https://example.com/kit' },
    ],
  });
  const [avatarFailed, setAvatarFailed] = useState(false);

  const bioLimit = platformView === 'tiktok' ? 80 : 150;
  const overLimit = platformView !== 'linkpage' && profile.bio.length > bioLimit;

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarFailed(false);
        setProfile((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const addLink = () => {
    setProfile((prev) => ({
      ...prev,
      links: [
        ...prev.links,
        { id: crypto.randomUUID(), label: lang === 'fr' ? 'Nouveau lien' : 'New link', url: 'https://' },
      ],
    }));
  };

  const updateLink = (id: string, key: 'label' | 'url', value: string) => {
    setProfile((prev) => ({
      ...prev,
      links: prev.links.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }));
  };

  const removeLink = (id: string) => {
    setProfile((prev) => ({ ...prev, links: prev.links.filter((item) => item.id !== id) }));
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneHtml(profile);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.handle.replace(/[^a-z0-9_-]/gi, '') || 'links'}-bio.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Studio Bio & Page de Liens' : 'Bio & Link-in-Bio Builder'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Testez vos limites de bio Instagram et TikTok, puis exportez une page Link-in-Bio HTML autonome à héberger gratuitement sur Vercel.'
            : 'Check Instagram and TikTok bio cutoffs in real time, then export a standalone Link-in-Bio HTML file ready to host free on Vercel.'}
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="bio-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Nom affiché' : 'Display name'}
              </label>
              <input
                id="bio-name"
                type="text"
                value={profile.displayName}
                onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bio-handle" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Identifiant (@)' : 'Handle (@)'}
              </label>
              <input
                id="bio-handle"
                type="text"
                value={profile.handle}
                onChange={(e) => setProfile((p) => ({ ...p, handle: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label htmlFor="bio-category" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Rôle / Catégorie' : 'Category'}
              </label>
              <input
                id="bio-category"
                type="text"
                value={profile.category}
                onChange={(e) => setProfile((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" aria-hidden="true" />
              {lang === 'fr' ? 'Importer une photo' : 'Upload avatar'}
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="bio-text" className="font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Texte de bio' : 'Bio text'}
              </label>
              <span className={`font-mono tabular-nums ${overLimit ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-500'}`}>
                {profile.bio.length}
                {platformView !== 'linkpage' ? ` / ${bioLimit}` : ''}
              </span>
            </div>
            <textarea
              id="bio-text"
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <div className="flex justify-end">
              <CopyButton text={profile.bio} lang={lang} label={lang === 'fr' ? 'Copier la bio' : 'Copy bio'} />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Couleur des boutons' : 'Button accent color'}
            </span>
            <div className="flex items-center gap-2.5">
              {ACCENTS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, accentColor: hex }))}
                  aria-label={`Color ${hex}`}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                    profile.accentColor === hex ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'fr' ? 'Liens de la page' : 'Bio links'}
              </h2>
              <button
                type="button"
                onClick={addLink}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'fr' ? 'Ajouter un lien' : 'Add link'}
              </button>
            </div>

            <div className="space-y-2.5">
              {profile.links.map((link) => (
                <div key={link.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => updateLink(link.id, 'label', e.target.value)}
                    placeholder={lang === 'fr' ? 'Libellé' : 'Label'}
                    className="sm:col-span-5 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) => updateLink(link.id, 'url', e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-6 px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(link.id)}
                    aria-label={lang === 'fr' ? 'Retirer le lien' : 'Remove link'}
                    className="sm:col-span-1 p-2 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 flex justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              {lang === 'fr' ? 'Télécharger page HTML' : 'Download HTML page'}
            </button>
            <CopyButton
              text={buildStandaloneHtml(profile)}
              lang={lang}
              label={lang === 'fr' ? 'Copier le HTML' : 'Copy HTML'}
              size="md"
            />
          </div>
        </section>

        {/* Live Phone Preview */}
        <section className="xl:col-span-5 space-y-4">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
            {[
              { id: 'linkpage', label: 'Link-in-Bio' },
              { id: 'instagram', label: 'Instagram' },
              { id: 'tiktok', label: 'TikTok' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlatformView(tab.id as typeof platformView)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  platformView === tab.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-[28px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-6 max-w-[360px] mx-auto shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {!avatarFailed ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-lg text-slate-600 dark:text-slate-300">
                    {profile.displayName.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
                {profile.displayName || 'Your Name'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{profile.handle.replace(/^@/, '')} · {profile.category}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {platformView !== 'linkpage' ? profile.bio.slice(0, bioLimit) : profile.bio}
              </p>
              {overLimit && (
                <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                  {lang === 'fr'
                    ? `Tronqué à ${bioLimit} caractères sur ${platformView === 'tiktok' ? 'TikTok' : 'Instagram'}`
                    : `Truncated at ${bioLimit} characters on ${platformView === 'tiktok' ? 'TikTok' : 'Instagram'}`}
                </p>
              )}

              {platformView === 'linkpage' ? (
                <div className="mt-5 w-full space-y-2.5">
                  {profile.links.map((link) => (
                    <a
                      key={link.id}
                      href={safeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-xs font-medium text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: profile.accentColor }}
                    >
                      <span className="truncate">{link.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              ) : (
                <div className="mt-5 w-full grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 text-center">
                  <div>
                    <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">128</div>
                    <div className="text-[11px] text-slate-500">{lang === 'fr' ? 'Posts' : 'Posts'}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">14.2K</div>
                    <div className="text-[11px] text-slate-500">{lang === 'fr' ? 'Abonnés' : 'Followers'}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">342</div>
                    <div className="text-[11px] text-slate-500">{lang === 'fr' ? 'Suivis' : 'Following'}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
