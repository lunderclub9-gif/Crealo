import { useEffect, useMemo, useState } from 'react';
import { CopyPlus, Download, Plus, Search, Trash2 } from 'lucide-react';
import type { ContentPlanItem, ContentStatus, Lang, Platform } from '../../types';
import { PLATFORM_LABELS } from '../../lib/constants';
import {
  createContentPlan,
  deleteContentPlan,
  listContentPlans,
  updateContentPlan,
} from '../../lib/supabase';

interface ContentPlannerToolProps {
  lang: Lang;
}

const STATUS_LABELS: Record<ContentStatus, { en: string; fr: string; tone: string }> = {
  idea: { en: 'Idea', fr: 'Idée', tone: 'text-slate-600 dark:text-slate-300' },
  draft: { en: 'Draft', fr: 'Brouillon', tone: 'text-amber-700 dark:text-amber-400' },
  scheduled: { en: 'Scheduled', fr: 'Planifié', tone: 'text-violet-700 dark:text-violet-400' },
  published: { en: 'Published', fr: 'Publié', tone: 'text-emerald-700 dark:text-emerald-400' },
};

export function ContentPlannerTool({ lang }: ContentPlannerToolProps) {
  const [items, setItems] = useState<ContentPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<ContentStatus | 'all'>('all');
  const [filterPlatform, setFilterPlatform] = useState<Platform | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [format, setFormat] = useState('Short / Reel');
  const [status, setStatus] = useState<ContentStatus>('idea');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let active = true;
    listContentPlans()
      .then((rows) => {
        if (active) setItems(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    try {
      const rawSeed = sessionStorage.getItem('crealo_planner_seed_v1');
      if (rawSeed) {
        const seed = JSON.parse(rawSeed) as { title?: unknown; platform?: unknown; notes?: unknown };
        if (typeof seed.title === 'string') setTitle(seed.title.slice(0, 200));
        if (typeof seed.platform === 'string' && Object.prototype.hasOwnProperty.call(PLATFORM_LABELS, seed.platform)) {
          setPlatform(seed.platform as Platform);
        }
        if (typeof seed.notes === 'string') setNotes(seed.notes);
        sessionStorage.removeItem('crealo_planner_seed_v1');
      } else {
        const legacyTitle = sessionStorage.getItem('crealo_planner_seed_title');
        if (legacyTitle) {
          setTitle(legacyTitle.slice(0, 200));
          sessionStorage.removeItem('crealo_planner_seed_title');
        }
      }
    } catch {
      // The planner remains usable if session storage is unavailable.
    }

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (filterPlatform !== 'all' && item.platform !== filterPlatform) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.notes.toLowerCase().includes(q) &&
        !item.format.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, filterStatus, filterPlatform, searchQuery]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await createContentPlan({
      title: title.trim(),
      platform,
      format: format.trim() || 'Video',
      status,
      scheduled_date: scheduledDate,
      notes: notes.trim(),
    });
    setItems((prev) =>
      [...prev, created].sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))
    );
    setTitle('');
    setNotes('');
  };

  const handleStatusChange = async (id: string, nextStatus: ContentStatus) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: nextStatus } : i)));
    await updateContentPlan(id, { status: nextStatus });
  };

  const handleDelete = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await deleteContentPlan(id);
  };

  const handleDuplicate = async (item: ContentPlanItem) => {
    const created = await createContentPlan({
      title: `${item.title} ${lang === 'fr' ? '(copie)' : '(copy)'}`.slice(0, 200),
      platform: item.platform,
      format: item.format,
      status: 'idea',
      scheduled_date: new Date().toISOString().slice(0, 10),
      notes: item.notes,
    });
    setItems((prev) =>
      [...prev, created].sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))
    );
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Platform', 'Title', 'Format', 'Status', 'Notes'];
    const escapeCsv = (val: string) => `"${val.replaceAll('"', '""')}"`;
    const rows = items.map((i) =>
      [i.scheduled_date, PLATFORM_LABELS[i.platform], i.title, i.format, i.status, i.notes]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crealo-content-plan-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {lang === 'fr' ? 'Calendrier Éditorial' : 'Content Calendar & Pipeline'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {lang === 'fr' ? 'Enregistré dans ce navigateur · Disponible hors ligne sur cet appareil' : 'Saved in this browser · Available offline on this device'}
          </p>      </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {lang === 'fr' ? 'Exporter CSV' : 'Export CSV'}
        </button>
      </header>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'fr' ? 'Titre de l’idée ou de la vidéo...' : 'Video or post title...'}
            className="md:col-span-5 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
              <option key={p} value={p}>
                {PLATFORM_LABELS[p]}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="md:col-span-3 px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ContentStatus)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {(Object.keys(STATUS_LABELS) as ContentStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s][lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            placeholder={lang === 'fr' ? 'Format (ex. Reel 60s)' : 'Format (e.g. 60s Reel)'}
            className="md:col-span-3 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'fr' ? 'Notes de tournage ou accroche...' : 'Optional hook or filming notes...'}
            className="md:col-span-7 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
          <button
            type="submit"
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {lang === 'fr' ? 'Ajouter' : 'Add'}
          </button>
        </div>
      </form>

      {/* Filters: status, platform, search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit max-w-full overflow-x-auto">
          {(['all', 'idea', 'draft', 'scheduled', 'published'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                filterStatus === s
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {s === 'all' ? (lang === 'fr' ? 'Tous' : 'All') : STATUS_LABELS[s][lang]}
            </button>
          ))}
        </div>

        <select
          value={filterPlatform}
          onChange={(e) => setFilterPlatform(e.target.value as Platform | 'all')}
          aria-label={lang === 'fr' ? 'Filtrer par plateforme' : 'Filter by platform'}
          className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">{lang === 'fr' ? 'Toutes plateformes' : 'All platforms'}</option>
          {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
            <option key={p} value={p}>
              {PLATFORM_LABELS[p]}
            </option>
          ))}
        </select>

        <div className="relative flex-1 min-w-[180px]">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'fr' ? 'Rechercher un contenu...' : 'Search content...'}
            className="surface-input w-full pl-9 pr-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Data Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? 'Aucun contenu planifié pour ce filtre. Ajoutez votre première idée ci-dessus.'
              : 'No content items match this filter yet. Add your first idea above.'}
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">{lang === 'fr' ? 'Date' : 'Date'}</th>
                <th className="py-3 px-4">{lang === 'fr' ? 'Contenu' : 'Content'}</th>
                <th className="py-3 px-4">{lang === 'fr' ? 'Plateforme' : 'Platform'}</th>
                <th className="py-3 px-4">{lang === 'fr' ? 'Statut' : 'Status'}</th>
                <th className="py-3 px-4 text-right">{lang === 'fr' ? 'Action' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {item.scheduled_date}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{item.title}</div>
                    {item.notes && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.notes}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {PLATFORM_LABELS[item.platform]} · {item.format}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value as ContentStatus)}
                      className={`text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1 cursor-pointer ${STATUS_LABELS[item.status].tone}`}
                    >
                      {(Object.keys(STATUS_LABELS) as ContentStatus[]).map((s) => (
                        <option key={s} value={s} className="text-slate-900 bg-white">
                          {STATUS_LABELS[s][lang]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(item)}
                      aria-label={lang === 'fr' ? 'Dupliquer' : 'Duplicate'}
                      title={lang === 'fr' ? 'Dupliquer' : 'Duplicate'}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <CopyPlus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={lang === 'fr' ? 'Supprimer' : 'Delete'}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
