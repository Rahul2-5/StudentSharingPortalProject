import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import MobileSidebar from '../components/layout/MobileSidebar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';

const COLLAPSED_KEY = 'sidebar_collapsed';

const readCollapsed = () => {
  try {
    const saved = localStorage.getItem(COLLAPSED_KEY);
    if (saved !== null) return saved === 'true';
  } catch {
    // Fall through to the default for this screen.
  }
  // Tablets start folded so the page keeps its room.
  return window.innerWidth < 1024;
};

/** The frame around every signed-in page. It stays in place while pages change inside it. */
const MainLayout = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const menuButtonRef = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  useEffect(() => {
    // Back and forward keep the browser's own scroll position.
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, navigationType]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, String(next));
    } catch {
      // The choice still applies until the page is reloaded.
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      <MobileSidebar open={drawerOpen} onOpenChange={setDrawerOpen} menuButtonRef={menuButtonRef} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setDrawerOpen(true)} menuButtonRef={menuButtonRef} />
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl space-y-7">
            <Suspense
              fallback={(
                <div role="status" className="flex min-h-[60vh] items-center justify-center">
                  <Loader2 className="h-9 w-9 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  <span className="sr-only">Loading page</span>
                </div>
              )}
            >
              <Outlet />
            </Suspense>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
