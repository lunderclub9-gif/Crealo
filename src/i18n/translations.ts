import type { Lang, RouteId } from '../types';

export const TRANSLATIONS: Record<
  Lang,
  {
    brand: string;
    nav: {
      sectionTools: string;
      sectionSite: string;
      items: Record<RouteId, string>;
    };
    header: {
      deployCta: string;
      toggleTheme: string;
      menuOpen: string;
    };
    overview: {
      eyebrow: string;
      heroTitle: string;
      heroSubtitle: string;
      primaryCta: string;
      secondaryCta: string;
      searchPlaceholder: string;
      filterAll: string;
      toolsHeading: string;
      toolsCountLabel: string;
      openTool: string;
      emptySearch: string;
      resetFilters: string;
      workflowTitle: string;
      workflowSteps: { title: string; desc: string }[];
      metrics: { value: string; label: string }[];
    };
    toolCards: Record<
      Exclude<RouteId, 'overview' | 'deploy' | 'privacy' | 'terms' | 'about' | 'contact'>,
      { title: string; desc: string; meta: string; platforms: ('youtube' | 'tiktok' | 'instagram' | 'x' | 'linkedin')[] }
    >;
    common: {
      copy: string;
      copied: string;
      save: string;
      saved: string;
      delete: string;
      exportCsv: string;
      exportHtml: string;
      reset: string;
      all: string;
      platform: string;
      status: string;
      date: string;
      localMode: string;
      supabaseMode: string;
      advertisement: string;
      adPlaceholderLabel: string;
      adPlaceholderSub: string;
    };
    consent: {
      message: string;
      accept: string;
      decline: string;
      privacyLink: string;
    };
    footer: {
      tagline: string;
      rights: string;
      privacy: string;
      terms: string;
      about: string;
      contact: string;
      deploy: string;
    };
  }
