import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ContentIdea, ContentPlanItem, Lang, SavedSnippet } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-ref');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const OWNER_KEY = 'crealo_workspace_owner_id';
const PLANS_KEY = 'crealo_content_plans_v1';
const SNIPPETS_KEY = 'crealo_saved_snippets_v1';
const MESSAGES_KEY = 'crealo_contact_messages_v1';
const IDEAS_KEY = 'crealo_content_ideas_v1';

export function getWorkspaceOwnerId(): string {
  try {
    let existing = localStorage.getItem(OWNER_KEY);
    if (!existing) {
      existing = `ws_${crypto.randomUUID()}`;
      localStorage.setItem(OWNER_KEY, existing);
    }
    return existing;
  } catch {
    return 'public-workspace';
  }
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const DEFAULT_PLANS: ContentPlanItem[] = [
  {
    id: 'demo-1',
    owner_id: 'public-workspace',
    title: '5 editing cuts that double Short retention',
    platform: 'youtube',
    format: 'YouTube Short',
    status: 'scheduled',
    scheduled_date: new Date(Date.now() + 86400000 * 1).toISOString().slice(0, 10),
    notes: 'Hook with before/after pacing comparison in first 2 seconds.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    owner_id: 'public-workspace',
    title: 'Desk audio setup under $120 — full breakdown',
    platform: 'tiktok',
    format: '60s Walkthrough',
    status: 'draft',
    scheduled_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    notes: 'Compare raw phone mic vs dynamic USB mic.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    owner_id: 'public-workspace',
    title: 'Carousel: Free creator workflow stack (EN / FR)',
    platform: 'instagram',
    format: '7-Slide Carousel',
    status: 'idea',
    scheduled_date: new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10),
    notes: 'Cover hooks, thumbnails, safe zones, and scheduling.',
    created_at: new Date().toISOString(),
  },
];

// Private creator content (plans, snippets, ideas) is stored locally in the
// browser on purpose: the product has no accounts, so remote rows would be
// readable by anyone. The Supabase tables behind these helpers are locked
// down (no anon grants) and exist only for a future authenticated mode.
export async function listContentPlans(): Promise<ContentPlanItem[]> {
  const items = readLocal<ContentPlanItem[]>(PLANS_KEY, DEFAULT_PLANS);
  return [...items].sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
}

export async function createContentPlan(
  input: Omit<ContentPlanItem, 'id' | 'owner_id' | 'created_at'>
): Promise<ContentPlanItem> {
  const localItem: ContentPlanItem = {
    ...input,
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, DEFAULT_PLANS);
  writeLocal(PLANS_KEY, [...current, localItem]);
  return localItem;
}

export async function updateContentPlan(
  id: string,
  patch: Partial<Pick<ContentPlanItem, 'title' | 'status' | 'scheduled_date' | 'notes' | 'platform' | 'format'>>
): Promise<void> {
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, DEFAULT_PLANS);
  writeLocal(
    PLANS_KEY,
    current.map((item) => (item.id === id ? { ...item, ...patch } : item))
  );
}

export async function deleteContentPlan(id: string): Promise<void> {
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, DEFAULT_PLANS);
  writeLocal(
    PLANS_KEY,
    current.filter((item) => item.id !== id)
  );
}

export async function listSavedSnippets(kind?: SavedSnippet['kind']): Promise<SavedSnippet[]> {
  const all = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  return kind ? all.filter((s) => s.kind === kind) : all;
}

export async function saveSnippet(
  input: Omit<SavedSnippet, 'id' | 'owner_id' | 'created_at'>
): Promise<SavedSnippet> {
  const localItem: SavedSnippet = {
    ...input,
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  writeLocal(SNIPPETS_KEY, [localItem, ...current].slice(0, 80));
  return localItem;
}

export async function deleteSnippet(id: string): Promise<void> {
  const current = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  writeLocal(
    SNIPPETS_KEY,
    current.filter((item) => item.id !== id)
  );
}

export async function listContentIdeas(): Promise<ContentIdea[]> {
  return readLocal<ContentIdea[]>(IDEAS_KEY, []);
}

export async function createContentIdea(
  input: Omit<ContentIdea, 'id' | 'owner_id' | 'created_at'>
): Promise<ContentIdea> {
  const localItem: ContentIdea = {
    ...input,
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(IDEAS_KEY, [localItem, ...current]);
  return localItem;
}

export async function updateContentIdea(
  id: string,
  patch: Partial<Pick<ContentIdea, 'title' | 'category' | 'platform' | 'notes' | 'favorite'>>
): Promise<void> {
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(
    IDEAS_KEY,
    current.map((item) => (item.id === id ? { ...item, ...patch } : item))
  );
}

export async function deleteContentIdea(id: string): Promise<void> {
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(IDEAS_KEY, current.filter((item) => item.id !== id));
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: Lang;
}): Promise<{ syncedToSupabase: boolean }> {
  if (supabase) {
    const { error } = await supabase.from('contact_messages').insert([payload]);
    if (!error) return { syncedToSupabase: true };
  }
  const prev = readLocal<unknown[]>(MESSAGES_KEY, []);
  writeLocal(MESSAGES_KEY, [{ ...payload, created_at: new Date().toISOString() }, ...prev]);
  return { syncedToSupabase: false };
}
