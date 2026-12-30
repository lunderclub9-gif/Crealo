export type Lang = 'en' | 'fr';

export type Platform = 'youtube' | 'tiktok' | 'instagram' | 'x' | 'linkedin';

export type RouteId =
  | 'overview'
  | 'ideas'
  | 'hooks'
  | 'hashtags'
  | 'bio'
  | 'preview'
  | 'calculators'
  | 'planner'
  | 'utilities'
  | 'deploy'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'contact';

export type ContentStatus = 'idea' | 'draft' | 'scheduled' | 'published';

export interface ContentPlanItem {
  id: string;
  owner_id: string;
  title: string;
  platform: Platform;
  format: string;
  status: ContentStatus;
  scheduled_date: string;
  notes: string;
  created_at: string;
}

export interface SavedSnippet {
  id: string;
  owner_id: string;
  kind: 'hook' | 'caption' | 'hashtag_set';
  platform: Platform;
  title: string;
  content: string;
  lang: Lang;
  created_at: string;
}

export interface BioLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface BioProfileData {
  displayName: string;
  handle: string;
  bio: string;
  category: string;
  avatarUrl: string;
  accentColor: string;
  links: BioLinkItem[];
}

export interface ContentIdea {
  id: string;
  owner_id: string;
  title: string;
  category: string;
  platform: Platform;
  notes: string;
  favorite: boolean;
  created_at: string;
}

export type AdPlacement = 'top' | 'infeed' | 'sidebar' | 'bottom';
