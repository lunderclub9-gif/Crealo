import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ContentIdea, ContentPlanItem, Lang, SavedSnippet } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-ref');

const supabase: SupabaseClient | null = isSupabaseConfigured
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
    return 'local-workspace';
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
    // Keep the UI usable if browser storage is unavailable or full.
  }
}

// Private creator content is intentionally local-first. The public browser key
// must never be used to read or write another visitor's private rows in Supabase.
export async function listContentPlans(): Promise<ContentPlanItem[]> {
  const items = readLocal<ContentPlanItem[]>(PLANS_KEY, []);
  return [...items].sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
}

export async function createContentPlan(
  input: Omit<ContentPlanItem, 'id' | 'owner_id' | 'created_at'>
): Promise<ContentPlanItem> {
  const item: ContentPlanItem = {
    ...input,
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, []);
  writeLocal(PLANS_KEY, [...current, item]);
  return item;
}

export async function updateContentPlan(
  id: string,
  patch: Partial<Pick<ContentPlanItem, 'title' | 'status' | 'scheduled_date' | 'notes' | 'platform' | 'format'>>
): Promise<void> {
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, []);
  writeLocal(PLANS_KEY, current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
}

export async function deleteContentPlan(id: string): Promise<void> {
  const current = readLocal<ContentPlanItem[]>(PLANS_KEY, []);
  writeLocal(PLANS_KEY, current.filter((item) => item.id !== id));
}

export async function listSavedSnippets(kind?: SavedSnippet['kind']): Promise<SavedSnippet[]> {
  const all = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  const ordered = [...all].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return kind ? ordered.filter((item) => item.kind === kind) : ordered;
}

export async function saveSnippet(
  input: Omit<SavedSnippet, 'id' | 'owner_id' | 'created_at'>
): Promise<SavedSnippet> {
  const item: SavedSnippet = {
    ...input,
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  writeLocal(SNIPPETS_KEY, [item, ...current].slice(0, 80));
  return item;
}

export async function deleteSnippet(id: string): Promise<void> {
  const current = readLocal<SavedSnippet[]>(SNIPPETS_KEY, []);
  writeLocal(SNIPPETS_KEY, current.filter((item) => item.id !== id));
}

export async function listContentIdeas(): Promise<ContentIdea[]> {
  const items = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  return items.map((item) => ({ ...item, is_favorite: Boolean(item.is_favorite) }));
}

export async function createContentIdea(
  input: Omit<ContentIdea, 'id' | 'owner_id' | 'created_at'>
): Promise<ContentIdea> {
  const item: ContentIdea = {
    ...input,
    is_favorite: Boolean(input.is_favorite),
    id: crypto.randomUUID(),
    owner_id: getWorkspaceOwnerId(),
    created_at: new Date().toISOString(),
  };
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(IDEAS_KEY, [item, ...current]);
  return item;
}

export async function updateContentIdea(
  id: string,
  patch: Partial<Pick<ContentIdea, 'title' | 'category' | 'platform' | 'notes' | 'is_favorite'>>
): Promise<void> {
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(
    IDEAS_KEY,
    current.map((item) => (item.id === id ? { ...item, ...patch } : { ...item, is_favorite: Boolean(item.is_favorite) }))
  );
}

export async function deleteContentIdea(id: string): Promise<void> {
  const current = readLocal<ContentIdea[]>(IDEAS_KEY, []);
  writeLocal(IDEAS_KEY, current.filter((item) => item.id !== id));
}

// The only browser-to-Supabase write retained is contact submission.
// The database grants should allow INSERT only and deny reading submissions.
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

  const previous = readLocal<unknown[]>(MESSAGES_KEY, []);
  writeLocal(MESSAGES_KEY, [{ ...payload, created_at: new Date().toISOString() }, ...previous]);
  return { syncedToSupabase: false };
}
