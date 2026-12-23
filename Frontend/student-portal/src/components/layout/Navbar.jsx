import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Search, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { CommandShortcut } from '@/components/lightswind/command-menu';
import { cn } from '@/components/lib/utils';
import { ToggleTheme } from '@/components/lightswind/toggle-theme';
import { Tooltip } from '@/components/lightswind/tooltip';
import PortalCommandMenu from './PortalCommandMenu';
import NotificationBell from '../notifications/NotificationBell';
import Logo, { LogoMark } from '../Logo';
import { barButton, barTextButton, iconButton } from '../ui/buttons';
import useLogout from '../../hooks/useLogout';
import { describeUser, initialOf } from '../../utils/names';
import { UPLOAD_AS_VISITOR } from '../../utils/nextPage';
import { isMac } from '../../utils/platform';
import { SITE_NAME } from '../../utils/site';

const shortcutLabel = isMac ? '⌘K' : 'Ctrl K';

const menuItem = 'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-200 dark:hover:text-white';

const Navbar = ({ onMenuClick, menuButtonRef }) => {
  const { user, isAuthenticated } = useAuth();
  const logout = useLogout();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const menuRef = useRef(null);
  const accountRef = useRef(null);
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
    // Closes when the pointer or the keyboard focus goes elsewhere.
    const handleOutside = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      accountRef.current?.focus();
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  return (
    <header className="topbar sticky top-0 z-20 border-b border-[var(--line)] px-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
          <Tooltip content="Menu">
            <button ref={menuButtonRef} type="button" onClick={onMenuClick} className={`${iconButton} md:hidden`} aria-label="Open navigation">
              <Menu size={18} aria-hidden="true" />
            </button>
          </Tooltip>
          <Link to={isAuthenticated ? '/dashboard' : '/'} aria-label={isAuthenticated ? `${SITE_NAME} dashboard` : SITE_NAME} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl max-[359px]:hidden md:hidden">
            <LogoMark />
          </Link>
          {!isAuthenticated && (
            <Link to="/" aria-label={SITE_NAME} className="mr-3 hidden h-10 shrink-0 items-center rounded-xl px-1 text-slate-900 dark:text-white md:flex">
              <Logo className="h-8" />
            </Link>
          )}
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
          <ToggleTheme dark={theme === 'dark'} onToggle={toggleTheme} />

          {isAuthenticated ? (
            <>
              <NotificationBell />

              {/* From tablets up, the sidebar shows the user and the log out button. */}
              <div className="relative md:hidden" ref={menuRef}>
                <button
                  ref={accountRef}
                  type="button"
                  onClick={() => setMenuOpen((value) => !value)}
                  aria-expanded={menuOpen}
                  aria-label={`Account menu for ${displayName}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 font-display text-base font-semibold text-white transition-colors hover:bg-brand-600"
                >
                  {initialOf(displayName)}
                </button>

                {menuOpen && (
                  <div className="rise-in absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-xl">
                    <div className="mb-2 border-b border-[var(--line)] px-3 pb-3 pt-2 text-sm">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">{displayName}</p>
                      <p className="truncate text-slate-600 dark:text-slate-400">{describeUser(user)}</p>
                    </div>
                    <Link to="/profile" className={menuItem} onClick={() => setMenuOpen(false)}>
                      <UserCircle size={18} aria-hidden="true" />
                      Profile
                    </Link>
                    <button type="button" className={menuItem} onClick={logout}>
                      <LogOut size={18} aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* The last two lead back to this page. Phones have what's missing in the menu. */}
              <Link {...UPLOAD_AS_VISITOR} className={cn(barTextButton, 'hidden md:inline-flex')}>Upload</Link>
              <Link to="/login" state={{ from: location }} className={barTextButton}>Log in</Link>
              <Link to="/register" state={{ from: location }} className={cn(barButton, 'hidden sm:inline-flex')}>Create account</Link>
            </>
          )}
        </div>
      </div>
      <PortalCommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
};

export default Navbar;
