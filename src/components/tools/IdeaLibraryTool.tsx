import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Lightbulb, Plus, Search, Trash2 } from 'lucide-react';
import type { Lang, Platform, RouteId } from '../../types';
import { PLATFORM_LABELS } from '../../lib/constants';
import { createContentIdea, deleteContentIdea, isSupabaseConfigured, listContentIdeas } from '../../lib/supabase';
import { TRANSLATIONS } from '../../i18n/translations';

interface IdeaLibraryToolProps {
  lang: Lang;
  onNavigate: (route: RouteId) => void;
}

const CATEGORY_SUGGESTIONS = ['general', 'tutorial', 'vlog', 'review', 'story', 'news'];

export function IdeaLibraryTool({ lang, onNavigate }: IdeaLibraryToolProps) {
  const t = TRANSLATIONS[lang];
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [notes, setNotes] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    listContentIdeas().then((rows) => {
      setIdeas(rows);
      setLoading(false);
    });
  }, []);

  const categories = useMemo(
    () => Array.from(new Set([...CATEGORY_SUGGESTIONS, ...ideas.map((i) => i.category)])).sort(),
    [ideas]
  );

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (categoryFilter !== 'all' && idea.category !== categoryFilter) return false;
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
  }, [ideas, categoryFilter, searchQuery]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await createContentIdea({
      title: title.trim().slice(0, 160),
      category: category.trim().toLowerCase() || 'general',
      platform,
      notes: notes.trim(),
    });
    setIdeas((prev) => [created, ...prev]);
    setTitle('');
    setNotes('');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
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
          {lang === 'fr' ? 'Bibliothèque d’Idées' : 'Content Idea Library'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
            {isSupabaseConfigured
              ? lang === 'fr'
                ? 'Sauvegarde de toutes vos idées de vidéos et de posts, recherchables et réutilisables.'
                : 'Capture every video and post idea, searchable and reusable across projects.'
              : lang === 'fr'
                ? 'Mode local navigateur · Connectez Supabase pour synchroniser en ligne'
                : 'Local browser storage · Connect Supabase to sync across devices'}
          </span>
        </p>
      </header>

      {/* Capture form */}
      <form onSubmit={handleAdd} className="surface-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              lang === 'fr'
                ? 'Nouvelle idée (ex. Couisses de montagne pour débutants...)'
                : 'New idea (e.g. Beginner mountain bolumbics...)'
            }
            className="surface-input md:col-span-5"
          />
          <input
            type="text"
            list="idea-category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={lang === 'fr' ? 'Catégorie' : 'Category'}
            className="surface-input md:col-span-2"
          />
          <datalist id="idea-category-options">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            aria-label={lang === 'fr' ? 'Plateforme' : 'Platform'}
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
            placeholder={lang === 'fr' ? 'Notes (optionnel)' : 'Notes (optional)'}
            className="surface-input md:col-span-2"
          />
          <button type="submit" className="btn-primary md:col-span-1 whitespace-nowrap">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">{lang === 'fr' ? 'Ajouter' : 'Add'}</span>
          </button>
        </div>
        {justAdded && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {lang === 'fr' ? 'Idée enregistrée dans la bibliothèque.' : 'Idea saved to your library.'}
          </p>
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
            {t.common.all}
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                categoryFilter === c
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'fr' ? 'Rechercher une idée...' : 'Search ideas...'}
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
            {searchQuery || categoryFilter !== 'all'
              ? lang === 'fr'
                ? 'Aucune idée ne correspond à ce filtre.'
                : 'No ideas match this filter.'
              : lang === 'fr'
                ? 'Votre bibliothèque est vide. Ajoutez votre première idée ci-dessus.'
                : 'Your library is empty. Capture your first idea above.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="surface-card p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 font-medium">
                    {idea.category}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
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
                <button
                  type="button"
                  onClick={() => handleSendToPlanner(idea.title)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-300 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {lang === 'fr' ? 'Planifier' : 'Schedule it'}
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(idea.id)}
                  aria-label={lang === 'fr' ? 'Supprimer' : 'Delete'}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
