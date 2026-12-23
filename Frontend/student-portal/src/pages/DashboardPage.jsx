import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Search, Upload } from 'lucide-react';
import { useAddressFilters } from '../hooks/useAddressFilters';
import { useBookmarks } from '../hooks/useBookmarks';
import { useMaterials } from '../hooks/useMaterials';
import { useMyUploads } from '../hooks/useMyUploads';
import usePageTitle from '../hooks/usePageTitle';
import { useRecentDownloads } from '../hooks/useRecentDownloads';
import FileSheet from '../components/FileSheet';
import MaterialCard from '../components/MaterialCard';
import MaterialLink from '../components/MaterialLink';
import { MaterialSkeleton, cardGrid } from '../components/MaterialFace';
import PillTabs from '../components/PillTabs';
import StatStrip from '../components/StatStrip';
import TabContent from '../components/TabContent';
import TopDownloads from '../components/TopDownloads';
import SemesterShelf from '../components/dashboard/SemesterShelf';
import { EmptyState } from '../components/ui/StatePanel';
import { panelButton, panelSecondaryButton, primaryButton, textLink } from '../components/ui/buttons';
import { useAuth } from '../context/AuthContext';
import { mostUsed } from '../utils/frequent';
import { ratingSummary } from '../utils/uploadStats';

const CARDS_SHOWN = 6;
const SUBJECTS_SHOWN = 8;

const TABS = [
  { key: 'latest', label: 'Latest' },
  { key: 'forYou', label: 'For you' },
  { key: 'saved', label: 'Saved' },
];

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

