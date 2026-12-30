import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Lightbulb, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import type { ContentIdea, Lang, Platform, RouteId } from '../../types';
import { PLATFORM_LABELS } from '../../lib/constants';
import { createContentIdea, deleteContentIdea, listContentIdeas, updateContentIdea } from '../../lib/supabase';
import { TRANSLATIONS } from '../../i18n/translations';

interface IdeaLibraryToolProps {
  lang: Lang;
  onNavigate: (route: RouteId) => void;
}

const CATEGORY_SUGGESTIONS = ['general', 'tutorial', 'vlog', 'review', 'story', 'news'];

export function IdeaLibraryTool({ lang, onNavigate }: IdeaLibraryToolProps) {
  const t = TRANSLATIONS[lang];
  const isFrench = lang === 'fr';
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [notes, setNotes] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    listContentIdeas()
      .then((rows) => { if (active) setIdeas(rows); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set([...CATEGORY_SUGGESTIONS, ...ideas.map((idea) => idea.category.trim()).filter(Boolean)])).sort(),
    [ideas]
  );

  const filteredIdeas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (favoritesOnly && !idea.is_favorite) return false;
      if (categoryFilter !== 'all' && idea.category !== categoryFilter) return false;
      if (query && !idea.title.toLowerCase().includes(query) && !idea.notes.toLowerCase().includes(query) && !idea.category.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [ideas, searchQuery, categoryFilter, favoritesOnly]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('general');
    setPlatform('youtube');
    setNotes('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim().slice(0, 160);
    if (!cleanTitle) return;
    const cleanCategory = category.trim().toLowerCase().slice(0, 40) || 'general';
    const cleanNotes = notes.trim().slice(0, 1000);

    if (editingId) {
      const patch = { title: cleanTitle, category: cleanCategory, platform, notes: cleanNotes };
      await updateContentIdea(editingId, patch);
      setIdeas((current) => current.map((idea) => idea.id === editingId ? { ...idea, ...patch } : idea));
      setNotice(isFrench ? 'Idée mise à jour.' : 'Idea updated.');
    } else {
      const created = await createContentIdea({
        title: cleanTitle,
        category: cleanCategory,
        platform,
        notes: cleanNotes,
        is_favorite: false,
      });
      setIdeas((current) => [created, ...current]);
      setNotice(isFrench ? 'Idée enregistrée.' : 'Idea saved.');
    }
    resetForm();
  };

  const handleEdit = (idea: ContentIdea) => {
    setEditingId(idea.id);
    setTitle(idea.title);
    setCategory(idea.category);
    setPlatform(idea.platform);
    setNotes(idea.notes);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFavorite = async (idea: ContentIdea) => {
    const next = !idea.is_favorite;
    await updateContentIdea(idea.id, { is_favorite: next });
    setIdeas((current) => current.map((item) => item.id === idea.id ? { ...item, is_favorite: next } : item));
  };

  const handleDelete = async (id: string) => {
    await deleteContentIdea(id);
    setIdeas((current) => current.filter((idea) => idea.id !== id));
    if (editingId === id) resetForm();
  };

  const handleSendToPlanner = (idea: ContentIdea) => {
    try {
      sessionStorage.setItem('crealo_planner_seed_v1', JSON.stringify({ title: idea.title, platform: idea.platform, notes: idea.notes }));
    } catch {
      // The user can still create a planner item manually.
    }
    onNavigate('planner');
  };

  return (
    <div className="space-y-7">
      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          {isFrench ? 'Espace créateur' : 'Creator workspace'}
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {isFrench ? 'Bibliothèque d’idées' : 'Content Idea Library'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {isFrench
            ? 'Enregistrez vos idées dans ce navigateur, retrouvez-les et transformez-les en publications planifiées.'
            : 'Save ideas in this browser, find them later, and turn them into planned posts.'}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? (isFrench ? 'Modifier l’idée' : 'Edit idea') : (isFrench ? 'Capturer une nouvelle idée' : 'Capture a new idea')}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {isFrench ? 'Annuler' : 'Cancel'}
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input type="text" required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)}
            placeholder={isFrench ? 'Nouvelle idée de vidéo ou de publication...' : 'New video or post idea...'}
            className="surface-input md:col-span-5" />
          <input type="text" list="idea-category-options" maxLength={40} value={category} onChange={(event) => setCategory(event.target.value)}
            placeholder={isFrench ? 'Catégorie' : 'Category'} className="surface-input md:col-span-2" />
          <datalist id="idea-category-options">{categories.map((item) => <option key={item} value={item} />)}</datalist>
          <select value={platform} onChange={(event) => setPlatform(event.target.value as Platform)}
            aria-label={isFrench ? 'Plateforme' : 'Platform'} className="surface-input md:col-span-2">
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((item) => <option key={item} value={item}>{PLATFORM_LABELS[item]}</option>)}
          </select>
          <input type="text" maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)}
            placeholder={isFrench ? 'Notes (facultatif)' : 'Notes (optional)'} className="surface-input md:col-span-2" />
          <button type="submit" className="btn-primary md:col-span-1 inline-flex items-center justify-center gap-1 whitespace-nowrap">
            {editingId ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            <span>{editingId ? (isFrench ? 'OK' : 'Save') : (isFrench ? 'Ajouter' : 'Add')}</span>
          </button>
        </div>
        {notice && <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{notice}</p>}
      </form>

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg max-w-full overflow-x-auto">
          <button type="button" onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${categoryFilter === 'all' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-300'}`}>
            {t.common.all}
          </button>
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategoryFilter(item)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${categoryFilter === item ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-300'}`}>
              {item}
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
          <input type="checkbox" checked={favoritesOnly} onChange={(event) => setFavoritesOnly(event.target.checked)} />
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
          {isFrench ? 'Favoris uniquement' : 'Favorites only'}
        </label>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={isFrench ? 'Rechercher une idée...' : 'Search ideas...'} className="surface-input w-full pl-9 pr-3 py-2 text-xs" />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((item) => <div key={item} className="h-36 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-2">
          <Lightbulb className="w-8 h-8 text-violet-500/60 mx-auto" aria-hidden="true" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {searchQuery || categoryFilter !== 'all' || favoritesOnly
              ? (isFrench ? 'Aucune idée ne correspond à ce filtre.' : 'No ideas match these filters.')
              : (isFrench ? 'Votre bibliothèque est vide. Ajoutez votre première idée ci-dessus.' : 'Your library is empty. Add your first idea above.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredIdeas.map((idea) => (
            <article key={idea.id} className="surface-card p-5 space-y-3 flex flex-col justify-between min-w-0">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 font-medium">{idea.category}</span>
                  <span className="text-slate-500 dark:text-slate-400">{PLATFORM_LABELS[idea.platform]}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug break-words">{idea.title}</h3>
                {idea.notes && <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-wrap">{idea.notes}</p>}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
                <button type="button" onClick={() => handleSendToPlanner(idea)} className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-300 hover:underline whitespace-nowrap">
                  {isFrench ? 'Planifier' : 'Send to planner'}
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => void handleFavorite(idea)}
                    aria-label={isFrench ? (idea.is_favorite ? 'Retirer des favoris' : 'Ajouter aux favoris') : (idea.is_favorite ? 'Remove from favorites' : 'Add to favorites')}
                    title={isFrench ? 'Favori' : 'Favorite'}
                    className={`p-1.5 rounded-lg cursor-pointer ${idea.is_favorite ? 'text-amber-500 bg-amber-500/10' : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                    <Star className="w-4 h-4" fill={idea.is_favorite ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => handleEdit(idea)} aria-label={isFrench ? 'Modifier' : 'Edit'} title={isFrench ? 'Modifier' : 'Edit'}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => void handleDelete(idea.id)} aria-label={isFrench ? 'Supprimer' : 'Delete'} title={isFrench ? 'Supprimer' : 'Delete'}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
