import React, { Suspense, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import FileSheet from '../components/FileSheet';
import SemesterFolder from '../components/auth/SemesterFolder';
import { FullscreenSpinner } from '../components/ui/StatePanel';
import { useAuth } from '../context/AuthContext';
import useMedia from '../hooks/useMedia';
import useScrollToTop from '../hooks/useScrollToTop';
import { EtherWaves } from '@/components/lightswind/ether-waves';

const PANELS = {
  '/login': {
    title: 'Every semester has its own folder',
    text: 'Find notes, slides and images shared by other students.',
  },
  '/register': {
    title: 'Fill in your student card',
    text: 'Add your semester and its folder comes first on your dashboard.',
  },
};

const EMPTY_CARD = { name: '', program: '', college: '', semester: null };

/**
 * The split screen shared by Login and Register, based on Lightswind's "Pro Visual Login" block.
 * The panel stays in place when people switch between the two. It is also the one place that
 * decides where a signed-in person goes next.
 */
const AuthLayout = () => {
  const { isAuthenticated, user, loading } = useAuth();
  const { pathname, state } = useLocation();
  const [card, setCard] = useState(EMPTY_CARD);
  const wide = useMedia('(min-width: 768px)');
  useScrollToTop();

  if (loading) return <FullscreenSpinner />;

  if (isAuthenticated) {
    return <Navigate to={state?.from || (user?.role === 'ADMIN' ? '/admin' : '/dashboard')} replace />;
  }

  const panel = PANELS[pathname] || PANELS['/login'];

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:grid-cols-2">
      <header className="p-3 md:pr-0">
        <div className="relative isolate flex overflow-hidden rounded-3xl bg-brand-900 text-white ledge md:sticky md:top-3 md:h-[calc(100dvh-1.5rem)] md:min-h-[600px] md:flex-col">
          {wide && <EtherWaves speed={0.8} opacity={0.5} amplitude={0.8} spread={0.8} className="-z-10 !h-[calc(100%-12px)]" />}
          <Link to="/" className="m-4 mb-7 mr-2 flex items-center whitespace-nowrap gap-3 self-start rounded-xl font-display text-base font-semibold focus-visible:!outline-white md:m-6 md:mb-0 lg:m-10 lg:mb-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700">
              <BookOpen size={20} aria-hidden="true" />
            </span>
            Student Sharing Portal
          </Link>

          {/* Phones: a short strip of the same shelf. */}
          <span className="ml-auto hidden items-end -space-x-1 pb-3 pr-3 min-[360px]:flex md:!hidden" aria-hidden="true">
            <FileSheet category="PDF" alwaysLight className="!h-11 !w-9" />
            <FileSheet category="PPT" alwaysLight className="!h-12 !w-9" />
          </span>

          <div className="hidden px-6 pt-8 md:block lg:px-10 [@media(min-height:720px)]:lg:pt-12">
            <p className="max-w-md text-balance font-display text-3xl font-semibold leading-tight lg:text-4xl">{panel.title}</p>
            <p className="mt-3 max-w-sm text-pretty text-base text-brand-100">{panel.text}</p>
          </div>

          <div className="mx-auto mt-auto hidden w-full max-w-[540px] px-6 pb-3 md:block [@media(max-height:720px)]:max-w-[440px]" aria-hidden="true">
            <SemesterFolder card={pathname === '/register' ? card : null} />
          </div>
        </div>
      </header>

      <main className="flex items-center justify-center px-5 pb-12 pt-6 sm:px-8 md:py-12">
        <Suspense fallback={<FullscreenSpinner />}>
          <Outlet context={{ onCardChange: setCard }} />
        </Suspense>
      </main>
    </div>
  );
};

export default AuthLayout;
