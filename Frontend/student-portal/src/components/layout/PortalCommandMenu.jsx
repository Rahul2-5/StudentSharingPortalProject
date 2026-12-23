import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, FileText, LayoutGrid, LogOut, Moon, Search, ShieldCheck, Sun, Upload, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useMaterials } from '../../hooks/useMaterials';
import { backFrom } from '../../utils/backLink';
import { CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/lightswind/command-menu';

const MAX_MATERIALS = 6;

const searchTerms = (item) => [item.subject, item.department, ...(item.tags || [])].filter(Boolean);

const pages = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid, keywords: ['home'] },
  { label: 'Browse materials', to: '/search', icon: Search, keywords: ['search', 'library'] },
  { label: 'Upload material', to: '/upload', icon: Upload, keywords: ['share', 'add'] },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile', to: '/profile', icon: UserCircle, keywords: ['account', 'bookmarks', 'password'] },
  { label: 'Admin', to: '/admin', icon: ShieldCheck, keywords: ['moderation', 'approve'], adminOnly: true },
];

const PortalCommandMenu = ({ open, onOpenChange }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const term = query.trim();

  const { data: materials = [], isFetching } = useMaterials({
    enabled: open && term.length > 0,
    staleTime: 60_000,
  });

  const matches = useMemo(() => {
    if (!term) return [];
    const needle = term.toLowerCase();
    return materials
      .filter((item) => [item.title, ...searchTerms(item)].join(' ').toLowerCase().includes(needle))
      .slice(0, MAX_MATERIALS);
  }, [materials, term]);

  const handleOpenChange = (next) => {
    if (!next) setQuery('');
    onOpenChange(next);
  };

  const run = (action) => () => {
    handleOpenChange(false);
    action();
  };

  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange} value={query} onValueChange={setQuery} title="Search and commands">
      <CommandInput
        placeholder="Search materials or jump to a page…"
        aria-label="Search materials or jump to a page"
        isLoading={term.length > 0 && isFetching}
      />
      <CommandList aria-label="Results">
        <CommandGroup heading="Materials">
          {matches.map((item) => (
            <CommandItem key={item.id} value={item.title} keywords={searchTerms(item)} onSelect={run(() => navigate(`/materials/${item.id}`, { state: { back: backFrom(location) } }))}>
              <FileText size={16} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
              {item.subject ? <span className="max-w-[40%] truncate text-xs text-muted-foreground">{item.subject}</span> : null}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Pages">
          {pages.filter((page) => !page.adminOnly || user?.role === 'ADMIN').map((page) => {
            const Icon = page.icon;
            return (
              <CommandItem key={page.to} value={page.label} keywords={page.keywords} onSelect={run(() => navigate(page.to))}>
                <Icon size={16} className="shrink-0" aria-hidden="true" />
                {page.label}
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandGroup heading="Actions">
          <CommandItem value={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} keywords={['mode', 'appearance']} onSelect={run(toggleTheme)}>
            <ThemeIcon size={16} className="shrink-0" aria-hidden="true" />
            {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          </CommandItem>
          <CommandItem value="Log out" keywords={['logout', 'sign out']} onSelect={run(logout)}>
            <LogOut size={16} className="shrink-0" aria-hidden="true" />
            Log out
          </CommandItem>
        </CommandGroup>
        {term ? (
          <CommandGroup heading="Search">
            <CommandItem value={term} onSelect={run(() => navigate(`/search?q=${encodeURIComponent(term)}`))}>
              <Search size={16} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Search the library for “{term}”</span>
            </CommandItem>
          </CommandGroup>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
};

export default PortalCommandMenu;
