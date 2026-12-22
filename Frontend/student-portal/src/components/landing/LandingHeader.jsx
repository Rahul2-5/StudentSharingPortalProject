import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DynamicNavigation } from '@/components/lightswind/dynamic-navigation';

const LINKS = [
  { id: 'browse', label: 'Browse' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'questions', label: 'Questions' },
].map((link) => ({ ...link, href: `#${link.id}` }));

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
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3 shadow-lg shadow-brand-950/10 sm:px-4 dark:shadow-black/30">
        <Link to="/" aria-label="Student Sharing Portal" className="mr-auto flex items-center gap-3 rounded-xl font-display font-semibold text-slate-900 dark:text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <BookOpen size={19} aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Student Sharing Portal</span>
        </Link>

        <DynamicNavigation links={LINKS} active={current} label="On this page" className="mr-4 hidden lg:block" />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-[var(--surface-muted)] dark:text-slate-300"
        >
          {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
        {isAuthenticated ? (
          <Link to="/dashboard" className="flex h-10 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700">Dashboard</Link>
        ) : (
          <>
            <Link to="/login" className="flex h-10 items-center whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-[var(--surface-muted)] dark:text-slate-200">Log in</Link>
            <Link to="/register" className="flex h-10 items-center whitespace-nowrap rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700">Create account</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default LandingHeader;
