import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useReducedMotion } from 'framer-motion';
import api from '../api/axios';
import MaterialCard from '../components/MaterialCard';
import PortalCommandMenu from '../components/layout/PortalCommandMenu';
import ShelfFooter from '../components/layout/ShelfFooter';
import Features from '../components/landing/Features';
import FileTypes from '../components/landing/FileTypes';
import Hero from '../components/landing/Hero';
import HowItWorks from '../components/landing/HowItWorks';
import LandingHeader from '../components/landing/LandingHeader';
import Questions from '../components/landing/Questions';
import SearchResults from '../components/landing/SearchResults';
import { MaterialGrid, SkeletonGrid } from '../components/landing/parts';
import { EmptyState } from '../components/ui/StatePanel';
import { primaryButton } from '../components/ui/buttons';
import { useTheme } from '../context/ThemeContext';
import { useAddressFilters } from '../hooks/useAddressFilters';
import useCommandMenu from '../hooks/useCommandMenu';
import useMedia from '../hooks/useMedia';
import dashboardDark from '../assets/landing/dashboard-dark.webp';
import dashboardLight from '../assets/landing/dashboard-light.webp';
import phoneDark from '../assets/landing/phone-dark.webp';
import phoneLight from '../assets/landing/phone-light.webp';
import usePageTitle from '../hooks/usePageTitle';
import { FOR_VISITORS, loadPagesAhead } from '../routes/pages';
import { SITE_NAME } from '../utils/site';
import { ContainerScroll } from '@/components/lightswind/container-scroll';

const LATEST = 4;
const heading = 'text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl';

/** The newest first. The backend sends the oldest first. */
const fetchMaterials = async (params) => {
  const { data } = await api.get('/api/materials', { params });
  return Array.isArray(data) ? data.sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)) : [];
};

/** An empty keyword waits. Typing and sending the same words share one answer. */
const useLibrarySearch = (keyword) => useQuery({
  queryKey: ['landing-search-results', keyword],
  queryFn: () => fetchMaterials({ keyword }),
  enabled: Boolean(keyword),
  keepPreviousData: true,
  staleTime: 30000,
});

const DashboardShot = () => {
  const { theme } = useTheme();
  const phone = useMedia('(max-width: 639px)');
  const short = useMedia('(max-height: 599px)');
  const reduced = useReducedMotion();
  const dark = theme === 'dark';
  const src = phone ? (dark ? phoneDark : phoneLight) : (dark ? dashboardDark : dashboardLight);

  return (
    <ContainerScroll
      title="Your semester, one click away"
      description="The dashboard keeps a folder for every semester, the newest files, and how your own uploads are doing"
      caption="Shown with example files"
      frame={phone ? 'phone' : 'browser'}
      label={SITE_NAME}
      still={reduced || short}
    >
      <img src={src} alt="The dashboard, with a row of semester folders above the latest files" loading="lazy" className="min-h-0 w-full flex-1 object-cover object-left-top" />
    </ContainerScroll>
  );
};

