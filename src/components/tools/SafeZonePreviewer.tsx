import { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Upload } from 'lucide-react';
import type { Lang } from '../../types';
import { ASSETS } from '../../lib/constants';

interface SafeZonePreviewerProps {
  lang: Lang;
}

type FormatMode = 'youtube_thumb' | 'tiktok' | 'reels' | 'shorts';

export function SafeZonePreviewer({ lang }: SafeZonePreviewerProps) {
  const [mode, setMode] = useState<FormatMode>('youtube_thumb');
  const [imageUrl, setImageUrl] = useState<string>(ASSETS.thumbnailSample);
  const [showZones, setShowZones] = useState(true);
  const [videoTitle, setVideoTitle] = useState(
    lang === 'fr'
      ? 'Comment filmer en basse lumière avec un seul projecteur (Guide complet 2026)'
      : 'How to film clean blue-hour footage with one lamp (Complete 2026 Guide)'
  );
  const [channelName, setChannelName] = useState('Claire Moreau');
  const [duration, setDuration] = useState('12:48');
  const [imgError, setImgError] = useState(false);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgError(false);
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const isVertical = mode !== 'youtube_thumb';

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Aperçu & Zones Sûres' : 'Safe-Zone & Thumbnail Check'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Importez votre image localement (aucun envoi serveur) pour vérifier qu’aucun texte ne passe sous les boutons TikTok, Reels, Shorts ou le minuteur YouTube.'
            : 'Drop any image locally (never leaves your browser) to confirm text stays clear of TikTok, Reels, Shorts UI overlays and YouTube timestamps.'}
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {[
            { id: 'youtube_thumb', label: 'YouTube 16:9' },
            { id: 'tiktok', label: 'TikTok 9:16' },
            { id: 'reels', label: 'Reels 9:16' },
            { id: 'shorts', label: 'Shorts 9:16' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as FormatMode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                mode === tab.id
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowZones((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {showZones ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
            {showZones
              ? lang === 'fr'
                ? 'Masquer zones'
                : 'Hide overlays'
              : lang === 'fr'
                ? 'Afficher zones'
                : 'Show overlays'}
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            {lang === 'fr' ? 'Importer une image' : 'Upload image'}
            <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={() => {
              setImgError(false);
              setImageUrl(ASSETS.thumbnailSample);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {lang === 'fr' ? 'Exemple' : 'Sample'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Preview Stage */}
        <section className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          {!isVertical ? (
            <div className="space-y-6">
              {/* Desktop Card Preview */}
              <div className="max-w-xl mx-auto space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {!imgError ? (
                    <img
                      src={imageUrl}
                      alt={lang === 'fr' ? 'Aperçu miniature YouTube' : 'YouTube thumbnail preview'}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                      {lang === 'fr' ? 'Image indisponible' : 'Image unavailable'}
                    </div>
                  )}

                  {showZones && (
                    <>
                      <div className="absolute inset-x-0 top-0 h-10 bg-red-600/20 border-b border-dashed border-red-400 flex items-center px-3 text-[11px] font-mono text-white">
                        {lang === 'fr' ? 'Zone hover lecteur' : 'Hover action bar'}
                      </div>
                      <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/85 text-white font-mono text-xs tabular-nums">
                        {duration || '12:48'}
                      </div>
                      <div className="absolute bottom-0 right-0 w-24 h-12 border-t border-l border-dashed border-amber-400 bg-amber-500/20 pointer-events-none" />
                    </>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {channelName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                      {videoTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {channelName} · 48K {lang === 'fr' ? 'vues' : 'views'} · {lang === 'fr' ? 'il y a 2 jours' : '2 days ago'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="relative w-[290px] sm:w-[320px] aspect-[9/16] rounded-[28px] overflow-hidden bg-slate-950 border-4 border-slate-800">
                {!imgError ? (
                  <img
                    src={imageUrl}
                    alt="Vertical video safe zone preview"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : null}

                {showZones && (
                  <>
                    {/* Safe Center Box */}
                    <div className="absolute inset-x-3 top-[12%] bottom-[26%] border border-dashed border-emerald-400/90 pointer-events-none">
                      <span className="inline-block m-1.5 px-1.5 py-0.5 rounded bg-emerald-950/75 text-emerald-200 font-mono text-[10px]">
                        {lang === 'fr' ? 'Zone sûre texte' : 'Text safe zone'}
                      </span>
                    </div>

                    {/* Top UI */}
                    <div className="absolute inset-x-0 top-0 h-[11%] bg-black/45 px-4 pt-3 flex items-start justify-between text-white text-xs font-medium">
                      <span>{mode === 'tiktok' ? 'Following · For You' : mode === 'reels' ? 'Reels' : 'Shorts'}</span>
                      <span className="font-mono text-[10px] opacity-80">UI</span>
                    </div>

                    {/* Right Action Rail */}
                    <div className="absolute right-0 bottom-[16%] w-14 h-[42%] bg-red-500/25 border-l border-dashed border-red-300 flex flex-col items-center justify-around py-3 text-[10px] font-mono text-white">
                      <span>Like</span>
                      <span>Cmt</span>
                      <span>Save</span>
                      <span>Shr</span>
                    </div>

                    {/* Bottom Caption Area */}
                    <div className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-black/85 via-black/55 to-transparent p-4 flex flex-col justify-end text-white">
                      <div className="text-xs font-semibold">@{channelName.toLowerCase().replace(/\s+/g, '')}</div>
                      <p className="text-[11px] leading-snug opacity-90 line-clamp-2 mt-0.5 pr-12">{videoTitle}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Controls */}
        <section className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'fr' ? 'Paramètres de simulation' : 'Simulation details'}
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="sz-title" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Titre ou légende' : 'Title or caption'}
            </label>
            <textarea
              id="sz-title"
              rows={3}
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {videoTitle.length} / 60 {lang === 'fr' ? 'caractères idéaux YouTube' : 'ideal YouTube chars'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sz-channel" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Nom de la chaîne' : 'Channel / handle'}
            </label>
            <input
              id="sz-channel"
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          {!isVertical && (
            <div className="space-y-1.5">
              <label htmlFor="sz-duration" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Durée affichée' : 'Timestamp badge'}
              </label>
              <input
                id="sz-duration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              {lang === 'fr' ? 'Dimensions recommandées' : 'Recommended export sizes'}
            </p>
            <p className="font-mono tabular-nums">YouTube Thumbnail: 1280 × 720 (16:9)</p>
            <p className="font-mono tabular-nums">TikTok / Reels / Shorts: 1080 × 1920 (9:16)</p>
            <p className="font-mono tabular-nums">Instagram Carousel: 1080 × 1350 (4:5)</p>
          </div>
        </section>
      </div>
    </div>
  );
}
