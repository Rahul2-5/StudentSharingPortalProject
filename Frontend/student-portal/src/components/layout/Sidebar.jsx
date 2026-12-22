// Based on the Lightswind UI "Modern Collapsible Sidebar" block: a rail that folds to icons, with
// the logo on top and the signed-in user at the bottom.
import React, { useId, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, BookOpen, ChevronLeft, LayoutGrid, LogOut, Search, ShieldCheck, Upload, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { initialOf } from '../../utils/names';

const LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid },
  { label: 'Search', to: '/search', icon: Search },
  { label: 'Upload', to: '/upload', icon: Upload },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: UserCircle },
  { label: 'Admin', to: '/admin', icon: ShieldCheck, adminOnly: true },
];

const ActiveTab = motion.span;

// The active link is an index tab in the page's own colour. These two pieces round the corners
// where the tab meets the page.
const JOIN = 'absolute right-0 h-4 w-4';

const labelClass = (collapsed) => `min-w-0 truncate transition-opacity duration-150 ${collapsed ? 'opacity-0' : 'opacity-100'}`;

/** The sidebar's content. It fills the rail on wide screens and the slide-in drawer on phones. */
export const SidebarContent = ({ collapsed = false, inDrawer = false, onNavigate, headerAction }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const tabId = useId();
  const [tip, setTip] = useState(null);

  const name = user?.name || user?.username || 'Student';
  const detail = user?.role === 'ADMIN' ? 'Admin' : user?.program || user?.email;

  // Folded links show only an icon, so name them on hover and keyboard focus.
  const tipProps = (label) => (collapsed ? {
    onMouseEnter: (event) => setTip({ label, box: event.currentTarget.getBoundingClientRect() }),
    onFocus: (event) => setTip({ label, box: event.currentTarget.getBoundingClientRect() }),
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  } : {});

  return (
    <>
      <div className="flex h-[65px] shrink-0 items-center justify-between gap-2 pl-[18px] pr-3">
        <Link to="/dashboard" onClick={onNavigate} aria-label="Student Portal dashboard" className="flex min-w-0 items-center gap-3 rounded-xl">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          <span className={`${labelClass(collapsed)} font-display text-base font-semibold text-slate-900 dark:text-white`}>Student Portal</span>
        </Link>
        {headerAction}
      </div>

      <nav aria-label="Primary navigation" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-4">
        <ul className="space-y-1">
          {LINKS.filter((link) => !link.adminOnly || user?.role === 'ADMIN').map(({ label, to, icon }) => {
            const Icon = icon;
            return (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onNavigate}
                  {...tipProps(label)}
                  className={({ isActive }) => `group relative flex h-12 items-center text-sm font-semibold focus-visible:!-outline-offset-2 focus-visible:!outline-brand-500 ${
                    isActive ? 'text-brand-700 dark:text-white' : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <ActiveTab
                          layoutId={tabId}
                          // Slide between links, not when the rail folds.
                          layoutDependency={pathname}
                          transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                          className={`absolute inset-y-0 left-3 bg-[var(--page)] ${inDrawer ? 'right-3 rounded-2xl' : 'right-0 rounded-l-2xl'}`}
                          aria-hidden="true"
                        >
                          {!inDrawer && (
                            <>
                              <span className={`${JOIN} bottom-full bg-[radial-gradient(circle_at_0_0,transparent_15.5px,var(--page)_16px)]`} />
                              <span className={`${JOIN} top-full bg-[radial-gradient(circle_at_0_100%,transparent_15.5px,var(--page)_16px)]`} />
                            </>
                          )}
                        </ActiveTab>
                      ) : (
                        <span className="absolute inset-y-0.5 left-3 right-3 rounded-2xl transition-colors group-hover:bg-white/60 dark:group-hover:bg-white/5" aria-hidden="true" />
                      )}
                      <span className="relative flex w-[76px] shrink-0 justify-center"><Icon size={19} aria-hidden="true" /></span>
                      <span className={`relative -ml-3 pr-6 ${labelClass(collapsed)}`}>{label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={`flex shrink-0 gap-3 border-t border-brand-900/10 py-4 dark:border-white/10 ${collapsed ? 'flex-col items-center px-0' : 'items-center pl-[18px] pr-3'}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 font-display text-base font-semibold text-white" aria-hidden="true">
          {initialOf(name)}
        </span>
        <div className={collapsed ? 'sr-only' : 'min-w-0 flex-1'}>
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{name}</p>
          {detail && <p className="truncate text-sm text-slate-600 dark:text-slate-400">{detail}</p>}
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Log out"
          title={collapsed ? undefined : 'Log out'}
          {...tipProps('Log out')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white/60 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-rose-400"
        >
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>

      {tip && collapsed && (
        <span
          className="pointer-events-none absolute left-full z-10 ml-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
          style={{ top: tip.box.top + tip.box.height / 2 }}
          aria-hidden="true"
        >
          {tip.label}
        </span>
      )}
    </>
  );
};

const Sidebar = ({ collapsed, onToggle }) => (
  <aside
    id="sidebar"
    aria-label="Sidebar"
    className={`sticky top-0 z-30 hidden h-dvh shrink-0 flex-col bg-[var(--rail)] transition-[width] duration-300 ease-out motion-reduce:transition-none md:flex ${collapsed ? 'w-[76px]' : 'w-64'}`}
  >
    <SidebarContent collapsed={collapsed} />
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-controls="sidebar"
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      className="absolute -right-3.5 top-[19px] flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-slate-600 shadow-sm transition-colors hover:border-brand-400 hover:text-brand-700 dark:text-slate-300 dark:hover:text-white"
    >
      <ChevronLeft size={15} className={`transition-transform duration-300 motion-reduce:transition-none ${collapsed ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  </aside>
);

export default Sidebar;