const LandingPage = () => {
  usePageTitle();
  const [params, update] = useAddressFilters();
  const query = params.get('q')?.trim() || '';
  const [text, setText] = useState(query);
  const [typed, setTyped] = useState(query);
  const [visit, setVisit] = useState(0);
  const [menuOpen, setMenuOpen] = useCommandMenu();
  const page = useRef(null);

  // The library and its files open from here.
  useEffect(() => loadPagesAhead(FOR_VISITORS), []);

  useEffect(() => {
    const timer = window.setTimeout(() => setTyped(text.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [text]);

  const library = useQuery({ queryKey: ['landing-featured-materials'], queryFn: () => fetchMaterials(), staleTime: 60000 });
  const live = useLibrarySearch(typed);
  const sent = useLibrarySearch(query);

  const popular = useMemo(() => library.data && [...library.data].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)), [library.data]);

  const readable = popular?.find(({ category }) => category === 'PDF' || category === 'IMAGE');

  // While the first letters are looked up, the shelf stays as it was.
  const matching = Boolean(typed && live.data);
  const found = live.data?.length;
  let note = 'No account needed to download';
  if (typed) {
    if (live.isError) note = 'The search isn’t working right now. Try again in a moment.';
    else if (!live.data || live.isPreviousData) note = 'Searching…';
    else if (found === 0) note = `Nothing matches “${typed}”. Try a shorter word.`;
    else note = `${found.toLocaleString('en-IN')} ${found === 1 ? 'file matches' : 'files match'}`;
  }

  // Wisp, at the end of the shelf, searches along.
  let mood = 'idle';
  if (text.trim() !== typed || (typed && !live.isError && (!live.data || live.isPreviousData))) mood = 'thinking';
  else if (typed) mood = found ? 'happy' : 'surprised';

  const handleSubmit = (event) => {
    event.preventDefault();
    const words = text.trim();
    setTyped(words);
    update({ q: words });
    if (words) setVisit((count) => count + 1);
  };

  const clearSearch = () => {
    setText('');
    setTyped('');
    update({ q: '' });
    const field = page.current?.querySelector('input[type=search]');
    field?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };

  let latest;
  if (library.isLoading) {
    latest = <SkeletonGrid count={LATEST} className="lg:grid-cols-4" />;
  } else if (library.isError) {
    latest = (
      <EmptyState title="The latest files couldn’t be loaded" mood="surprised" className="surface rounded-3xl" action={<button type="button" onClick={() => library.refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </EmptyState>
    );
  } else if (library.data.length === 0) {
    latest = (
      <EmptyState title="The library is empty" className="surface rounded-3xl" action={<Link to="/upload" className={primaryButton}>Upload material</Link>}>
        Be the first to share something. It appears here once an admin approves it.
      </EmptyState>
    );
  } else {
    latest = (
      <MaterialGrid className="lg:grid-cols-4">
        {library.data.slice(0, LATEST).map((material) => <MaterialCard key={material.id} material={material} showActions={false} />)}
      </MaterialGrid>
    );
  }

  return (
    <div ref={page} className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <LandingHeader />
      <main>
        <Hero
          text={text}
          onText={setText}
          onSubmit={handleSubmit}
          onClear={clearSearch}
          note={note}
          shelf={{ library: popular, found: matching ? live.data : undefined, query: typed, mood }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {query && <SearchResults query={query} visit={visit} result={sent} onClear={clearSearch} />}

          <section id="browse" aria-labelledby="browse-heading" className="scroll-mt-16 pt-16 sm:pt-24">
            <h2 id="browse-heading" className={`${heading} mb-6`}>Browse by file type</h2>
            <FileTypes library={library.data} />
          </section>

          <section aria-labelledby="latest-heading" className="pt-16 sm:pt-24">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="latest-heading" className={heading}>Latest in the library</h2>
              <Link to="/search" className="rounded-lg text-base font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">See the whole library</Link>
            </div>
            {latest}
          </section>
        </div>

        <DashboardShot />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-16 pt-16 sm:pt-24">
            <h2 id="how-heading" className={`${heading} mb-10`}>How it works</h2>
            <HowItWorks />
          </section>

          <section id="features" aria-labelledby="features-heading" className="scroll-mt-16 pt-16 sm:pt-24">
            <h2 id="features-heading" className={heading}>What else it does</h2>
            <p className="mb-10 mt-3 text-lg text-slate-600 dark:text-slate-400">Everything on these shelves works, so try it</p>
            <Features material={readable} onSearch={() => setMenuOpen(true)} />
          </section>

          <section id="questions" aria-labelledby="questions-heading" className="scroll-mt-16 py-16 sm:py-24">
            <Questions />
          </section>
        </div>
      </main>
      <ShelfFooter width="max-w-[76rem]" />
      <PortalCommandMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </div>
  );
};

export default LandingPage;
