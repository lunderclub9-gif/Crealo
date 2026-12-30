import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Lang, RouteId } from '../types';
import { submitContactMessage } from '../lib/supabase';

interface LegalPagesProps {
  page: Extract<RouteId, 'privacy' | 'terms' | 'about' | 'contact'>;
  lang: Lang;
}

export function LegalPages({ page, lang }: LegalPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState<{ synced: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const res = await submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      subject,
      message: message.trim(),
      lang,
    });
    setSubmitted({ synced: res.syncedToSupabase });
    setName('');
    setEmail('');
    setMessage('');
  };

  if (page === 'privacy') {
    return (
      <article className="max-w-3xl space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'fr' ? 'Dernière mise à jour : 2026' : 'Last updated: 2026'}
        </p>

        <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            {lang === 'fr'
              ? 'Crealo fonctionne principalement directement dans votre navigateur. Les images importées dans l’outil Zones Sûres ou Studio Bio ne sont jamais téléversées sur nos serveurs.'
              : 'Crealo runs primarily client-side inside your browser. Images selected in the Safe-Zone Previewer or Bio Studio are processed locally and are never uploaded to our servers.'}
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pt-2">
            {lang === 'fr' ? '1. Stockage local et Supabase' : '1. Local Storage & Supabase'}
          </h2>
          <p>
            {lang === 'fr'
              ? 'Vos brouillons de calendrier, accroches sauvegardées et préférences de langue/thème sont enregistrés dans localStorage, ou dans votre base Supabase PostgreSQL lorsque configurée.'
              : 'Your calendar items, saved hooks, language preference, and theme selection are stored in browser localStorage, or in your connected Supabase PostgreSQL database when configured.'}
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pt-2">
            {lang === 'fr' ? '2. Google AdSense & Cookies' : '2. Google AdSense & Cookies'}
          </h2>
          <p>
            {lang === 'fr'
              ? 'Ce site peut afficher des annonces fournies par Google AdSense. Des cookies tiers (tels que le cookie DoubleClick) peuvent être utilisés pour diffuser des annonces pertinentes selon votre consentement. Vous pouvez désactiver la personnalisation des annonces via les paramètres Google Ads.'
              : 'This website may display advertisements served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on prior visits after obtaining consent where required by GDPR/EEA rules. You may opt out of personalized advertising through Google Ad Settings.'}
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pt-2">
            {lang === 'fr' ? '3. Vos droits (RGPD)' : '3. Your Rights (GDPR)'}
          </h2>
          <p>
            {lang === 'fr'
              ? 'Vous pouvez effacer vos données locales à tout moment depuis les paramètres de votre navigateur ou nous contacter pour toute demande de suppression.'
              : 'You may clear local browser data at any time from your browser settings or contact us through the Contact page for any data deletion request.'}
          </p>
        </div>
      </article>
    );
  }

  if (page === 'terms') {
    return (
      <article className="max-w-3xl space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Conditions d’utilisation' : 'Terms of Use'}
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            {lang === 'fr'
              ? 'Tous les outils Crealo sont fournis gratuitement à titre d’aide à la création et à la planification éditoriale pour les réseaux sociaux.'
              : 'All Crealo utilities are provided free of charge to assist creators with planning, copy formatting, previews, and revenue estimates.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Les résultats des calculateurs RPM, engagement et tarifs de partenariats sont des estimations indicatives et ne constituent pas un conseil financier.'
              : 'Results from RPM, engagement, and sponsorship calculators are indicative estimates only and do not constitute financial or legal advice.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Crealo n’est ni affilié ni sponsorisé par YouTube, TikTok, Instagram, X ou LinkedIn. Les marques citées appartiennent à leurs propriétaires respectifs.'
              : 'Crealo is not affiliated with, endorsed by, or sponsored by YouTube, TikTok, Instagram, X, or LinkedIn. All trademarks belong to their respective owners.'}
          </p>
        </div>
      </article>
    );
  }

  if (page === 'about') {
    return (
      <article className="max-w-3xl space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'À propos de Crealo' : 'About Crealo'}
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            {lang === 'fr'
              ? 'Crealo rassemble dans un seul espace rapide et bilingue (français et anglais) les utilitaires quotidiens des créateurs de contenu : écriture d’accroches, nettoyage de hashtags, aperçu de zones sûres, création de pages Link-in-Bio, calculateurs de revenus et calendrier éditorial.'
              : 'Crealo brings essential everyday social creator tools into one fast, bilingual (English & French) workspace — hooks, hashtag cleanup, safe-zone overlays, standalone Link-in-Bio HTML export, earnings calculators, and editorial planning.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Notre modèle repose sur l’accès libre : tous les outils restent gratuits grâce à une monétisation publicitaire sobre et conforme aux règles Google AdSense.'
              : 'Every tool stays free without paywalls, supported by clean, policy-compliant display advertising.'}
          </p>
        </div>
      </article>
    );
  }

  return (
    <section className="max-w-2xl space-y-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'fr' ? 'Contact' : 'Contact'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {lang === 'fr'
            ? 'Suggérez un nouvel outil gratuit, signalez un bug ou contactez-nous pour un partenariat.'
            : 'Suggest a new free creator tool, report an issue, or reach out about sponsorships.'}
        </p>
      </div>

      {submitted && (
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-300">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {submitted.synced
              ? lang === 'fr'
                ? 'Message enregistré dans Supabase. Merci !'
                : 'Message saved to Supabase. Thank you!'
              : lang === 'fr'
                ? 'Message enregistré localement. Connectez Supabase pour recevoir les soumissions en ligne.'
                : 'Message saved locally. Connect Supabase to collect submissions online.'}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="c-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? 'Nom' : 'Name'}
            </label>
            <input
              id="c-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="c-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="c-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="c-subj" className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {lang === 'fr' ? 'Sujet' : 'Subject'}
          </label>
          <select
            id="c-subj"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            <option value="General">{lang === 'fr' ? 'Question générale' : 'General inquiry'}</option>
            <option value="Feature">{lang === 'fr' ? 'Idée de nouvel outil' : 'Tool suggestion'}</option>
            <option value="Ads">{lang === 'fr' ? 'Partenariat / Publicité' : 'Sponsorship / Ads'}</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="c-msg" className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Message
          </label>
          <textarea
            id="c-msg"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
        >
          {lang === 'fr' ? 'Envoyer le message' : 'Send message'}
        </button>
      </form>
    </section>
  );
}
