import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Upload } from 'lucide-react';
import api from '../api/axios';
import { useBookmarks } from '../hooks/useBookmarks';
import { useMaterials } from '../hooks/useMaterials';
import { useRecentDownloads } from '../hooks/useRecentDownloads';
import FileSheet from '../components/FileSheet';
import MaterialCard from '../components/MaterialCard';
import SemesterShelf from '../components/dashboard/SemesterShelf';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { CountUp } from '@/components/lightswind/count-up';

const CARDS_SHOWN = 6;

const TABS = [
  { key: 'latest', label: 'Latest' },
  { key: 'forYou', label: 'For you' },
  { key: 'saved', label: 'Saved' },
];

const primaryButton = 'inline-flex items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700';

/** Materials for the student's semester or program, best rated first. Leaves out their own uploads. */
const recommend = (materials, user) => {
  const program = user?.program?.trim().toLowerCase() || '';
  const matchesProgram = (value) => {
    const text = value?.trim().toLowerCase() || '';
    return Boolean(program && text) && (text.includes(program) || program.includes(text));
  };

  return materials
    .filter((material) => material.uploaderId !== user?.userId)
    .filter((material) => (user?.semester && String(material.semester) === String(user.semester))
      || matchesProgram(material.department)
      || matchesProgram(material.subject))
    .sort((a, b) => Number(b.averageRating || 0) - Number(a.averageRating || 0));
};

