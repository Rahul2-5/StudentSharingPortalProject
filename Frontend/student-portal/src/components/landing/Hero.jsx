import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import LibraryShelf from './LibraryShelf';
import { useAuth } from '../../context/AuthContext';
import { UPLOAD_AS_VISITOR } from '../../utils/nextPage';
import { iconButton, primaryButton } from '../ui/buttons';
import { cn } from '@/components/lib/utils';
import { InteractiveGridBackground } from '@/components/lightswind/interactive-grid-background';
import { Tooltip } from '@/components/lightswind/tooltip';

const Hero = ({ text, onText, onSubmit, onClear, note, shelf }) => {
  const { isAuthenticated } = useAuth();
  const upload = isAuthenticated ? { to: '/upload' } : UPLOAD_AS_VISITOR;

  return (
    <section aria-labelledby="hero-heading" className="top-panel ledge squared relative isolate overflow-clip pb-3 text-white">
      {/* Only as far as the squares of the paper can be seen. */}
      <InteractiveGridBackground className="-z-10 [mask-image:radial-gradient(ellipse_62%_130%_at_100%_0,#000,transparent)]" />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-x-10 px-5 pt-28 sm:px-6 md:grid-cols-2 md:pt-24 lg:min-h-[calc(min(100svh,54rem)-0.75rem)] lg:gap-x-14 lg:px-8 xl:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] xl:gap-x-16">
        <div className="self-center pb-7 md:py-12">
          <h1 id="hero-heading" className="text-[min(2.6rem,12.4vw)] font-semibold leading-[1.05] tracking-tight lg:text-6xl lg:leading-[1.04] xl:text-[clamp(3.75rem,9svh,4.5rem)]">
            Find the notes <br className="sm:max-md:hidden" />you need, <br />
            share the ones <br className="sm:max-md:hidden" />you have
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-brand-100">
            Notes, slides and past papers uploaded by students. An admin checks every file before it joins the library.
          </p>

          <form role="search" onSubmit={onSubmit} className="mt-8">
            <div className="flex items-center gap-2 rounded-2xl bg-white p-2 focus-within:ring-4 focus-within:ring-brand-400">
              <Search size={18} className="ml-3 shrink-0 text-slate-500 max-[359px]:hidden" aria-hidden="true" />
              <input
                type="search"
                value={text}
                onChange={(event) => onText(event.target.value)}
                aria-label="Search the library"
                aria-describedby="search-note"
                placeholder="Title, subject or tag"
                className="h-12 min-w-0 flex-1 bg-transparent px-1 text-base text-slate-900 outline-none placeholder:text-slate-500 focus-visible:!outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {text && (
                <Tooltip content="Clear" side="top">
                  <button type="button" onClick={onClear} aria-label="Clear the search" className={cn(iconButton, 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:!outline-brand-600 dark:text-slate-600 dark:hover:bg-slate-100 dark:hover:text-slate-900')}>
                    <X size={18} aria-hidden="true" />
                  </button>
                </Tooltip>
              )}
              <button type="submit" className={cn(primaryButton, 'h-12 py-0 focus-visible:!outline-brand-400 sm:px-7')}>Search</button>
            </div>
            <div className="mt-4 flex items-start justify-between gap-x-6 gap-y-2 text-base max-sm:flex-col md:max-lg:flex-col">
              <p id="search-note" role="status" className="min-h-6 text-brand-100 [overflow-wrap:anywhere]">{note}</p>
              <Link
                {...upload}
                className="group/upload inline-flex shrink-0 items-center gap-1.5 rounded-lg font-semibold underline-offset-4 hover:underline"
              >
                Upload your notes
                <ArrowRight size={16} className="transition-transform group-hover/upload:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </div>
          </form>
        </div>

        <div className="self-end [container-type:inline-size]">
          <LibraryShelf {...shelf} upload={upload} />
        </div>
      </div>
    </section>
  );
};

export default Hero;
