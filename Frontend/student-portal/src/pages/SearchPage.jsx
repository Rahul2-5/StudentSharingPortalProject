import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Search as SearchIcon, X } from 'lucide-react';
import api from '../api/axios';
import ResultRow from '../components/search/ResultRow';
import SemesterTabs from '../components/search/SemesterTabs';
import { useBookmarks } from '../hooks/useBookmarks';
import { ExclusiveTab } from '@/components/lightswind/exclusive-tab';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];
const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'PDF', label: 'PDF' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'PPT', label: 'PPT' },
  { value: 'OTHER', label: 'Other' },
];
// "No PDFs in semester 5"
const PLURALS = { PDF: 'PDFs', IMAGE: 'images', PPT: 'slides', OTHER: 'other files' };

const primaryButton = 'inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700';

const countLabel = (count) => `${count} ${count === 1 ? 'result' : 'results'}`;

const Message = ({ title, children, action }) => (
  <div className="px-6 py-14 text-center">
    <h3 className="break-words text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-base text-slate-600 dark:text-slate-400">{children}</p>
    <div className="mt-6">{action}</div>
  </div>
);

const SkeletonRows = () => (
  <div className="divide-y divide-[var(--line)]" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((row) => (
      <div key={row} className="flex animate-pulse gap-5 px-4 py-5 sm:px-6">
        <div className="h-14 w-11 shrink-0 rounded-md bg-slate-200 dark:bg-slate-700" />
        <div className="flex-1">
          <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    ))}
  </div>
);

