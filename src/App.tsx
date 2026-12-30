import { useEffect, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  Hash,
  LayoutGrid,
  Lightbulb,
  Menu,
  Moon,
  QrCode,
  Scan,
  Settings2,
  Sparkles,
  Sun,
  UserSquare2,
  X,
} from 'lucide-react';
import type { Lang, RouteId } from './types';
import { TRANSLATIONS } from './i18n/translations';
import { AdSlot } from './components/AdSlot';
import { Overview } from './components/Overview';
import { IdeaLibraryTool } from './components/tools/IdeaLibraryTool';
import { HookCaptionTool } from './components/tools/HookCaptionTool';
import { HashtagTool } from './components/tools/HashtagTool';
import { BioStudioTool } from './components/tools/BioStudioTool';
import { SafeZonePreviewer } from './components/tools/SafeZonePreviewer';
import { CalculatorsTool } from './components/tools/CalculatorsTool';
import { ContentPlannerTool } from './components/tools/ContentPlannerTool';
import { UtilitiesTool } from './components/tools/UtilitiesTool';
import { DeployMonetizeGuide } from './components/DeployMonetizeGuide';
import { LegalPages } from './components/LegalPages';

const LANG_KEY = 'crealo_lang_v1';
const THEME_KEY = 'crealo_theme_v1';
const CONSENT_KEY = 'crealo_ad_consent_v1';
const AD_PREVIEW_KEY = 'crealo_ad_preview_v1';

declare global {
  interface Window {
    adsbygoogle?: (unknown[] & { pauseAdRequests?: number; requestNonPersonalizedAds?: number });
  }
}

const TOOL_NAV: { id: RouteId; Icon: typeof LayoutGrid }[] = [
  { id: 'overview', Icon: LayoutGrid },
  { id: 'ideas', Icon: Lightbulb },
  { id: 'hooks', Icon: Sparkles },
  { id: 'hashtags', Icon: Hash },
  { id: 'bio', Icon: UserSquare2 },
  { id: 'preview', Icon: Scan },
  { id: 'calculators', Icon: Calculator },
  { id: 'planner', Icon: CalendarDays },
  { id: 'utilities', Icon: QrCode },
];

const SITE_NAV: { id: RouteId; Icon: typeof Settings2 }[] = [
  { id: 'deploy', Icon: Settings2 },
];

function getInitialLang(): Lang {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'en' || stored === 'fr') return stored;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('fr')) {
      return 'fr';
    }
  } catch {
    // Default safely to English
  }
  return 'en';
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // Default safely to light
  }
  return 'light';
}

