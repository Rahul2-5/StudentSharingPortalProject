import React, { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Loader2, Search, X } from 'lucide-react';
import FileSheet from '../FileSheet';
import BulkBar from './BulkBar';
import ReviewDialog from './ReviewDialog';
import { DECISIONS } from './useModeration';
import { fieldClass } from './styles';
import { EmptyState } from '../ui/StatePanel';
import { button, linkButton, primaryButton } from '../ui/buttons';
import { formatDate } from '../../utils/dates';
import { formatFileSize } from '../../utils/files';
import { focusAfterRemoval } from '../../utils/focus';
import { EntityGrid, sortRows } from '@/components/lightswind/entity-grid';

const TYPES = [
  { value: 'PDF', label: 'PDF' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'PPT', label: 'PPT' },
  { value: 'OTHER', label: 'Other' },
];
const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// What an admin can do with an upload that already has this status.
const ACTIONS = { PENDING: ['APPROVED', 'REJECTED'], APPROVED: ['REJECTED'], REJECTED: ['APPROVED'] };
const TITLES = { PENDING: 'waiting', APPROVED: 'approved', REJECTED: 'rejected' };
const TAB_NAMES = { PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected' };
const EMPTY = {
  PENDING: ['All caught up', 'New uploads wait here until you approve or reject them'],
  APPROVED: ['Nothing is approved yet', 'Uploads you approve are listed here and in the library'],
  REJECTED: ['Nothing is rejected', 'Uploads you reject are listed here, so you can still change your mind'],
};
// The queue is fair: whoever waits longest comes first. The other lists start with the newest.
const FIRST_SORT = { PENDING: { key: 'uploadedAt', desc: false }, APPROVED: { key: 'uploadedAt', desc: true }, REJECTED: { key: 'uploadedAt', desc: true } };

const plural = (count) => `${count.toLocaleString('en-IN')} ${count === 1 ? 'upload' : 'uploads'}`;
const time = (value) => (value ? new Date(value).getTime() : null);

const matchesWords = (material, words) => {
  const text = [material.title, material.subject, material.uploaderName, material.department, material.description, material.fileName, ...(material.tags || [])]
    .filter(Boolean).join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
};

const DecisionButton = ({ status, material, busy, onClick }) => {
  const approve = status === 'APPROVED';
  const Icon = busy ? Loader2 : approve ? Check : X;
  return (
    <button
      type="button"
      aria-label={`${DECISIONS[status].verb} ${material.title}`}
      aria-disabled={busy}
      onClick={() => !busy && onClick()}
      className={`${button} h-10 border px-3 aria-disabled:cursor-progress aria-disabled:opacity-60 ${
        approve
          ? 'border-emerald-300 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/60'
          : 'border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/60'
      }`}
    >
      <Icon size={16} className={busy ? 'animate-spin' : ''} aria-hidden="true" />
      {DECISIONS[status].verb}
    </button>
  );
};

const SkeletonRows = () => (
  <div className="divide-y divide-[var(--line)]" aria-hidden="true">
    {[1, 2, 3, 4].map((row) => (
      <div key={row} className="flex animate-pulse items-center gap-5 px-6 py-4">
        <div className="h-12 w-9 shrink-0 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    ))}
  </div>
);

/** The list of uploads with one status, with everything needed to decide on them. */
const UploadsDesk = ({ uploads, query, status, params, update, moderation }) => {
  const { moderate, busyIds, progress } = moderation;
  const type = TYPES.some((option) => option.value === params.get('type')) ? params.get('type') : '';
  const semester = SEMESTERS.includes(params.get('semester')) ? params.get('semester') : '';
  const [text, setText] = useState(params.get('q') || '');
  const [sorts, setSorts] = useState(FIRST_SORT);
  const [picked, setPicked] = useState(() => new Set());
  const [report, setReport] = useState(null);
  // A notification about a new upload leads here with the upload in the address.
  const [openId, setOpenId] = useState(() => Number(params.get('open')) || null);
  const [review, setReview] = useState({ busy: null, error: '', last: null });
  const heading = useRef(null);
  const returnTo = useRef(null);

  const [shownStatus, setShownStatus] = useState(status);
  if (shownStatus !== status) {
    setShownStatus(status);
    setPicked(new Set());
    setReport(null);
  }

  // The box filters at once. The address follows, so Back from an upload's page restores the search.
  // The upload it asked for is open by then, and a reload shouldn't open it again.
  useEffect(() => {
    const timer = window.setTimeout(() => update({ q: text.trim(), open: '' }), 300);
    return () => window.clearTimeout(timer);
  }, [text, update]);

  const words = useMemo(() => text.toLowerCase().split(/\s+/).filter(Boolean), [text]);
  const inType = (item, value) => !value || (item.category || 'OTHER') === value;
  const inSemester = (item, value) => !value || String(item.semester) === value;
  const statusOf = (item) => item.status || 'PENDING';

  const found = useMemo(() => uploads.filter((item) => matchesWords(item, words)), [uploads, words]);
  const here = found.filter((item) => statusOf(item) === status);
  const matching = here.filter((item) => inType(item, type) && inSemester(item, semester));
  const filtered = Boolean(words.length || type || semester);

  const actions = ACTIONS[status];
  const columns = useMemo(() => [
    {
      key: 'title',
      label: 'Upload',
      sortValue: (item) => item.title,
      sortLabels: ['Title, A to Z', 'Title, Z to A'],
      className: 'xl:w-[36%]',
      cell: (item) => (
        <div className="flex items-center gap-3.5">
          <FileSheet category={item.category} className="hidden !h-12 !w-[38px] sm:flex" />
          <div className="min-w-0">
            <button
              type="button"
              id={`upload-${item.id}`}
              onClick={() => setOpenId(item.id)}
              title={item.title.length > 90 ? item.title : undefined}
              className="line-clamp-3 text-left text-base font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere] underline-offset-4 hover:text-brand-700 hover:underline dark:text-white dark:hover:text-brand-300"
            >
              {item.title}
            </button>
            {item.subject && <p className="mt-0.5 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-400">{item.subject}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'uploaderName',
      label: 'Uploaded by',
      sortValue: (item) => item.uploaderName,
      sortLabels: ['Student, A to Z', 'Student, Z to A'],
      className: 'mt-1.5 [overflow-wrap:anywhere] xl:mt-0 xl:min-w-[130px] xl:max-w-[180px]',
      cell: (item) => <><span className="xl:hidden">by </span>{item.uploaderName || 'Unknown'}</>,
    },
    {
      key: 'semester',
      label: 'Semester',
      sortValue: (item) => item.semester,
      sortLabels: ['Semester, low to high', 'Semester, high to low'],
      className: 'mr-4 mt-1.5 inline-block tabular-nums xl:mr-0 xl:mt-0',
      cell: (item) => item.semester
        ? <><span className="xl:hidden">Semester </span>{item.semester}</>
        : <><span className="hidden xl:inline" aria-hidden="true">–</span><span className="xl:sr-only">No semester</span></>,
    },
    status === 'APPROVED'
      ? {
        key: 'downloadCount',
        label: 'Downloads',
        descFirst: true,
        sortValue: (item) => item.downloadCount || 0,
        sortLabels: ['Fewest downloads', 'Most downloads'],
        className: 'mr-4 mt-1.5 inline-block tabular-nums xl:mr-0 xl:mt-0',
        cell: (item) => <>{(item.downloadCount || 0).toLocaleString('en-IN')}<span className="xl:hidden"> {item.downloadCount === 1 ? 'download' : 'downloads'}</span></>,
      }
      : {
        key: 'fileSize',
        label: 'Size',
        descFirst: true,
        sortValue: (item) => item.fileSize,
        sortLabels: ['Smallest files', 'Largest files'],
        className: 'mr-4 mt-1.5 inline-block whitespace-nowrap tabular-nums xl:mr-0 xl:mt-0',
        cell: (item) => formatFileSize(item.fileSize),
      },
    {
      key: 'uploadedAt',
      label: 'Uploaded',
      descFirst: true,
      sortValue: (item) => time(item.uploadedAt),
      sortLabels: ['Oldest first', 'Newest first'],
      className: 'mt-1.5 inline-block whitespace-nowrap tabular-nums xl:mt-0',
      cell: (item) => formatDate(item.uploadedAt),
    },
  ], [status]);

  const rows = sortRows(matching, columns, sorts[status]);

  // Only uploads that can be seen under the current filters are ever changed in bulk.
  const chosen = rows.filter((item) => picked.has(item.id));

  const focusUpload = (id) => focusAfterRemoval(() => {
    (document.getElementById(`upload-${id}`) || heading.current)?.focus({ preventScroll: true });
  });

  const undo = async (material, from) => {
    const { failed } = await moderate([material], from);
    if (failed.length) toast.error(`“${material.title}” couldn’t be moved back. ${failed[0].reason}`);
    else toast.success(`“${material.title}” is back in ${TAB_NAMES[from]}`);
    return failed.length === 0;
  };

  const announce = (material, next, from) => toast.success((item) => (
    <span className="flex items-center gap-3">
      <span className="min-w-0 flex-1 break-words">“{material.title}” {DECISIONS[next].done}</span>
      <button
        type="button"
        onClick={() => {
          toast.dismiss(item.id);
          undo(material, from);
        }}
        className="shrink-0 rounded-lg bg-brand-100 px-2.5 py-1 font-semibold text-brand-800 transition-colors hover:bg-brand-200 dark:bg-brand-900 dark:text-brand-100 dark:hover:bg-brand-800"
      >
        Undo
      </button>
    </span>
  ), { duration: 6000 });

  const neighbour = (material) => {
    const index = rows.findIndex((item) => item.id === material.id);
    return rows[index + 1] || rows[index - 1];
  };

  const decide = async (material, next) => {
    const beside = neighbour(material);
    const { failed } = await moderate([material], next);
    if (failed.length) {
      toast.error(`“${material.title}” couldn’t be ${DECISIONS[next].done}. ${failed[0].reason}`);
      return;
    }
    announce(material, next, statusOf(material));
    focusUpload(beside?.id);
  };

  const decideInReview = async (next) => {
    const material = open;
    const beside = neighbour(material);
    setReview({ busy: next, error: '', last: null });
    const { failed } = await moderate([material], next);
    if (failed.length) {
      setReview({ busy: null, error: `This upload couldn’t be ${DECISIONS[next].done}. ${failed[0].reason}`, last: null });
      return;
    }
    if (beside) {
      setReview({ busy: null, error: '', last: { material, title: material.title, status: next, from: statusOf(material) } });
      setOpenId(beside.id);
    } else {
      closeReview();
      announce(material, next, statusOf(material));
    }
  };

  const undoInReview = async () => {
    const { material, from } = review.last;
    setReview({ busy: null, error: '', last: null });
    if (await undo(material, from)) setOpenId(material.id);
  };

  const show = (id) => {
    setReview((current) => ({ ...current, error: '' }));
    setOpenId(id);
  };

  const closeReview = () => {
    returnTo.current = openId;
    setOpenId(null);
    setReview({ busy: null, error: '', last: null });
  };

  const runBulk = async (materials, next) => {
    setReport(null);
    const { saved, failed } = await moderate(materials, next);
    if (saved.length) toast.success(`${plural(saved.length)} ${DECISIONS[next].done}`);
    // What failed stays selected, ready for another try.
    setPicked(new Set(failed.map(({ material }) => material.id)));
    setReport(failed.length ? { status: next, failed, total: materials.length } : null);
    focusUpload();
  };

  const retryable = report ? report.failed.map(({ material }) => uploads.find((item) => item.id === material.id)).filter(Boolean) : [];

  const open = openId === null ? null : uploads.find((item) => item.id === openId) || null;

  // Its student may delete an upload while it is open here, or just before the notification about it is clicked.
  const gone = openId !== null && !open && query.isSuccess && !query.isFetching;
  useEffect(() => {
    if (gone) toast.error('This upload has been deleted in the meantime');
  }, [gone]);

  const clearFilters = () => {
    setText('');
    update({ q: '', type: '', semester: '' });
  };

  const typeOptions = TYPES.map((option) => ({ ...option, count: here.filter((item) => inSemester(item, semester) && inType(item, option.value)).length }));
  const semesterOptions = SEMESTERS.map((value) => ({ value, count: here.filter((item) => inType(item, type) && inSemester(item, value)).length }));
  const elsewhere = Object.keys(ACTIONS).filter((other) => other !== status)
    .map((other) => ({ status: other, count: found.filter((item) => statusOf(item) === other && inType(item, type) && inSemester(item, semester)).length }))
    .filter((other) => other.count > 0);

  let body;
  if (query.isLoading) {
    body = <SkeletonRows />;
  } else if (query.isError) {
    body = (
      <EmptyState mood="surprised" title="The uploads couldn’t be loaded" action={<button type="button" onClick={() => query.refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </EmptyState>
    );
  } else if (rows.length > 0) {
    body = (
      <EntityGrid
        label={`${TAB_NAMES[status]} uploads`}
        columns={[...columns, {
          key: 'actions',
          label: 'Decision',
          className: 'mt-3 xl:mt-0 xl:whitespace-nowrap',
          cell: (item) => (
            <div className="flex gap-2">
              {actions.map((next) => (
                <DecisionButton key={next} status={next} material={item} busy={busyIds.has(item.id)} onClick={() => decide(item, next)} />
              ))}
            </div>
          ),
        }]}
        rows={rows}
        rowId={(item) => item.id}
        rowName={(item) => item.title}
        sort={sorts[status]}
        onSort={(sort) => setSorts((current) => ({ ...current, [status]: sort }))}
        selection={{ ids: picked, onChange: setPicked, locked: Boolean(progress) }}
        resetKey={`${status} ${text} ${type} ${semester} ${sorts[status].key} ${sorts[status].desc}`}
      />
    );
  } else if (filtered) {
    body = (
      <EmptyState
        title={`Nothing ${TITLES[status]} matches`}
        action={(
          <>
            {elsewhere.map((other) => (
              <button key={other.status} type="button" onClick={() => update({ status: other.status === 'PENDING' ? '' : other.status })} className={primaryButton}>
                Show {other.count} in {TAB_NAMES[other.status]}
              </button>
            ))}
            <button type="button" onClick={clearFilters} className={elsewhere.length ? linkButton : primaryButton}>Clear filters</button>
          </>
        )}
      >
        {elsewhere.length ? 'There are matches under another status' : 'Try fewer words, or another file type or semester'}
      </EmptyState>
    );
  } else {
    body = <EmptyState mood={status === 'PENDING' ? 'happy' : 'idle'} title={EMPTY[status][0]}>{EMPTY[status][1]}</EmptyState>;
  }

  return (
    <section aria-labelledby="desk-heading">
      <div className="surface overflow-hidden rounded-3xl" aria-busy={query.isFetching}>
        <div className="flex flex-col gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
          <h2 id="desk-heading" ref={heading} tabIndex={-1} className="mr-auto text-lg font-semibold tabular-nums text-slate-900 outline-none dark:text-white">
            <span role="status">
              {query.isLoading && 'Loading…'}
              {query.isError && 'Uploads'}
              {query.data && `${plural(rows.length)} ${TITLES[status]}`}
            </span>
          </h2>
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <div className="relative w-full sm:min-w-0 sm:flex-1 lg:w-56 lg:flex-none xl:w-64">
              <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <input
                type="search"
                autoComplete="off"
                aria-label="Search uploads by title, subject, student or tag"
                placeholder="Title, subject or student"
                value={text}
                onChange={(event) => setText(event.target.value)}
                className={`${fieldClass} w-full pl-10 pr-3`}
              />
            </div>
            <select aria-label="File type" value={type} onChange={(event) => update({ type: event.target.value })} className={`${fieldClass} min-w-0 flex-1 px-2.5 sm:flex-none`}>
              <option value="">All types</option>
              {typeOptions.map((option) => <option key={option.value} value={option.value}>{option.label} ({option.count})</option>)}
            </select>
            <select aria-label="Semester" value={semester} onChange={(event) => update({ semester: event.target.value })} className={`${fieldClass} min-w-0 flex-1 px-2.5 sm:flex-none`}>
              <option value="">All semesters</option>
              {semesterOptions.map((option) => <option key={option.value} value={option.value}>Semester {option.value} ({option.count})</option>)}
            </select>
          </div>
        </div>

        {report && (
          <div role="alert" className="border-b border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-100 sm:px-6">
            <p className="font-semibold">{report.failed.length} of {plural(report.total)} couldn’t be {DECISIONS[report.status].done}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {report.failed.map(({ material, reason }) => <li key={material.id} className="break-words">{material.title}: {reason}</li>)}
            </ul>
            <div className="mt-3 flex gap-5 font-semibold">
              {retryable.length > 0 && <button type="button" disabled={Boolean(progress)} onClick={() => runBulk(retryable, report.status)} className="underline underline-offset-4">Try {plural(retryable.length)} again</button>}
              <button type="button" onClick={() => setReport(null)} className="underline underline-offset-4">Close</button>
            </div>
          </div>
        )}
        {body}
      </div>

      {(chosen.length > 0 || progress) && (
        <BulkBar
          key={status}
          count={chosen.length}
          from={status}
          actions={actions}
          progress={progress}
          onRun={(next) => runBulk(chosen, next)}
          onClear={() => {
            setPicked(new Set());
            focusUpload();
          }}
        />
      )}

      <ReviewDialog
        material={open}
        queue={rows}
        // Not by its own status: another admin may decide while it is open, and "Reject" would jump to where "Approve" was.
        actions={actions}
        busy={review.busy}
        error={review.error}
        last={review.last}
        onShow={show}
        onDecide={decideInReview}
        onUndo={undoInReview}
        onClose={closeReview}
        onClosed={() => (document.getElementById(`upload-${returnTo.current}`) || heading.current)?.focus({ preventScroll: true })}
      />
    </section>
  );
};

export default UploadsDesk;
