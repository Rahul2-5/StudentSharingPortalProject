import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import MaterialCard from '../MaterialCard';
import { EmptyState } from '../ui/StatePanel';
import { primaryButton } from '../ui/buttons';
import { MaterialGrid, SkeletonGrid } from './parts';

const FIRST = 6;

/** The full answer to a search, under the shelf. `visit` changes each time a search is sent. */
const SearchResults = ({ query, visit, result, onClear }) => {
  const heading = useRef(null);
  const { data = [], isLoading, isError, isPreviousData, refetch } = result;
  const waiting = isLoading || isPreviousData;

  useEffect(() => {
    if (visit === 0) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [visit]);

  let body;
  if (waiting) {
    body = <SkeletonGrid count={3} />;
  } else if (isError) {
    body = (
      <EmptyState title="The search didn’t work" mood="surprised" className="surface rounded-3xl" action={<button type="button" onClick={() => refetch()} className={primaryButton}>Try again</button>}>
        Check your connection and try again
      </EmptyState>
    );
  } else if (data.length === 0) {
    body = (
      <EmptyState title="Nothing matches this search" className="surface rounded-3xl" action={<button type="button" onClick={onClear} className={primaryButton}>Clear search</button>}>
        Check the spelling or try a shorter word. Search looks at titles, subjects, departments and tags.
      </EmptyState>
    );
  } else {
    body = (
      <>
        <MaterialGrid>
          {data.slice(0, FIRST).map((material) => <MaterialCard key={material.id} material={material} showActions={false} />)}
        </MaterialGrid>
        {data.length > FIRST && (
          <p className="mt-8 text-center">
            <Link to={`/search?q=${encodeURIComponent(query)}`} className={primaryButton}>See all {data.length} results</Link>
          </p>
        )}
      </>
    );
  }

  return (
    <section aria-labelledby="results-heading" className="pt-16">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="results-heading" ref={heading} tabIndex={-1} className="scroll-mt-28 text-3xl font-semibold tracking-tight text-slate-900 outline-none [overflow-wrap:anywhere] dark:text-white">
          Results for “{query}”
        </h2>
        <button type="button" onClick={onClear} className="rounded-lg text-base font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">Clear search</button>
      </div>
      {body}
    </section>
  );
};

export default SearchResults;
