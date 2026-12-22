import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { DECISIONS } from './useModeration';

const Bar = motion.div;
const Fill = motion.span;
const EASE_OUT = [0.23, 1, 0.32, 1];

const solid = 'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-900 transition-colors hover:bg-brand-100 focus-visible:!outline-white';
const outlined = 'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:!outline-white';

const plural = (count) => `${count.toLocaleString('en-IN')} ${count === 1 ? 'upload' : 'uploads'}`;

const consequence = (status, from, count) => {
  const one = count === 1;
  if (status === 'APPROVED') return `Students will find ${one ? 'it' : 'them'} in the library.`;
  return from === 'APPROVED'
    ? `${one ? 'It' : 'They'} will leave the library. You can approve ${one ? 'it' : 'them'} again from Rejected.`
    : `${one ? 'It stays' : 'They stay'} out of the library. You can still approve ${one ? 'it' : 'them'} from Rejected.`;
};

/** Lightswind's floating batch bar. It asks before it acts, then shows how far it has got. */
const BulkBar = ({ count, from, actions, progress, onRun, onClear }) => {
  const [asking, setAsking] = useState(null);
  const safe = useRef(null);
  const openers = useRef({});

  useEffect(() => {
    if (asking) safe.current?.focus();
  }, [asking]);

  const cancel = () => {
    const opener = asking;
    setAsking(null);
    window.requestAnimationFrame(() => openers.current[opener]?.focus());
  };

  let content;
  if (progress) {
    content = (
      <div className="w-full py-1">
        <p role="status" className="text-sm font-semibold tabular-nums">
          {DECISIONS[progress.status].doing} {Math.min(progress.done + 1, progress.total)} of {progress.total}…
        </p>
        <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
          <Fill className="block h-full origin-left bg-white" initial={false} animate={{ scaleX: progress.done / progress.total }} transition={{ duration: 0.2, ease: EASE_OUT }} />
        </span>
      </div>
    );
  } else if (asking) {
    content = (
      <div
        role="group"
        aria-labelledby="bulk-question"
        aria-describedby="bulk-consequence"
        className="flex w-full flex-wrap items-center gap-x-6 gap-y-3"
        onKeyDown={(event) => event.key === 'Escape' && cancel()}
      >
        <div className="min-w-0 flex-1 basis-64">
          <p id="bulk-question" className="font-semibold">{DECISIONS[asking].verb} {plural(count)}?</p>
          <p id="bulk-consequence" className="mt-0.5 text-sm text-brand-100">{consequence(asking, from, count)}</p>
        </div>
        <div className="flex gap-2">
          <button ref={safe} type="button" onClick={cancel} className={outlined}>Cancel</button>
          <button type="button" onClick={() => { setAsking(null); onRun(asking); }} className={solid}>{DECISIONS[asking].verb} {plural(count)}</button>
        </div>
      </div>
    );
  } else {
    content = (
      <>
        <p role="status" className="mr-auto text-sm font-semibold tabular-nums">{count} selected</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onClear} className={`${outlined} border-transparent`}>Clear</button>
          {actions.map((status) => (
            <button
              key={status}
              ref={(node) => { openers.current[status] = node; }}
              type="button"
              onClick={() => setAsking(status)}
              className={status === 'APPROVED' ? solid : outlined}
            >
              {status === 'APPROVED' ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
              {DECISIONS[status].verb}
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <Bar
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="sticky bottom-4 z-20 mx-3 mt-4 flex min-h-[68px] flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-brand-900 p-3 pl-5 text-white shadow-2xl shadow-brand-950/40 ring-1 ring-white/15 sm:mx-6"
    >
      {content}
    </Bar>
  );
};

export default BulkBar;
