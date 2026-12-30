import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Lightbulb, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import type { ContentIdea, Lang, Platform, RouteId } from '../../types';
import { PLATFORM_LABELS } from '../../lib/constants';
import {
  createContentIdea,
  deleteContentIdea,
  isSupabaseConfigured,
  listContentIdeas,
  updateContentIdea,
} from '../../lib/supabase';

interface IdeaLibraryToolProps {
  lang: Lang;
  onNavigate: (route: RouteId) => void;
}

const CATEGORY_SUGGESTIONS = ['general', 'tutorial', 'vlog', 'review', 'story', 'news'];

const COPY = {
  en: {
    title: 'Content Idea Library',
    subtitle: 'Capture every video and post idea, searchable, editable, and reusable across projects.',
    localSubtitle: 'Local browser storage · Connect Supabase to sync across devices',
    newIdea: 'New idea (e.g. Studio lighting on a small budget...)',
    category: 'Category',
    platform: 'Platform',
    notes: 'Notes (optional)',
    add: 'Add',
    added: 'Idea saved to your library.',
    searchIdeas: 'Search ideas...',
    all: 'All',
    favorites: 'Favorites',
    emptyFiltered: 'No ideas match this filter.',
    empty: 'Your library is empty. Capture your first idea above.',
    schedule: 'Schedule it',
    delete: 'Delete',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    favorite: 'Toggle favorite',
    loadError: 'Could not load your ideas. Refresh the page to try again.',
  },
  fr: {
    title: 'Bibliothèque d’Idées',
    subtitle: 'Capturez chaque idée de vidéo ou de post, recherchable, modifiable et réutilisable.',
    localSubtitle: 'Mode local navigateur · Connectez Supabase pour synchroniser en ligne',
    newIdea: 'Nouvelle idée (ex. Éclairage studio à petit budget...)',
    category: 'Catégorie',
    platform: 'Plateforme',
    notes: 'Notes (optionnel)',
    add: 'Ajouter',
    added: 'Idée enregistrée dans la bibliothèque.',
    searchIdeas: 'Rechercher une idée...',
    all: 'Toutes',
    favorites: 'Favoris',
    emptyFiltered: 'Aucune idée ne correspond à ce filtre.',
    empty: 'Votre bibliothèque est vide. Ajoutez votre première idée ci-dessus.',
    schedule: 'Planifier',
    delete: 'Supprimer',
    edit: 'Modifier',
    save: 'Enregistrer',
    cancel: 'Annuler',
    favorite: 'Basculer en favori',
    loadError: 'Impossible de charger vos idées. Rechargez la page pour réessayer.',
  },
} as const;

