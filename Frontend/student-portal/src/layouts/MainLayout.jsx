import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import MobileSidebar from '../components/layout/MobileSidebar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import ShelfFooter from '../components/layout/ShelfFooter';
import { useAuth } from '../context/AuthContext';
import { AFTER_LOGIN, FOR_VISITORS, loadPagesAhead } from '../routes/pages';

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

/**
 * The frame around every page but the landing page and the login. It stays in place while pages
 * change inside it. Visitors see it too, without the sidebar.
 */
const MainLayout = () => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const menuButtonRef = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  useEffect(() => loadPagesAhead(isAuthenticated ? AFTER_LOGIN : FOR_VISITORS), [isAuthenticated]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, String(next));
    } catch {
      // The choice still applies until the page is reloaded.
    }
  };

  // Leaves the address alone, so Back doesn't have to pass through it.
  const skipToContent = (event) => {
    event.preventDefault();
    document.getElementById('main').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <a href="#main" onClick={skipToContent} className="sr-only focus:not-sr-only focus:!fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white">
        Skip to content
      </a>
      {/* Visitors have too few pages for a sidebar. The top bar holds their links. */}
      {isAuthenticated && <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />}
      <MobileSidebar open={drawerOpen} onOpenChange={setDrawerOpen} menuButtonRef={menuButtonRef} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setDrawerOpen(true)} menuButtonRef={menuButtonRef} />
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <div key={pathname} className="page-in space-y-7">
              <Outlet />
            </div>
          </div>
        </main>
        {isAuthenticated ? <Footer /> : <div className="mt-10"><ShelfFooter /></div>}
      </div>
    </div>
  );
};

export default MainLayout;
