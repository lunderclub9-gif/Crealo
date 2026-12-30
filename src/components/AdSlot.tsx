import { useEffect, useRef } from 'react';
import type { AdPlacement, Lang } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADSENSE_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined)?.trim() || '';

function readSlotId(value: string | undefined): string {
  const slotId = value?.trim() || '';
  // Ad unit IDs are numeric. Ignore example values so they never reach AdSense.
  return /^\d+$/.test(slotId) ? slotId : '';
}

const SLOT_MAP: Record<AdPlacement, string> = {
  top: readSlotId(import.meta.env.VITE_ADSENSE_SLOT_TOP as string | undefined),
  infeed: readSlotId(import.meta.env.VITE_ADSENSE_SLOT_INFEED as string | undefined),
  sidebar: readSlotId(import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR as string | undefined),
  bottom:
    readSlotId(import.meta.env.VITE_ADSENSE_SLOT_BOTTOM as string | undefined) ||
    readSlotId(import.meta.env.VITE_ADSENSE_SLOT_INFEED as string | undefined),
};

const isLiveAdSenseConfigured =
  Boolean(ADSENSE_CLIENT) && !ADSENSE_CLIENT.includes('XXXX') && ADSENSE_CLIENT.startsWith('ca-pub-');

let scriptInjected = false;

interface AdSlotProps {
  placement: AdPlacement;
  lang: Lang;
  previewEnabled: boolean;
  consentGranted: boolean;
  className?: string;
}

export function AdSlot({ placement, lang, previewEnabled, consentGranted, className = '' }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const t = TRANSLATIONS[lang].common;
  const slotId = SLOT_MAP[placement];
  const shouldLoadAdSense = isLiveAdSenseConfigured && consentGranted;
  const shouldRenderLive = shouldLoadAdSense && Boolean(slotId);

  useEffect(() => {
    if (!shouldLoadAdSense) return;

    if (!scriptInjected) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        ADSENSE_CLIENT
      )}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
      scriptInjected = true;
    }

    // Auto ads need only the publisher ID. Manual ad units additionally need
    // a slot ID and an <ins> element to initialize.
    if (shouldRenderLive && insRef.current?.getAttribute('data-adsbygoogle-status') !== 'done') {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense script may still be blocked by ad blockers; ignore silently
      }
    }
  }, [shouldLoadAdSense, shouldRenderLive, slotId]);

  if (!shouldRenderLive && !previewEnabled) {
    return null;
  }

  const dimensions: Record<AdPlacement, { height: string; format: string; label: string }> = {
    top: { height: 'min-h-[90px]', format: 'horizontal', label: '728 × 90 · Leaderboard' },
    infeed: { height: 'min-h-[100px]', format: 'auto', label: 'Responsive · In-Feed' },
    sidebar: { height: 'min-h-[250px]', format: 'rectangle', label: '300 × 250 · Rectangle' },
    bottom: { height: 'min-h-[90px]', format: 'auto', label: 'Responsive · Footer Unit' },
  };

  const spec = dimensions[placement];

  if (shouldRenderLive) {
    return (
      <div className={`w-full overflow-hidden ${className}`} aria-label={t.advertisement}>
        <div className="text-[11px] text-slate-400 dark:text-slate-500 mb-1 text-center">{t.advertisement}</div>
        <ins
          ref={insRef}
          className="adsbygoogle block"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slotId}
          data-ad-format={spec.format}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${spec.height} rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left ${className}`}
      aria-label={t.adPlaceholderLabel}
    >
      <div>
        <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {t.adPlaceholderLabel}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.adPlaceholderSub}</div>
      </div>
      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
        {spec.label}
      </span>
    </div>
  );
}
