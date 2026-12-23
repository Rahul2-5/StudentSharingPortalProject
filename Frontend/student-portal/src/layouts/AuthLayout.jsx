import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import FileSheet from '../components/FileSheet';
import SemesterFolder from '../components/auth/SemesterFolder';
import { FullscreenSpinner } from '../components/ui/StatePanel';
import { useAuth } from '../context/AuthContext';
import useMedia from '../hooks/useMedia';
import { loadPagesAhead } from '../routes/pages';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const PANELS = {
  '/login': {
    title: 'Every semester has its own folder',
    text: 'Find notes, slides and images shared by other students',
  },
  '/register': {
    title: 'Fill in your student card',
    text: 'Add your semester and its folder comes first on your dashboard',
  },
};

const EMPTY_CARD = { name: '', program: '', college: '', semester: null };

/** Wisp shuts its eyes while a hidden password is typed, and is startled when the form is refused. */
const useWispMood = () => {
  const [typingPassword, setTypingPassword] = useState(false);
  const [refusals, setRefusals] = useState(0);
  const onRefused = useCallback(() => setRefusals((count) => count + 1), []);

  useEffect(() => {
    if (refusals === 0) return undefined;
    const timer = window.setTimeout(() => setRefusals(0), 1600);
    return () => window.clearTimeout(timer);
  }, [refusals]);

  let mood = typingPassword ? 'shy' : 'idle';
  if (refusals > 0) mood = 'surprised';
  return {
    mood,
    onRefused,
    // A password that is being shown sits in a text field, so Wisp may look.
    watch: {
      onFocus: (event) => setTypingPassword(event.target.type === 'password'),
      onBlur: () => setTypingPassword(false),
    },
  };
};

/**
 * The split screen shared by Login and Register, based on Lightswind's "Pro Visual Login" block.
 * The panel stays in place when people switch between the two. It is also the one place that
 * decides where a signed-in person goes next.
 */
const AuthLayout = () => {
  const { isAuthenticated, user, loading } = useAuth();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const [arrivedSignedIn] = useState(isAuthenticated);
  const [card, setCard] = useState(EMPTY_CARD);
  const { mood, onRefused, watch } = useWispMood();
  const face = isAuthenticated ? 'happy' : mood;
  const wide = useMedia('(min-width: 768px)');

  const next = state?.from || (user?.role === 'ADMIN' ? '/admin' : '/dashboard');

  // The two that nearly every login leads to.
  useEffect(() => loadPagesAhead(['main', 'dashboard']), []);

  // After logging in the form stays up until the next page is ready to take its place.
  useEffect(() => {
    if (isAuthenticated && !arrivedSignedIn) navigate(next, { replace: true });
    // The first answer counts: `navigate` and `next` change while the next page loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, arrivedSignedIn]);

  if (loading) return <FullscreenSpinner />;
  if (arrivedSignedIn) return <Navigate to={next} replace />;

  const panel = PANELS[pathname] || PANELS['/login'];

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:grid-cols-2">
      <header className="p-3 md:pr-0">
        <div className="top-panel relative isolate flex overflow-hidden rounded-3xl text-white ledge squared md:sticky md:top-3 md:h-[calc(100dvh-1.5rem)] md:min-h-[600px] md:flex-col">
          <Link to="/" className="m-4 mb-7 mr-2 flex items-center whitespace-nowrap gap-3 self-start rounded-xl font-display text-base font-semibold focus-visible:!outline-white md:m-6 md:mb-0 lg:m-10 lg:mb-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700">
              <BookOpen size={18} aria-hidden="true" />
            </span>
            Student Sharing Portal
          </Link>

          {/* Phones: a short strip of the same shelf. */}
          {!wide && (
            <span className="relative ml-auto hidden items-end -space-x-1 pb-3 pr-4 min-[360px]:flex" aria-hidden="true">
              <WispMascot size={76} tone="paper" mood={face} className="absolute bottom-6 right-1" />
              <FileSheet category="PDF" alwaysLight className="!h-9 !w-9" />
              <FileSheet category="PPT" alwaysLight className="!h-10 !w-9" />
            </span>
          )}

          <div className="hidden px-6 pt-8 md:block lg:px-10 [@media(min-height:720px)]:lg:pt-12">
            <p className="max-w-md text-balance font-display text-3xl font-semibold leading-tight lg:text-4xl">{panel.title}</p>
            <p className="mt-3 max-w-sm text-pretty text-base text-brand-100">{panel.text}</p>
          </div>

          <div className="mx-auto mt-auto hidden w-full max-w-[540px] px-6 pb-3 md:block [@media(max-height:720px)]:max-w-[440px]" aria-hidden="true">
            {wide && <SemesterFolder card={pathname === '/register' ? card : null} mood={face} />}
          </div>
        </div>
      </header>

      <main className="flex items-center justify-center px-5 pb-12 pt-6 sm:px-8 md:py-12" {...watch}>
        <Outlet context={{ onCardChange: setCard, onRefused }} />
      </main>
    </div>
  );
};

export default AuthLayout;
