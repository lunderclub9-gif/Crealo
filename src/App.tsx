import { useEffect, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  Hash,
  LayoutGrid,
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

  return (
    <div className="min-h-screen flex bg-[#f7f7f5] dark:bg-[#0b0f14] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161d] sticky top-0 h-screen">
        <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center">
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div className="space-y-1">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.nav.sectionTools}
            </div>
            {TOOL_NAV.map(({ id, Icon }) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.nav.items[id]}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.nav.sectionSite}
            </div>
            {SITE_NAV.map(({ id, Icon }) => {
              const active = route === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.nav.items[id]}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {route !== 'overview' && route !== 'deploy' && (
          <div className="p-3 border-t border-slate-100 dark:border-slate-800">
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
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#11161d] h-full border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-display text-lg font-bold">{t.brand}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 cursor-pointer"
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
                    className={`w-full flex items-center gap-3 px-3 py-3 text-sm rounded-lg cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-medium'
                        : 'text-slate-700 dark:text-slate-300'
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
        {/* Top Bar (Clean Single-Row) */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#11161d]/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.header.menuOpen}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="lg:hidden font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.brand}
            </button>
            <span className="hidden lg:inline text-sm text-slate-500 dark:text-slate-400 truncate">
              {t.brand} / <strong className="font-medium text-slate-900 dark:text-slate-100">{t.nav.items[route]}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher EN / FR */}
            <div className="flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              {(['en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    lang === code
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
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
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('deploy')}
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

        {/* Legal & Compliance Footer (Required for Google AdSense Approval) */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161d] mt-8">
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
                {lang === 'fr' ? 'Cookies' : 'Cookies'}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Slim GDPR / AdSense Cookie Bar (Only shown when live AdSense needs consent or toggled via footer) */}
      {consentBannerOpen && (
        <div
          role="dialog"
          aria-label={lang === 'fr' ? 'Préférences de confidentialité' : 'Privacy preferences'}
          className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#11161d]/95 backdrop-blur-xs px-4 py-3"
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
                className="text-blue-700 dark:text-blue-400 underline cursor-pointer"
              >
                {t.consent.privacyLink}
              </button>
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleConsent('denied')}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                {t.consent.decline}
              </button>
              <button
                type="button"
                onClick={() => handleConsent('granted')}
                className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer whitespace-nowrap"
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
