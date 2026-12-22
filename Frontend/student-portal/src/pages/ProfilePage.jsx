import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import FileSheet from '../components/FileSheet';
import MaterialCard from '../components/MaterialCard';
import PillTabs from '../components/PillTabs';
import DetailsForm from '../components/profile/DetailsForm';
import PasswordForm from '../components/profile/PasswordForm';
import ProfileHeader from '../components/profile/ProfileHeader';
import UploadStats from '../components/profile/UploadStats';
import ResultRow from '../components/search/ResultRow';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { useMaterials } from '../hooks/useMaterials';
import { useMyUploads } from '../hooks/useMyUploads';
import { useRecentDownloads } from '../hooks/useRecentDownloads';
import { formatDate } from '../utils/dates';

const UPLOADS_SHOWN = 6;

const primaryButton = 'inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700';

const Message = ({ title, children, action }) => (
  <div className="rounded-3xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700">
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-base text-slate-600 dark:text-slate-400">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

const Skeleton = () => (
  <div className="grid animate-pulse gap-5 lg:grid-cols-2" aria-hidden="true">
    {[1, 2].map((item) => <div key={item} className="surface h-64 rounded-3xl" />)}
  </div>
);

const Uploads = ({ query, uploads, onDeleted }) => {
  const [showAll, setShowAll] = useState(false);

  if (query.isLoading) return <Skeleton />;
  if (query.isError) {
    return (
      <Message title="Your uploads couldn’t be loaded" action={<button type="button" onClick={() => query.refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again.
      </Message>
    );
  }
  if (uploads.length === 0) return <Message title="No uploads yet">Files you share are listed here, with their approval status.</Message>;

  const visible = showAll ? uploads : uploads.slice(0, UPLOADS_SHOWN);
  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {visible.map((material) => <MaterialCard key={material.id} material={material} showStatus onDelete={onDeleted} />)}
      </div>
      {uploads.length > visible.length && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-5 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
          Show all {uploads.length} uploads
        </button>
      )}
    </>
  );
};

const Downloads = ({ downloads }) => {
  if (downloads.length === 0) {
    return <Message title="No downloads yet" action={<Link to="/search" className={primaryButton}>Search the library</Link>}>Your latest downloads are kept here, so you can find them again.</Message>;
  }
  return (
    <ul className="surface divide-y divide-[var(--line)] overflow-hidden rounded-3xl">
      {downloads.map((item) => (
        <li key={item.id} className="group relative flex items-center gap-4 px-4 py-4 transition-colors hover:bg-brand-50 dark:hover:bg-white/5 sm:gap-5 sm:px-6">
          <FileSheet category={item.category} />
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-snug">
              <Link
                to={`/materials/${item.id}`}
                className="break-words text-slate-900 after:absolute after:inset-0 group-hover:text-brand-700 focus-visible:!outline-none focus-visible:after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-brand-500 dark:text-white dark:group-hover:text-brand-300"
              >
                {item.title}
              </Link>
            </h3>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {[item.subject, item.downloadedAt && `downloaded ${formatDate(item.downloadedAt)}`].filter(Boolean).join(', ')}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
};

const Bookmarks = ({ query, bookmarks, onRemove }) => {
  if (query.isLoading) return <Skeleton />;
  if (query.isError) {
    return (
      <Message title="Your bookmarks couldn’t be loaded" action={<button type="button" onClick={() => query.refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again.
      </Message>
    );
  }
  if (bookmarks.length === 0) {
    return <Message title="No bookmarks yet" action={<Link to="/search" className={primaryButton}>Search the library</Link>}>Use the bookmark on any material to keep it here for later.</Message>;
  }
  return (
    <ul className="surface divide-y divide-[var(--line)] overflow-hidden rounded-3xl">
      {bookmarks.map((material) => <ResultRow key={material.id} material={material} saved onBookmark={onRemove} />)}
    </ul>
  );
};

const ProfilePage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('uploads');
  const [openForm, setOpenForm] = useState(null);
  const [preview, setPreview] = useState(null);
  const detailsRef = useRef(null);
  const passwordRef = useRef(null);
  const panelRef = useRef(null);

  const { bookmarkIds, toggleBookmark } = useBookmarks();
  const downloads = useRecentDownloads();
  const library = useMaterials();
  const bookmarks = useMemo(() => (library.data || []).filter((material) => bookmarkIds.includes(material.id)), [library.data, bookmarkIds]);

  const myUploads = useMyUploads();
  const uploads = useMemo(() => [...(myUploads.data || [])].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)), [myUploads.data]);

  const closeForm = () => {
    (openForm === 'details' ? detailsRef : passwordRef).current?.focus();
    setOpenForm(null);
  };

  const handleSaved = (details) => {
    if (details) updateUser(details);
    closeForm();
  };

  const handleDeleted = (id) => {
    queryClient.setQueryData(['profile-uploads'], (list = []) => list.filter((item) => item.id !== id));
    queryClient.invalidateQueries(['dashboard-materials']);
    // The card with the focused button is gone, so keep keyboard users in the list.
    panelRef.current?.focus({ preventScroll: true });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const removeBookmark = (id) => {
    toggleBookmark(id);
    toast.success('Bookmark removed');
  };

  const tabs = [
    { key: 'uploads', label: 'Uploads', count: uploads.length },
    { key: 'downloads', label: 'Downloads' },
    { key: 'bookmarks', label: 'Bookmarks', count: bookmarks.length },
  ];

  return (
    <>
      <ProfileHeader
        user={user}
        preview={preview}
        openForm={openForm}
        onToggleForm={(form) => (openForm === form ? closeForm() : setOpenForm(form))}
        onLogout={handleLogout}
        detailsRef={detailsRef}
        passwordRef={passwordRef}
      />

      {openForm === 'details' && <DetailsForm user={user} onPreview={setPreview} onSaved={handleSaved} onCancel={closeForm} />}
      {openForm === 'password' && <PasswordForm email={user?.email} onSaved={() => handleSaved()} onCancel={closeForm} />}

      {!myUploads.isError && <UploadStats uploads={uploads} isLoading={myUploads.isLoading} />}

      <section aria-labelledby="files-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="files-heading" className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Your files</h2>
          <PillTabs id="files" label="Your files" tabs={tabs} active={activeTab} onChange={setActiveTab} />
        </div>
        <div ref={panelRef} id="files-panel" role="tabpanel" aria-labelledby={`files-tab-${activeTab}`} tabIndex={-1} className="mt-5 focus:outline-none">
          {activeTab === 'uploads' && <Uploads query={myUploads} uploads={uploads} onDeleted={handleDeleted} />}
          {activeTab === 'downloads' && <Downloads downloads={downloads} />}
          {activeTab === 'bookmarks' && <Bookmarks query={library} bookmarks={bookmarks} onRemove={removeBookmark} />}
          {activeTab !== 'uploads' && (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              {activeTab === 'downloads' ? 'Your download list is' : 'Your bookmarks are'} saved in this browser only.
            </p>
          )}
        </div>
      </section>
    </>
  );
};

export default ProfilePage;
