import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';
import type { Lang, Platform } from '../../types';
import { PLATFORM_CHAR_LIMITS, PLATFORM_LABELS } from '../../lib/constants';
import { CopyButton } from '../CopyButton';

interface UtilitiesToolProps {
  lang: Lang;
}

type UtilTab = 'qr_utm' | 'counter' | 'ratio';

const PRESET_RATIOS = [
  { label: '16:9 (YouTube / Desktop)', w: 16, h: 9, baseWidth: 1920 },
  { label: '9:16 (TikTok / Reels / Shorts)', w: 9, h: 16, baseWidth: 1080 },
  { label: '4:5 (Instagram Feed Portrait)', w: 4, h: 5, baseWidth: 1080 },
  { label: '1:1 (Square Post / Avatar)', w: 1, h: 1, baseWidth: 1080 },
  { label: '21:9 (Cinema Banner)', w: 21, h: 9, baseWidth: 2560 },
];

export function UtilitiesTool({ lang }: UtilitiesToolProps) {
  const [tab, setTab] = useState<UtilTab>('qr_utm');

  // QR + UTM Builder
  const [baseUrl, setBaseUrl] = useState('https://crealo.app');
  const [utmSource, setUtmSource] = useState('youtube');
  const [utmMedium, setUtmMedium] = useState('video_description');
  const [utmCampaign, setUtmCampaign] = useState('spring_launch');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Character Counter
  const [sampleText, setSampleText] = useState(
    lang === 'fr'
      ? 'Découvrez comment structurer vos scripts courts en moins de 10 minutes avec cette méthode simple.'
      : 'Learn how to structure sharper short-form scripts in under 10 minutes with this repeatable outline.'
  );

  // Ratio Calculator
  const [ratioW, setRatioW] = useState(16);
  const [ratioH, setRatioH] = useState(9);
  const [targetWidth, setTargetWidth] = useState(1920);

  const builtUrl = useMemo(() => {
    try {
      const normalized = /^https?:\/\//i.test(baseUrl.trim()) ? baseUrl.trim() : `https://${baseUrl.trim()}`;
      const u = new URL(normalized);
      if (utmSource.trim()) u.searchParams.set('utm_source', utmSource.trim());
      if (utmMedium.trim()) u.searchParams.set('utm_medium', utmMedium.trim());
      if (utmCampaign.trim()) u.searchParams.set('utm_campaign', utmCampaign.trim());
      return u.toString();
    } catch {
      return baseUrl;
    }
  }, [baseUrl, utmSource, utmMedium, utmCampaign]);

  useEffect(() => {
    if (tab !== 'qr_utm' || !builtUrl.trim()) return;
    let cancelled = false;
    QRCode.toDataURL(builtUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [builtUrl, tab]);

  const wordCount = sampleText.trim() ? sampleText.trim().split(/\s+/).length : 0;
  const readingSeconds = Math.max(1, Math.round((wordCount / 150) * 60));
  const computedHeight = ratioW > 0 ? Math.round((targetWidth * ratioH) / ratioW) : 0;

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `crealo-qr-${utmCampaign || 'link'}.png`;
    a.click();
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'QR Code, Ratios & Liens UTM' : 'QR Code, Ratio & UTM Utilities'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {lang === 'fr'
            ? 'Trois outils rapides du quotidien : générateur UTM + QR Code PNG, compteur multi-plateformes et calculateur de résolutions vidéo.'
            : 'Three fast everyday helpers: UTM campaign link builder with instant PNG QR code, live platform character checker, and aspect-ratio calculator.'}
        </p>
      </header>

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit overflow-x-auto max-w-full">
        {[
          { id: 'qr_utm', label: lang === 'fr' ? 'QR Code & UTM' : 'QR & UTM Builder' },
          { id: 'counter', label: lang === 'fr' ? 'Compteur caractères' : 'Character Limits' },
          { id: 'ratio', label: lang === 'fr' ? 'Ratios & Pixels' : 'Aspect Ratio' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as UtilTab)}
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

      {tab === 'qr_utm' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="utm-url" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'URL de destination' : 'Destination URL'}
              </label>
              <input
                id="utm-url"
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="utm-src" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Source (utm_source)
                </label>
                <input
                  id="utm-src"
                  type="text"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="utm-med" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Medium (utm_medium)
                </label>
                <input
                  id="utm-med"
                  type="text"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="utm-camp" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Campaign (utm_campaign)
                </label>
                <input
                  id="utm-camp"
                  type="text"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {lang === 'fr' ? 'Lien suivi prêt à partager' : 'Tracked link'}
                </span>
                <CopyButton text={builtUrl} lang={lang} />
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs break-all text-slate-800 dark:text-slate-200">
                {builtUrl}
              </div>
            </div>
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col items-center gap-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {lang === 'fr' ? 'QR Code généré localement' : 'Instant QR Code'}
            </h2>
            <div className="p-3 rounded-xl border border-slate-200 bg-white">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Generated QR Code" className="w-48 h-48 block" />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-500">
                  {lang === 'fr' ? 'Entrez une URL valide' : 'Enter a valid URL'}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              {lang === 'fr' ? 'Télécharger PNG' : 'Download PNG'}
            </button>
          </section>
        </div>
      )}

      {tab === 'counter' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <textarea
              rows={5}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 leading-relaxed"
            />
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              <span>
                <strong className="text-slate-900 dark:text-slate-100">{sampleText.length}</strong>{' '}
                {lang === 'fr' ? 'caractères' : 'characters'}
              </span>
              <span>
                <strong className="text-slate-900 dark:text-slate-100">{wordCount}</strong>{' '}
                {lang === 'fr' ? 'mots' : 'words'}
              </span>
              <span>
                ~<strong className="text-slate-900 dark:text-slate-100">{readingSeconds}s</strong>{' '}
                {lang === 'fr' ? 'voix off' : 'voiceover'}
              </span>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(Object.keys(PLATFORM_CHAR_LIMITS) as Platform[]).flatMap((platform) =>
              PLATFORM_CHAR_LIMITS[platform].map((spec) => {
                const over = sampleText.length > spec.limit;
                const pct = Math.min(100, (sampleText.length / spec.limit) * 100);
                return (
                  <div
                    key={spec.name}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {PLATFORM_LABELS[platform]} · {lang === 'fr' ? spec.labelFr : spec.labelEn}
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          over ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-500'
                        }`}
                      >
                        {sampleText.length}/{spec.limit}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${over ? 'bg-red-600' : 'bg-violet-700 dark:bg-violet-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === 'ratio' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {PRESET_RATIOS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setRatioW(preset.w);
                  setRatioH(preset.h);
                  setTargetWidth(preset.baseWidth);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-600 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ar-w" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Ratio largeur' : 'Aspect width'}
              </label>
              <input
                id="ar-w"
                type="number"
                min={1}
                value={ratioW}
                onChange={(e) => setRatioW(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ar-h" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Ratio hauteur' : 'Aspect height'}
              </label>
              <input
                id="ar-h"
                type="number"
                min={1}
                value={ratioH}
                onChange={(e) => setRatioH(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ar-px" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'fr' ? 'Largeur cible (px)' : 'Target width (px)'}
              </label>
              <input
                id="ar-px"
                type="number"
                min={100}
                value={targetWidth}
                onChange={(e) => setTargetWidth(Math.max(100, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'fr' ? 'Résolution exacte' : 'Exact export resolution'}
              </p>
              <p className="text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {targetWidth} × {computedHeight} px
              </p>
            </div>
            <CopyButton text={`${targetWidth}x${computedHeight}`} lang={lang} size="md" />
          </div>
        </section>
      )}
    </div>
  );
}
