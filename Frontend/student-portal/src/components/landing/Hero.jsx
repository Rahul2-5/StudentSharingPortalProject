import React from 'react';
import { Search } from 'lucide-react';
import LibraryShelf from './LibraryShelf';
import useMedia from '../../hooks/useMedia';
import { EtherWaves } from '@/components/lightswind/ether-waves';

const Hero = ({ text, onText, onSubmit, note, shelf }) => {
  // Phones get the same picture standing still, which saves their battery.
  const moving = useMedia('(min-width: 768px)');
  return (
    <section aria-labelledby="hero-heading" className="ledge relative isolate overflow-hidden bg-brand-900 pb-3 text-white">
      <EtherWaves speed={moving ? 0.8 : 0} opacity={0.6} amplitude={1.25} className="-z-10 !h-[calc(100%-12px)]" left={0.35} />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32 sm:px-6 sm:pt-40 lg:px-8">
        <h1 id="hero-heading" className="max-w-4xl text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block">Find the notes you need.</span>{' '}
          <span className="block">Share the ones you have.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-100">
          Notes, slides and past papers uploaded by students. An admin checks every file before it joins the library.
        </p>

        <form role="search" onSubmit={onSubmit} className="mt-8 max-w-2xl">
          <div className="flex items-center gap-2 rounded-2xl bg-white p-2 focus-within:ring-4 focus-within:ring-brand-400">
            <Search size={20} className="ml-3 shrink-0 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={text}
              onChange={(event) => onText(event.target.value)}
              aria-label="Search the library"
              aria-describedby="search-note"
              placeholder="Title, subject or tag"
              className="h-12 min-w-0 flex-1 bg-transparent px-1 text-base text-slate-900 outline-none placeholder:text-slate-500 focus-visible:!outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <button type="submit" className="h-12 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:!outline-brand-400 sm:px-7">
              Search
            </button>
          </div>
          <p id="search-note" role="status" className="mt-3 min-h-6 text-base text-brand-100 [overflow-wrap:anywhere]">{note}</p>
        </form>
      </div>
      <LibraryShelf {...shelf} />
    </section>
  );
};

export default Hero;