const SearchView = () => {
  // The address holds the search, so Back, a refresh and a shared link all keep it.
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const query = params.get('q')?.trim() || '';
  const semester = SEMESTERS.includes(params.get('semester')) ? params.get('semester') : '';
  const category = PLURALS[params.get('category')] ? params.get('category') : '';

  const [text, setText] = useState(query);
  const { bookmarkIds, toggleBookmark } = useBookmarks();

  const update = useCallback((changes) => {
    // Start from the live address: `params` is a render behind, so a quick second change would undo the first.
    const next = new URLSearchParams(window.location.search);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  }, [setParams]);

  useEffect(() => {
    const typed = text.trim();
    if (typed === query) return undefined;
    const timer = window.setTimeout(() => update({ q: typed }), 300);
    return () => window.clearTimeout(timer);
  }, [text, query, update]);

  const { data, isLoading, isError, isFetching, isPreviousData, refetch } = useQuery({
    queryKey: ['search-materials', query],
    queryFn: async () => {
      const response = await api.get('/api/materials', { params: query ? { keyword: query } : {} });
      return Array.isArray(response.data) ? response.data : [];
    },
    keepPreviousData: true,
  });

  // The keyword search returns every match at once, so the filters only have to sift through it.
  // That also gives each filter a true count.
  const found = useMemo(() => [...(data || [])].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)), [data]);
  const inSemester = (item, value) => !value || String(item.semester) === value;
  const inCategory = (item, value) => !value || item.category === value;
  const results = found.filter((item) => inSemester(item, semester) && inCategory(item, category));

  const semesterOptions = ['', ...SEMESTERS].map((value) => ({
    value,
    label: value || 'All',
    count: found.filter((item) => inCategory(item, category) && inSemester(item, value)).length,
  }));
  const categoryOptions = CATEGORIES.map((option) => ({
    ...option,
    count: data ? found.filter((item) => inSemester(item, semester) && inCategory(item, option.value)).length : undefined,
  }));

  const clearSearch = () => {
    setText('');
    update({ q: '' });
  };
  const clearAll = () => {
    setText('');
    update({ q: '', semester: '', category: '' });
  };

  let body;
  // While the next search loads, the last one's rows stay. Never call the new search empty early.
  if (isLoading || (isPreviousData && results.length === 0)) {
    body = <SkeletonRows />;
  } else if (isError) {
    body = (
      <Message title="The library couldn’t be loaded" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again.
      </Message>
    );
  } else if (results.length > 0) {
    body = (
      <ul className={`divide-y divide-[var(--line)] transition-opacity ${isPreviousData ? 'opacity-60' : ''}`}>
        {results.map((material) => (
          <ResultRow
            key={material.id}
            material={material}
            term={query}
            search={search}
            saved={bookmarkIds.includes(material.id)}
            onBookmark={toggleBookmark}
          />
        ))}
      </ul>
    );
  } else if (found.length > 0) {
    body = (
      <Message
        title={`No ${category ? PLURALS[category] : 'materials'}${semester ? ` in semester ${semester}` : ''}${query ? ` for “${query}”` : ''}`}
        action={<button type="button" onClick={() => update({ semester: '', category: '' })} className={primaryButton}>Show {found.length === 1 ? 'the 1 result' : `all ${countLabel(found.length)}`}</button>}
      >
        {found.length === 1 ? 'There is 1 result' : `There are ${countLabel(found.length)}`} outside these filters.
      </Message>
    );
  } else if (query) {
    body = (
      <Message title={`Nothing matches “${query}”`} action={<button type="button" onClick={clearSearch} className={primaryButton}>Clear search</button>}>
        Check the spelling or try a shorter word. Search looks at titles, subjects, departments and tags.
      </Message>
    );
  } else {
    body = (
      <Message title="The library is empty" action={<Link to="/upload" className={primaryButton}>Upload material</Link>}>
        Uploads show up here once an admin approves them.
      </Message>
    );
  }

  return (
    <>
      <section className="rounded-3xl bg-brand-900 p-5 text-white sm:p-8" aria-labelledby="search-heading">
        <h1 id="search-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Search the library</h1>
        <form
          role="search"
          className="relative mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            update({ q: text.trim() });
          }}
        >
          <SearchIcon size={22} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search by title, subject, department or tag"
            placeholder="Title, subject, tag or department"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={`h-14 w-full text-ellipsis rounded-2xl bg-white pl-12 text-base text-slate-900 sm:h-16 sm:pl-14 sm:text-lg ${text ? 'pr-14' : 'pr-5'} placeholder:text-slate-500 focus-visible:!outline-brand-300 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400`}
          />
          {isFetching && !isLoading && (
            <Loader2 size={18} className={`absolute top-1/2 -mt-[9px] animate-spin text-brand-600 dark:text-brand-300 ${text ? 'right-14' : 'right-5'}`} aria-hidden="true" />
          )}
          {text && (
            <button type="button" onClick={clearSearch} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white">
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </form>
        <ExclusiveTab label="File type" options={categoryOptions} value={category} onChange={(value) => update({ category: value })} className="mt-4 max-w-xl" />
      </section>

      <section aria-labelledby="results-heading">
        <SemesterTabs options={semesterOptions} value={semester} onChange={(value) => update({ semester: value })} />
        <div className="surface overflow-hidden rounded-3xl" aria-busy={isFetching}>
          <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-x-4 border-b border-[var(--line)] px-4 py-3 sm:px-6">
            <h2 id="results-heading" role="status" className="min-w-0 break-words text-lg font-semibold text-slate-900 dark:text-white">
              {isLoading && 'Loading the library…'}
              {isError && 'Results'}
              {isPreviousData && 'Searching…'}
              {!isLoading && !isError && !isPreviousData && `${countLabel(results.length)}${query ? ` for “${query}”` : ''}`}
            </h2>
            {(query || semester || category) && (
              <button type="button" onClick={clearAll} className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
                Clear all
              </button>
            )}
          </div>
          {body}
        </div>
      </section>
    </>
  );
};

/**
 * Starts over when a link, Back or Forward leads to another search, so the box shows the new words.
 * The page's own changes replace the address and do not count.
 */
const SearchPage = () => {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const [visit, setVisit] = useState(key);
  if (navigationType !== 'REPLACE' && key !== visit) setVisit(key);
  return <SearchView key={visit} />;
};

export default SearchPage;
