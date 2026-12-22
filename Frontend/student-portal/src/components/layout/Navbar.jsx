import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Menu, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { CommandShortcut } from '@/components/lightswind/command-menu';
import PortalCommandMenu from './PortalCommandMenu';
import NotificationBell from '../notifications/NotificationBell';
import { initialOf } from '../../utils/names';
import { isMac } from '../../utils/platform';

const shortcutLabel = isMac ? '⌘K' : 'Ctrl K';

const Navbar = ({ onMenuClick, menuButtonRef }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const menuRef = useRef(null);
  const displayName = user?.name || user?.username || 'Student';

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }
    };
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="topbar sticky top-0 z-20 border-b border-[var(--line)] px-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <Link to="/dashboard" aria-label="Student Portal dashboard" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white md:hidden">
            <BookOpen size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-10 min-w-0 max-w-md flex-1 items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-slate-600 transition-colors hover:border-brand-400 dark:text-slate-400"
          >
            <Search size={16} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-left">Search<span className="hidden sm:inline"> materials or jump to a page</span></span>
            <CommandShortcut aria-hidden="true" className="hidden md:inline">{shortcutLabel}</CommandShortcut>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <NotificationBell />

          {/* From tablets up, the sidebar shows the user and the log out button. */}
          <div className="relative md:hidden" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-label={`Account menu for ${displayName}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-display text-base font-semibold text-white transition-colors hover:bg-brand-600"
            >
              {initialOf(displayName)}
            </button>

            {menuOpen && (
              <div className="glass-surface absolute right-0 mt-2 w-48 rounded-card p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{displayName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Signed in</p>
                </div>
                <Link
                  to="/profile"
                  className="mt-2 block rounded-control px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-400"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="mt-1 w-full rounded-control px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-400"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <PortalCommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
};

export default Navbar;