const EmptyState = ({ title, children, action }) => (
  <div className="rounded-3xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700 lg:col-span-2">
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

const SkeletonCard = () => (
  <div className="surface animate-pulse rounded-3xl p-5" aria-hidden="true">
    <div className="h-14 w-11 rounded-md bg-slate-200 dark:bg-slate-700" />
    <div className="mt-4 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
    <div className="mt-2 h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
    <div className="mt-8 h-4 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
    <div className="mt-6 h-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
  </div>
);

const LibraryTabs = ({ active, onChange, savedCount }) => {
  const refs = useRef([]);

  const handleKeyDown = (event, index) => {
    const last = TABS.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(TABS[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label="Library" className="flex rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-1">
      {TABS.map((tab, index) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            ref={(node) => { refs.current[index] = node; }}
            type="button"
            role="tab"
            id={`library-tab-${tab.key}`}
            aria-selected={selected}
            aria-controls="library-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`relative flex-1 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              selected ? 'text-brand-700 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {selected && (
              <TabPill
                layoutId="library-tab"
                // Slide on a tab change only, not when content above moves the tabs.
                layoutDependency={active}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-brand-700"
              />
            )}
            <span className="relative">
              {tab.label}
              {tab.key === 'saved' && savedCount > 0 && ` (${savedCount})`}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const TabPill = motion.span;

const DateTile = ({ value }) => {
  const date = new Date(value);
  return (
    <span className="flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-muted)]">
      <span className="text-xs leading-none text-slate-500 dark:text-slate-400">{date.toLocaleDateString('en-IN', { month: 'short' })}</span>
      <span className="mt-1 font-display text-base font-semibold leading-none text-slate-900 dark:text-white">{date.getDate()}</span>
    </span>
  );
};

const RecentDownloads = ({ materials }) => {
  const downloads = useRecentDownloads();
  const categoryOf = (item) => item.category || materials.find((material) => material.id === item.id)?.category;
  return (
    <section className="surface rounded-3xl p-6" aria-labelledby="downloads-heading">
      <h2 id="downloads-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Recent downloads</h2>
      {downloads.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Files you download show up here, so you can find them again.</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {downloads.map((item) => (
            <li key={item.id}>
              <Link to={`/materials/${item.id}`} className="-mx-2 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--surface-muted)]">
                {item.downloadedAt ? <DateTile value={item.downloadedAt} /> : <FileSheet category={categoryOf(item)} className="!h-12" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</span>
                  {item.subject && <span className="block truncate text-sm text-slate-500 dark:text-slate-400">{item.subject}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const UPLOAD_STATUSES = [
  { key: 'APPROVED', label: 'Live in the library', dot: 'bg-emerald-500' },
  { key: 'PENDING', label: 'Waiting for approval', dot: 'bg-amber-500' },
  { key: 'REJECTED', label: 'Not approved', dot: 'bg-rose-500' },
];

const YourUploads = () => {
  // Same cache entry as the Profile page.
  const { data: uploads = [], isLoading, isError } = useQuery({
    queryKey: ['profile-uploads'],
    queryFn: async () => {
      const res = await api.get('/api/materials/my');
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  let body;
  if (isLoading) {
    body = <div className="mt-4 h-20 animate-pulse rounded-xl bg-brand-100 dark:bg-brand-900/60" aria-hidden="true" />;
  } else if (isError) {
    body = <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Your uploads couldn&apos;t be loaded. Refresh the page to try again.</p>;
  } else if (uploads.length === 0) {
    body = (
      <>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">You haven&apos;t shared anything yet. Notes that helped you will help someone else.</p>
        <Link to="/upload" className={`${primaryButton} mt-4`}>Upload your first file</Link>
      </>
    );
  } else {
    body = (
      <>
        <dl className="mt-4 space-y-2.5">
          {UPLOAD_STATUSES.map(({ key, label, dot }) => {
            const count = uploads.filter((item) => (item.status || 'PENDING') === key).length;
            if (key === 'REJECTED' && count === 0) return null;
            return (
              <div key={key} className="flex items-center justify-between gap-3 text-sm">
                <dt className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                  <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
                  {label}
                </dt>
                <dd className="font-display text-base font-semibold tabular-nums text-slate-900 dark:text-white">{count}</dd>
              </div>
            );
          })}
        </dl>
        <Link to="/profile" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">See your uploads</Link>
      </>
    );
  }

  return (
    <section className="rounded-3xl border border-brand-200 bg-brand-50 p-6 dark:border-brand-800 dark:bg-brand-950/60" aria-labelledby="uploads-heading">
      <h2 id="uploads-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Your uploads</h2>
      {body}
    </section>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { bookmarkIds } = useBookmarks();
  const [activeTab, setActiveTab] = useState('latest');
  const { data: materials, isLoading, isError, refetch } = useMaterials();

  const sorted = useMemo(
    () => [...(materials || [])].sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)),
    [materials],
  );
  const saved = useMemo(() => sorted.filter((material) => bookmarkIds.includes(material.id)), [sorted, bookmarkIds]);
  const forYou = useMemo(() => recommend(sorted, user), [sorted, user]);

  const totalDownloads = sorted.reduce((sum, material) => sum + Number(material.downloadCount || 0), 0);
  const rated = sorted.filter((material) => Number(material.ratingCount) > 0);
  const averageRating = rated.length
    ? rated.reduce((sum, material) => sum + Number(material.averageRating || 0), 0) / rated.length
    : null;

  const stats = [
    { label: 'Materials shared', value: sorted.length },
    { label: 'Total downloads', value: totalDownloads },
    { label: 'Saved by you', value: saved.length },
    { label: 'Average rating', value: averageRating, decimals: 1 },
  ];

  const handleDelete = () => {
    refetch();
    queryClient.invalidateQueries(['profile-uploads']);
  };

  const hasStudyDetails = Boolean(user?.semester || user?.program);
  const emptyStates = {
    latest: (
      <EmptyState title="The library is empty" action={<Link to="/upload" className={primaryButton}>Upload material</Link>}>
        Share the first set of notes. It appears here once an admin approves it.
      </EmptyState>
    ),
    forYou: hasStudyDetails ? (
      <EmptyState title="Nothing for your course yet" action={<Link to="/search" className={primaryButton}>Browse materials</Link>}>
        Materials that match your semester or program will show up here as other students share them.
      </EmptyState>
    ) : (
      <EmptyState title="Tell us what you study" action={<Link to="/profile" className={primaryButton}>Update your profile</Link>}>
        Add your semester and program to your profile to see materials that match.
      </EmptyState>
    ),
    saved: (
      <EmptyState title="Nothing saved yet">
        Use the bookmark on any material to keep it here for later.
      </EmptyState>
    ),
  };

  const lists = { latest: sorted.slice(0, CARDS_SHOWN), forYou: forYou.slice(0, CARDS_SHOWN), saved };
  const visible = lists[activeTab];

  let library;
  if (isLoading) {
    library = Array.from({ length: 4 }).map((_, index) => <SkeletonCard key={index} />);
  } else if (isError) {
    library = (
      <EmptyState title="Materials couldn't be loaded" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection. If it keeps happening, the server may be down.
      </EmptyState>
    );
  } else if (visible.length === 0) {
    library = emptyStates[activeTab];
  } else {
    library = visible.map((material) => <MaterialCard key={material.id} material={material} onDelete={handleDelete} />);
  }

  return (
    <MainLayout>
      <section className="overflow-hidden rounded-3xl bg-brand-900 text-white" aria-labelledby="welcome-heading">
        <div className="flex flex-col gap-5 px-6 pt-7 md:px-8 md:pt-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 id="welcome-heading" className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, {user?.name || 'student'}</h1>
            <p className="mt-2 text-base text-brand-100">Open a semester to see what students have shared.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/upload" className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 sm:flex-none">
              <Upload size={16} className="mr-2" aria-hidden="true" />
              Upload material
            </Link>
            <Link to="/search" className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-white/30 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:flex-none">
              <Search size={16} className="mr-2" aria-hidden="true" />
              Browse materials
            </Link>
          </div>
        </div>
        <div className="mt-2">
          {isError
            ? <p className="px-6 pb-8 pt-4 text-sm text-brand-100 md:px-8">Folders will appear here once materials load.</p>
            : <SemesterShelf materials={sorted} userSemester={user?.semester} isLoading={isLoading} />}
        </div>
      </section>

      <dl className="surface grid grid-cols-2 rounded-3xl md:grid-cols-4 md:divide-x md:divide-[var(--line)]" aria-busy={isLoading}>
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end px-6 py-4 md:py-5">
            <dt className="text-sm text-slate-600 dark:text-slate-400">{stat.label}</dt>
            <dd className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {isLoading || isError || stat.value === null
                ? <><span aria-hidden="true">–</span><span className="sr-only">Not available yet</span></>
                : <CountUp value={stat.value} decimals={stat.decimals} />}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
        <section aria-labelledby="library-heading" className="min-w-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="library-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Library</h2>
            <LibraryTabs active={activeTab} onChange={setActiveTab} savedCount={saved.length} />
          </div>
          <div
            id="library-panel"
            role="tabpanel"
            aria-labelledby={`library-tab-${activeTab}`}
            aria-busy={isLoading}
            className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            {library}
          </div>
          {activeTab === 'latest' && sorted.length > CARDS_SHOWN && (
            <Link to="/search" className="mt-5 inline-block text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
              See all {sorted.length} materials
            </Link>
          )}
        </section>

        <aside className="grid min-w-0 grid-cols-1 content-start gap-6 lg:grid-cols-2 xl:grid-cols-1" aria-label="Your activity">
          <YourUploads />
          <RecentDownloads materials={sorted} />
        </aside>
      </div>
    </MainLayout>
  );
};

export default DashboardPage;
