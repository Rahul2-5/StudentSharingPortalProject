import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { button, primaryButton } from '../ui/buttons';
import { cn } from '@/components/lib/utils';
import { DynamicNavigation } from '@/components/lightswind/dynamic-navigation';
import { ToggleTheme } from '@/components/lightswind/toggle-theme';

const LINKS = [
  { id: 'browse', label: 'Browse' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'questions', label: 'Questions' },
].map((link) => ({ ...link, href: `#${link.id}` }));

const barButton = cn(primaryButton, 'h-10 whitespace-nowrap px-4 py-0');

/** The part of the page that crosses the middle of the screen. */
const useCurrentSection = () => {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        setCurrent((id) => (isIntersecting ? target.id : id === target.id ? null : id));
      });
    }, { rootMargin: '-45% 0px -54%' });
    LINKS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return current;
};

const LandingHeader = () => {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const current = useCurrentSection();

  return (
    <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3 shadow-lg max-[359px]:gap-1 max-[359px]:px-2 sm:px-4 dark:shadow-black/30">
        <Link to="/" aria-label="Student Sharing Portal" className="mr-auto flex items-center gap-3 rounded-xl font-display font-semibold text-slate-900 dark:text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Student Sharing Portal</span>
        </Link>

        <DynamicNavigation links={LINKS} active={current} label="On this page" className="mr-4 hidden lg:block" />

        <ToggleTheme dark={theme === 'dark'} onToggle={toggleTheme} className="hover:bg-[var(--surface-muted)] dark:hover:bg-[var(--surface-muted)]" />
        {isAuthenticated ? (
          <Link to="/dashboard" className={barButton}>Dashboard</Link>
        ) : (
          <>
            <Link to="/login" className={`${button} h-10 whitespace-nowrap px-3 text-slate-800 max-[359px]:px-1.5 hover:bg-[var(--surface-muted)] dark:text-slate-200`}>Log in</Link>
            <Link to="/register" className={`${barButton} max-[359px]:px-3`}>Create account</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default LandingHeader;