> = {
  en: {
    brand: 'Crealo',
    nav: {
      sectionTools: 'Creator Tools',
      sectionSite: 'Platform & Setup',
      items: {
        overview: 'Overview',
        ideas: 'Idea Library',
        hooks: 'Hook & Caption',
        hashtags: 'Hashtag Vault',
        bio: 'Bio & Links',
        preview: 'Safe Zones',
        calculators: 'Calculators',
        planner: 'Content Planner',
        utilities: 'QR & Utilities',
        deploy: 'Deploy & AdSense',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        about: 'About',
        contact: 'Contact',
      },
    },
    header: {
      deployCta: 'Setup Guide',
      toggleTheme: 'Switch color theme',
      menuOpen: 'Open navigation menu',
    },
    overview: {
      eyebrow: 'Free Creator Studio · English & French',
      heroTitle: 'Every essential tool for social creators, free in your browser',
      heroSubtitle:
        'Write sharper hooks, test thumbnail safe zones, build hashtag mixes, estimate sponsorship rates, and plan your calendar with zero sign-up walls.',
      primaryCta: 'Open Hook Studio',
      secondaryCta: 'Deploy & Monetize Guide',
      searchPlaceholder: 'Search tools (e.g. thumbnail, hashtags, RPM, QR)...',
      filterAll: 'All Platforms',
      toolsHeading: 'Tool Directory',
      toolsCountLabel: 'tools available',
      openTool: 'Open tool',
      emptySearch: 'No tools match your current filter.',
      resetFilters: 'Reset filters',
      workflowTitle: 'How to launch this platform yourself',
      workflowSteps: [
        {
          title: '01. Connect Supabase',
          desc: 'Paste the included SQL schema into a free Supabase project to persist content calendars, saved hooks, and contact forms.',
        },
        {
          title: '02. Deploy on Vercel',
          desc: 'Push to GitHub, import into Vercel, add your two Supabase keys, and publish globally with automatic HTTPS.',
        },
        {
          title: '03. Monetize with AdSense',
          desc: 'Update public/ads.txt, set your VITE_ADSENSE_CLIENT_ID key, and earn from policy-compliant display placements.',
        },
      ],
      metrics: [
        { value: '8', label: 'Free browser tools' },
        { value: '5', label: 'Major social platforms' },
        { value: 'EN / FR', label: 'Native bilingual UI' },
        { value: '$0', label: 'Required to start' },
      ],
    },
    toolCards: {
      ideas: {
        title: 'Content Idea Library',
        desc: 'Capture, categorize, favorite, and search every content idea, then send the best ones straight to your calendar.',
        meta: 'Ideation · Favorites',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      hooks: {
        title: 'Hook & Caption Studio',
        desc: 'Generate scroll-stopping opening lines, PAS/AIDA script outlines, captions, and CTAs tailored by niche and tone.',
        meta: 'Writing · Instant',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      hashtags: {
        title: 'Hashtag Vault & Mixer',
        desc: 'Organize Broad, Niche, and Community tags with platform limits, deduplication, shuffling, and saved collections.',
        meta: 'Discovery · Saved Vault',
        platforms: ['instagram', 'tiktok', 'youtube', 'linkedin', 'x'],
      },
      bio: {
        title: 'Bio & Link-in-Bio Builder',
        desc: 'Preview Instagram, TikTok, X, and LinkedIn bios live, format clean line breaks, and export a standalone Link-in-Bio HTML page.',
        meta: 'Profile · HTML Export',
        platforms: ['instagram', 'tiktok', 'x', 'linkedin'],
      },
      preview: {
        title: 'Safe-Zone & Thumbnail Check',
        desc: 'Upload your own video frame or thumbnail to verify TikTok, Reels, Shorts, and YouTube 16:9 overlays before publishing.',
        meta: 'Design · Local Upload',
        platforms: ['tiktok', 'instagram', 'youtube'],
      },
      calculators: {
        title: 'Earnings & Engagement Calculators',
        desc: 'Estimate YouTube AdSense RPM income, calculate engagement rates against benchmarks, and build fair brand deal quotes.',
        meta: 'Finance · Benchmarks',
        platforms: ['youtube', 'tiktok', 'instagram'],
      },
      planner: {
        title: 'Content Calendar & Pipeline',
        desc: 'Schedule ideas, drafts, and uploads across all channels, filter by status, and export your editorial plan to CSV.',
        meta: 'Planning · CSV Export',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      utilities: {
        title: 'QR Code, Ratio & UTM Utilities',
        desc: 'Measure exact character cutoffs, calculate responsive aspect-ratio pixel sizes, and generate tracked UTM links with QR codes.',
        meta: 'Utilities · SVG/PNG',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
    },
    common: {
      copy: 'Copy',
      copied: 'Copied',
      save: 'Save to vault',
      saved: 'Saved',
      delete: 'Delete',
      exportCsv: 'Export CSV',
      exportHtml: 'Export HTML',
      reset: 'Reset',
      all: 'All',
      platform: 'Platform',
      status: 'Status',
      date: 'Date',
      localMode: 'Local browser storage',
      supabaseMode: 'Synced with Supabase',
      advertisement: 'Advertisement',
      adPlaceholderLabel: 'AdSense Placement Preview',
      adPlaceholderSub: 'Set VITE_ADSENSE_CLIENT_ID to activate live ads',
    },
    consent: {
      message: 'We use essential storage for your saved drafts and optional cookies for Google AdSense when enabled.',
      accept: 'Accept',
      decline: 'Essential only',
      privacyLink: 'Privacy Policy',
    },
    footer: {
      tagline: 'Free bilingual toolkit built for independent creators.',
      rights: 'All tools run free in your browser.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      about: 'About',
      contact: 'Contact',
      deploy: 'Deploy & AdSense',
    },
  },
  fr: {
    brand: 'Crealo',
    nav: {
      sectionTools: 'Outils Créateurs',
      sectionSite: 'Plateforme & Guide',
      items: {
        overview: 'Accueil',
        ideas: 'Banque d’Idées',
        hooks: 'Accroches & Légendes',
        hashtags: 'Banque de Hashtags',
        bio: 'Bio & Liens',
        preview: 'Zones Sûres',
        calculators: 'Calculateurs',
        planner: 'Calendrier',
        utilities: 'QR & Utilitaires',
        deploy: 'Déployer & AdSense',
        privacy: 'Confidentialité',
        terms: 'Conditions',
        about: 'À propos',
        contact: 'Contact',
      },
    },
    header: {
      deployCta: 'Guide Config',
      toggleTheme: 'Changer de thème',
      menuOpen: 'Ouvrir le menu',
    },
    overview: {
      eyebrow: 'Studio Créateur Gratuit · Français & Anglais',
      heroTitle: 'Tous les outils essentiels des créateurs, gratuits dans votre navigateur',
      heroSubtitle:
        'Rédigez des accroches efficaces, vérifiez vos zones sûres, mixez vos hashtags, estimez vos revenus et planifiez vos publications sans inscription.',
      primaryCta: 'Ouvrir le Studio Accroches',
      secondaryCta: 'Guide Déploiement & Pub',
      searchPlaceholder: 'Rechercher un outil (miniature, hashtags, RPM, QR)...',
      filterAll: 'Toutes plateformes',
      toolsHeading: 'Répertoire des outils',
      toolsCountLabel: 'outils disponibles',
      openTool: 'Ouvrir',
      emptySearch: 'Aucun outil ne correspond à ce filtre.',
      resetFilters: 'Réinitialiser',
      workflowTitle: 'Comment lancer ce site vous-même',
      workflowSteps: [
        {
          title: '01. Connecter Supabase',
          desc: 'Collez le schéma SQL fourni dans un projet Supabase gratuit pour sauvegarder calendriers, favoris et messages.',
        },
        {
          title: '02. Déployer sur Vercel',
          desc: 'Poussez sur GitHub, importez sur Vercel, ajoutez vos deux clés Supabase et publiez avec HTTPS automatique.',
        },
        {
          title: '03. Monétiser avec AdSense',
          desc: 'Mettez à jour public/ads.txt, renseignez VITE_ADSENSE_CLIENT_ID et activez des emplacements conformes.',
        },
      ],
      metrics: [
        { value: '8', label: 'Outils 100 % gratuits' },
        { value: '5', label: 'Plateformes sociales' },
        { value: 'FR / EN', label: 'Interface bilingue' },
        { value: '0 €', label: 'Pour démarrer' },
      ],
    },
    toolCards: {
      ideas: {
        title: 'Banque d’Idées de Contenu',
        desc: 'Capturez, catégorisez et retrouvez chaque idée de contenu, puis envoyez les meilleures vers votre calendrier.',
        meta: 'Idéation · Favoris',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      hooks: {
        title: 'Studio Accroches & Légendes',
        desc: 'Générez des accroches percutantes, des structures de scripts (PAS/AIDA), des légendes et des appels à l’action adaptés.',
        meta: 'Rédaction · Instantané',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      hashtags: {
        title: 'Banque & Mixeur de Hashtags',
        desc: 'Organisez vos hashtags Larges, Niche et Communauté avec limites par plateforme, dédoublonnage et sauvegarde.',
        meta: 'Visibilité · Favoris',
        platforms: ['instagram', 'tiktok', 'youtube', 'linkedin', 'x'],
      },
      bio: {
        title: 'Studio Bio & Page de Liens',
        desc: 'Prévisualisez vos bios Instagram, TikTok, X et LinkedIn en direct et exportez une page Link-in-Bio HTML autonome.',
        meta: 'Profil · Export HTML',
        platforms: ['instagram', 'tiktok', 'x', 'linkedin'],
      },
      preview: {
        title: 'Aperçu & Zones Sûres',
        desc: 'Importez votre image pour vérifier les overlays TikTok, Reels, Shorts et miniatures YouTube 16:9 avant publication.',
        meta: 'Design · Fichier local',
        platforms: ['tiktok', 'instagram', 'youtube'],
      },
      calculators: {
        title: 'Calculateurs de Revenus & Taux',
        desc: 'Estimez vos revenus YouTube AdSense (RPM), calculez votre taux d’engagement et chiffrez vos partenariats.',
        meta: 'Revenus · Repères',
        platforms: ['youtube', 'tiktok', 'instagram'],
      },
      planner: {
        title: 'Calendrier Éditorial',
        desc: 'Planifiez vos idées, brouillons et publications par plateforme, filtrez par statut et exportez en CSV.',
        meta: 'Organisation · Export CSV',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
      utilities: {
        title: 'QR Code, Ratios & Liens UTM',
        desc: 'Vérifiez vos limites de caractères, calculez vos résolutions 16:9 / 9:16 / 4:5 et créez des liens UTM avec QR code.',
        meta: 'Utilitaires · SVG/PNG',
        platforms: ['youtube', 'tiktok', 'instagram', 'x', 'linkedin'],
      },
    },
    common: {
      copy: 'Copier',
      copied: 'Copié',
      save: 'Enregistrer',
      saved: 'Enregistré',
      delete: 'Supprimer',
      exportCsv: 'Exporter CSV',
      exportHtml: 'Exporter HTML',
      reset: 'Réinitialiser',
      all: 'Tout',
      platform: 'Plateforme',
      status: 'Statut',
      date: 'Date',
      localMode: 'Stockage local navigateur',
      supabaseMode: 'Synchronisé Supabase',
      advertisement: 'Publicité',
      adPlaceholderLabel: 'Aperçu Emplacement AdSense',
      adPlaceholderSub: 'Ajoutez VITE_ADSENSE_CLIENT_ID pour activer les annonces',
    },
    consent: {
      message: 'Nous utilisons le stockage local pour vos brouillons et des cookies optionnels pour Google AdSense lorsqu’il est activé.',
      accept: 'Accepter',
      decline: 'Essentiels seuls',
      privacyLink: 'Confidentialité',
    },
    footer: {
      tagline: 'Boîte à outils bilingue gratuite conçue pour les créateurs indépendants.',
      rights: 'Tous les outils fonctionnent gratuitement dans votre navigateur.',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      about: 'À propos',
      contact: 'Contact',
      deploy: 'Déployer & AdSense',
    },
  },
};