const Message = (props) => <EmptyState className="surface col-span-full rounded-3xl" {...props} />;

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
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Files you download show up here, so you can find them again</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {downloads.map((item) => (
            <li key={item.id}>
              <MaterialLink id={item.id} className="-mx-2 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--surface-muted)]">
                {item.downloadedAt ? <DateTile value={item.downloadedAt} /> : <FileSheet category={categoryOf(item)} className="!h-12" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{item.title}</span>
                  {item.subject && <span className="block truncate text-sm text-slate-500 dark:text-slate-400">{item.subject}</span>}
                </span>
              </MaterialLink>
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
  const { data: uploads = [], isLoading, isError } = useMyUploads();

  let body;
  if (isLoading) {
    body = <div className="mt-4 h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" aria-hidden="true" />;
  } else if (isError) {
    body = <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Your uploads couldn’t be loaded. Refresh the page to try again.</p>;
  } else if (uploads.length === 0) {
    body = (
      <>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">You haven’t shared anything yet. Notes that helped you will help someone else.</p>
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
        <Link to="/profile" className={`${textLink} mt-4 inline-block`}>See your uploads</Link>
      </>
    );
  }

  return (
    <section className="surface rounded-3xl p-6" aria-labelledby="uploads-heading">
      <h2 id="uploads-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Your uploads</h2>
      {body}
    </section>
  );
};

/** The subjects with the most files. Each one opens as a search. */
const Subjects = ({ materials }) => {
  const subjects = mostUsed(materials, 'subject').slice(0, SUBJECTS_SHOWN);
  if (subjects.length === 0) return null;

  return (
    <section className="min-w-0 py-2" aria-labelledby="subjects-heading">
      <h2 id="subjects-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Subjects</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {subjects.map(({ name, count }) => (
          <li key={name} className="max-w-full">
            <Link to={`/search?q=${encodeURIComponent(name)}`} className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white">
              <span className="truncate">{name}</span>
              {count > 1 && <span className="shrink-0 font-normal tabular-nums text-slate-500 dark:text-slate-400">{count}<span className="sr-only"> materials</span></span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { bookmarkIds } = useBookmarks();
  const [params, update] = useAddressFilters();
  const activeTab = TABS.some(({ key }) => key === params.get('tab')) ? params.get('tab') : 'latest';
  usePageTitle('Dashboard');
  const { data: materials, isLoading, isError, refetch } = useMaterials();

  const sorted = useMemo(
    () => [...(materials || [])].sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)),
    [materials],
  );
  const saved = useMemo(() => sorted.filter((material) => bookmarkIds.includes(material.id)), [sorted, bookmarkIds]);
  const forYou = useMemo(() => recommend(sorted, user), [sorted, user]);

  const totalDownloads = sorted.reduce((sum, material) => sum + Number(material.downloadCount || 0), 0);

  const stats = [
    { label: 'Materials shared', value: sorted.length },
    { label: 'Total downloads', value: totalDownloads },
    { label: 'Saved by you', value: saved.length },
    { label: 'Average rating', value: ratingSummary(sorted).average, decimals: 1 },
  ];

  const handleDelete = () => {
    refetch();
    queryClient.invalidateQueries(['profile-uploads']);
  };

  const hasStudyDetails = Boolean(user?.semester || user?.program);
  const emptyStates = {
    latest: (
      <Message title="The library is empty" action={<Link to="/upload" className={primaryButton}>Upload material</Link>}>
        Share the first set of notes. It appears here once an admin approves it.
      </Message>
    ),
    forYou: hasStudyDetails ? (
      <Message title="Nothing for your course yet" action={<Link to="/search" className={primaryButton}>Browse materials</Link>}>
        Materials that match your semester or program will show up here as other students share them
      </Message>
    ) : (
      <Message title="Tell us what you study" action={<Link to="/profile" className={primaryButton}>Update your profile</Link>}>
        Add your semester and program to your profile to see materials that match
      </Message>
    ),
    saved: (
      <Message title="Nothing saved yet">Use the bookmark on any material to keep it here for later</Message>
    ),
  };

  const lists = { latest: sorted.slice(0, CARDS_SHOWN), forYou: forYou.slice(0, CARDS_SHOWN), saved };
  const visible = lists[activeTab];
  const ids = visible.map(({ id }) => id);

  let library;
  if (isLoading) {
    library = Array.from({ length: 4 }).map((_, index) => <MaterialSkeleton key={index} />);
  } else if (isError) {
    library = (
      <Message mood="surprised" title="The library couldn’t be loaded" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </Message>
    );
  } else if (visible.length === 0) {
    library = emptyStates[activeTab];
  } else {
    library = visible.map((material) => <MaterialCard key={material.id} material={material} list={ids} onDelete={handleDelete} />);
  }

  return (
    <>
      <section className="top-panel squared overflow-hidden rounded-3xl text-white" aria-labelledby="folders-heading">
        <div className="flex flex-col gap-5 px-6 pt-7 md:px-8 md:pt-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h1 id="folders-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Semester folders</h1>
            <p className="mt-2 text-base text-brand-100">Open one to see what students have shared</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/upload" className={`${panelButton} flex-1 whitespace-nowrap sm:flex-none`}>
              <Upload size={16} aria-hidden="true" />
              Upload material
            </Link>
            <Link to="/search" className={`${panelSecondaryButton} flex-1 whitespace-nowrap sm:flex-none`}>
              <Search size={16} aria-hidden="true" />
              Browse materials
            </Link>
          </div>
        </div>
        <div className="mt-2">
          {isError
            ? <p className="px-6 pb-8 pt-4 text-sm text-brand-100 md:px-8">The folders appear here once the library loads</p>
            : <SemesterShelf materials={sorted} userSemester={user?.semester} isLoading={isLoading} />}
        </div>
      </section>

      <StatStrip stats={stats} pending={isLoading} unavailable={isError} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
        <section aria-labelledby="library-heading" className="min-w-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="library-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Library</h2>
            <PillTabs id="library" label="Library" tabs={TABS.map((tab) => (tab.key === 'saved' ? { ...tab, count: saved.length } : tab))} active={activeTab} onChange={(tab) => update({ tab: tab === 'latest' ? '' : tab })} />
          </div>
          <div
            id="library-panel"
            role="tabpanel"
            aria-labelledby={`library-tab-${activeTab}`}
            aria-busy={isLoading}
            className="mt-5"
          >
            <TabContent position={TABS.findIndex(({ key }) => key === activeTab)} className={cardGrid}>{library}</TabContent>
          </div>
          {activeTab === 'latest' && sorted.length > CARDS_SHOWN && (
            <Link to="/search" className={`${textLink} mt-5 inline-block`}>
              See all {sorted.length} materials
            </Link>
          )}
        </section>

        <aside className="grid min-w-0 grid-cols-1 content-start gap-6 lg:grid-cols-2 xl:grid-cols-1" aria-label="Your activity">
          <YourUploads />
          {sorted.length > 0 && (
            <section className="surface min-w-0 rounded-3xl p-6" aria-labelledby="top-heading">
              <h2 id="top-heading" className="text-lg font-semibold text-slate-900 dark:text-white">Most downloaded</h2>
              <TopDownloads materials={sorted} />
            </section>
          )}
          <RecentDownloads materials={sorted} />
          <Subjects materials={sorted} />
        </aside>
      </div>
    </>
  );
};

export default DashboardPage;