export function IdeaLibraryTool({ lang, onNavigate }: IdeaLibraryToolProps) {
  const c = COPY[lang];
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [notes, setNotes] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editCategory, setEditCategory] = useState('');

  useEffect(() => {
    let cancelled = false;
    listContentIdeas()
      .then((rows) => {
        if (cancelled) return;
        setIdeas(rows);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set([...CATEGORY_SUGGESTIONS, ...ideas.map((i) => i.category)])).sort(),
    [ideas]
  );

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (categoryFilter !== 'all' && idea.category !== categoryFilter) return false;
      if (favoritesOnly && !idea.favorite) return false;
      if (
        q &&
        !idea.title.toLowerCase().includes(q) &&
        !idea.notes.toLowerCase().includes(q) &&
        !idea.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ideas, categoryFilter, favoritesOnly, searchQuery]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await createContentIdea({
      title: title.trim().slice(0, 160),
      category: category.trim().toLowerCase() || 'general',
      platform,
      notes: notes.trim(),
      favorite: false,
    });
    setIdeas((prev) => [created, ...prev]);
    setTitle('');
    setNotes('');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const handleToggleFavorite = async (idea: ContentIdea) => {
    const next = !idea.favorite;
    setIdeas((prev) => prev.map((i) => (i.id === idea.id ? { ...i, favorite: next } : i)));
    await updateContentIdea(idea.id, { favorite: next });
  };

  const startEdit = (idea: ContentIdea) => {
    setEditingId(idea.id);
    setEditTitle(idea.title);
    setEditNotes(idea.notes);
    setEditCategory(idea.category);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !editTitle.trim()) return;
    const patch = {
      title: editTitle.trim().slice(0, 160),
      notes: editNotes.trim(),
      category: editCategory.trim().toLowerCase() || 'general',
    };
    setIdeas((prev) => prev.map((i) => (i.id === editingId ? { ...i, ...patch } : i)));
    setEditingId(null);
    await updateContentIdea(editingId, patch);
  };

  const handleDelete = async (id: string) => {
    setIdeas((prev) => prev.filter((i) => i.id !== id));
    await deleteContentIdea(id);
  };

  const handleSendToPlanner = (ideaTitle: string) => {
    try {
      sessionStorage.setItem('crealo_planner_seed_title', ideaTitle);
    } catch {
      // Ignore storage errors; planner will simply start empty
    }
    onNavigate('planner');
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {c.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
            {isSupabaseConfigured ? c.subtitle : c.localSubtitle}
          </span>
        </p>
      </header>

      {loadFailed && (
        <div role="alert" className="rounded-lg border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300">
          {c.loadError}
        </div>
      )}

      {/* Capture form */}
      <form onSubmit={handleAdd} className="surface-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={c.newIdea}
            className="surface-input md:col-span-5"
          />
          <input
            type="text"
            list="idea-category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={c.category}
            className="surface-input md:col-span-2"
          />
          <datalist id="idea-category-options">
            {categories.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            aria-label={c.platform}
            className="surface-input md:col-span-2"
          >
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
              <option key={p} value={p}>
                {PLATFORM_LABELS[p]}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={c.notes}
            className="surface-input md:col-span-2"
          />
          <button type="submit" className="btn-primary md:col-span-1 whitespace-nowrap">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">{c.add}</span>
          </button>
        </div>
        {justAdded && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{c.added}</p>
        )}
      </form>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              categoryFilter === 'all'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {c.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            favoritesOnly
              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
              : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} aria-hidden="true" />
          {c.favorites}
        </button>

        <div className="relative flex-1 min-w-[180px]">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={c.searchIdeas}
            className="surface-input w-full pl-9 pr-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Idea cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-2">
          <Lightbulb className="w-8 h-8 text-violet-500/60 mx-auto" aria-hidden="true" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {searchQuery || categoryFilter !== 'all' || favoritesOnly ? c.emptyFiltered : c.empty}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredIdeas.map((idea) =>
            editingId === idea.id ? (
              <article key={idea.id} className="surface-card p-5 space-y-3 border-violet-500/40">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  aria-label={c.edit}
                  className="surface-input text-sm font-medium"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    aria-label={c.category}
                    className="surface-input text-xs"
                  />
                  <input
                    type="text"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    aria-label={c.notes}
                    placeholder={c.notes}
                    className="surface-input text-xs"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="btn-ghost px-3 py-1.5 text-xs"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    {c.cancel}
                  </button>
                  <button type="button" onClick={handleSaveEdit} className="btn-primary px-3 py-1.5 text-xs">
                    {c.save}
                  </button>
                </div>
              </article>
            ) : (
              <article key={idea.id} className="surface-card p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 font-medium truncate">
                      {idea.category}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {PLATFORM_LABELS[idea.platform]}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {idea.title}
                  </h3>
                  {idea.notes && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {idea.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(idea)}
                      aria-label={c.favorite}
                      aria-pressed={idea.favorite}
                      className="p-1.5 rounded-lg cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          idea.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(idea)}
                      aria-label={c.edit}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-violet-700 dark:hover:text-violet-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(idea.id)}
                      aria-label={c.delete}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendToPlanner(idea.title)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-300 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {c.schedule}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          )}
        </div>
      )}
    </div>
  );
}