export function recordToolUsage(id: RouteId): void {
  if (id === 'overview' || id === 'deploy' || id === 'privacy' || id === 'terms' || id === 'about' || id === 'contact') {
    return;
  }
  try {
    const raw = localStorage.getItem('crealo_recent_tools_v1');
    const parsed: string[] = raw ? JSON.parse(raw) : [];
    const next = [id, ...parsed.filter((x) => x !== id)].slice(0, 6);
    localStorage.setItem('crealo_recent_tools_v1', JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [route, setRoute] = useState<RouteId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [showAdPreviews, setShowAdPreviews] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(AD_PREVIEW_KEY);
      return stored === 'true';
    } catch {
      return false;
    }
  });

  const [consentState, setConsentState] = useState<'granted' | 'denied' | 'unset'>(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (stored === 'granted' || stored === 'denied') return stored;
    } catch {
      // Ignore storage access errors
    }
    return 'unset';
  });

  const liveAdSenseConfigured = Boolean(
    (import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined)?.trim().startsWith('ca-pub-') &&
      !(import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined)?.includes('XXXX')
  );

  const [consentBannerOpen, setConsentBannerOpen] = useState(
    () => liveAdSenseConfigured && consentState === 'unset'
  );

  useEffect(() => {
    // Keep AdSense requests paused until the visitor accepts the site's ad choice.
    const queue = (window.adsbygoogle = window.adsbygoogle || []);
    queue.pauseAdRequests = consentState === 'granted' ? 0 : 1;
  }, [consentState]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const handleToggleAdPreviews = (val: boolean) => {
    setShowAdPreviews(val);
    try {
      localStorage.setItem(AD_PREVIEW_KEY, String(val));
    } catch {
      // Ignore
    }
  };

  const handleConsent = (choice: 'granted' | 'denied') => {
    setConsentState(choice);
    setConsentBannerOpen(false);
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore
    }
  };

  const navigate = (nextRoute: RouteId) => {
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    recordToolUsage(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = TRANSLATIONS[lang];

  const renderMainContent = () => {
    switch (route) {
      case 'overview':
        return (
          <Overview
            lang={lang}
            onNavigate={navigate}
            showAdPreviews={showAdPreviews}
            consentGranted={consentState === 'granted'}
          />
        );
      case 'ideas':
        return <IdeaLibraryTool lang={lang} onNavigate={navigate} />;
      case 'hooks':
        return <HookCaptionTool lang={lang} />;
      case 'hashtags':
        return <HashtagTool lang={lang} />;
      case 'bio':
        return <BioStudioTool lang={lang} />;
      case 'preview':
        return <SafeZonePreviewer lang={lang} />;
      case 'calculators':
        return <CalculatorsTool lang={lang} />;
      case 'planner':
        return <ContentPlannerTool lang={lang} />;
      case 'utilities':
        return <UtilitiesTool lang={lang} />;
      case 'deploy':
        return (
          <DeployMonetizeGuide
            lang={lang}
            showAdPreviews={showAdPreviews}
            onToggleAdPreviews={handleToggleAdPreviews}
          />
        );
      case 'privacy':
      case 'terms':
      case 'about':
      case 'contact':
        return <LegalPages page={route} lang={lang} />;
      default:
        return (
          <Overview
            lang={lang}
            onNavigate={navigate}
            showAdPreviews={showAdPreviews}
            consentGranted={consentState === 'granted'}
          />
        );
    }
  };

  const navButtonClass = (active: boolean) =>
    `group w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-all cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-gradient-to-r from-violet-600/15 to-indigo-500/10 text-violet-800 dark:text-violet-200 font-medium shadow-[inset_0_0_0_1px_rgba(139,92,246,0.25)]'
        : 'text-slate-700 dark:text-slate-300 hover:bg-violet-500/8 hover:text-violet-800 dark:hover:text-violet-200'
    }`;

  const BrandMark = () => (
    <button
      type="button"
      onClick={() => navigate('overview')}
      className="flex items-center gap-2.5 cursor-pointer group"
    >
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 shadow-[0_4px_18px_-4px_rgba(124,58,237,0.7)] transition-transform group-hover:scale-105">
        <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
        Crea<span className="text-gradient-brand">lo</span>
      </span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f6f9] dark:bg-[#0b0f1a] text-slate-900 dark:text-slate-100">
      {/* Ambient background glow (decorative only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-violet-500/15 blur-[120px] animate-pulse-glow" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-[110px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] shrink-0 border-r border-slate-200/80 dark:border-white/5 bg-white/80 dark:bg-[#0d1220]/90 backdrop-blur-sm sticky top-0 h-screen">
        <div className="h-14 px-5 border-b border-slate-200/80 dark:border-white/5 flex items-center">
          <BrandMark />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div className="space-y-1">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t.nav.sectionTools}
            </div>
            {TOOL_NAV.map(({ id, Icon }) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={navButtonClass(active)}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      active ? 'text-violet-600 dark:text-violet-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.nav.items[id]}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-4 border-t border-slate-100 dark:border-white/5">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t.nav.sectionSite}
            </div>
            {SITE_NAV.map(({ id, Icon }) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={navButtonClass(active)}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.nav.items[id]}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {route !== 'overview' && route !== 'deploy' && (
          <div className="p-3 border-t border-slate-100 dark:border-white/5">
            <AdSlot
              placement="sidebar"
              lang={lang}
              previewEnabled={showAdPreviews}
              consentGranted={consentState === 'granted'}
            />
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0d1220] h-full border-r border-slate-200/80 dark:border-white/5 flex flex-col shadow-2xl animate-scale-in">
            <div className="h-14 px-5 border-b border-slate-200/80 dark:border-white/5 flex items-center justify-between">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {[...TOOL_NAV, ...SITE_NAV].map(({ id, Icon }) => {
                const active = route === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 text-sm rounded-lg cursor-pointer transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-violet-600/15 to-indigo-500/10 text-violet-800 dark:text-violet-200 font-medium'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.nav.items[id]}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/5 bg-white/85 dark:bg-[#0d1220]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.header.menuOpen}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark />
            </div>
            <span className="hidden lg:inline text-sm text-slate-500 dark:text-slate-400 truncate">
              {t.brand} / <strong className="font-medium text-slate-900 dark:text-slate-100">{t.nav.items[route]}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher EN / FR */}
            <div className="flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
              {(['en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    lang === code
                      ? 'bg-white dark:bg-violet-600/30 text-violet-800 dark:text-violet-200 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={t.header.toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('deploy')}
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-medium rounded-lg btn-primary whitespace-nowrap shrink-0"
            >
              {t.header.deployCta}
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderMainContent()}
        </main>

        {/* Bottom AdSlot on Tool Views */}
        {route !== 'overview' && route !== 'deploy' && (
          <div className="w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
            <AdSlot
              placement="bottom"
              lang={lang}
              previewEnabled={showAdPreviews}
              consentGranted={consentState === 'granted'}
            />
          </div>
        )}

        {/* Legal & Compliance Footer */}
        <footer className="border-t border-slate-200/80 dark:border-white/5 bg-white/70 dark:bg-[#0d1220]/80 mt-8">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{t.brand}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{t.footer.tagline}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {(['about', 'contact', 'privacy', 'terms', 'deploy'] as RouteId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className="hover:text-slate-900 dark:hover:text-white hover:underline cursor-pointer whitespace-nowrap"
                >
                  {t.nav.items[id]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setConsentBannerOpen(true)}
                className="hover:text-slate-900 dark:hover:text-white hover:underline cursor-pointer whitespace-nowrap"
              >
                Cookies
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* GDPR / AdSense Cookie Bar */}
      {consentBannerOpen && (
        <div
          role="dialog"
          aria-label={lang === 'fr' ? 'Préférences de confidentialité' : 'Privacy preferences'}
          className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0d1220]/95 backdrop-blur-md px-4 py-3 animate-fade-up"
        >
          <div className="max-w-[1220px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.consent.message}{' '}
              <button
                type="button"
                onClick={() => {
                  setConsentBannerOpen(false);
                  navigate('privacy');
                }}
                className="text-violet-700 dark:text-violet-300 underline cursor-pointer"
              >
                {t.consent.privacyLink}
              </button>
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleConsent('denied')}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap"
              >
                {t.consent.decline}
              </button>
              <button
                type="button"
                onClick={() => handleConsent('granted')}
                className="px-3.5 py-1.5 text-xs font-medium rounded-lg btn-primary whitespace-nowrap"
              >
                {t.consent.accept}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
