import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { DECISIONS } from './useModeration';
import { panelButton, panelSecondaryButton } from '../ui/buttons';
import { EASE } from '../../utils/motion';
import { cn } from '@/components/lib/utils';

const Bar = motion.div;
const Fill = motion.span;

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
          <Fill className="block h-full origin-left bg-white" initial={false} animate={{ scaleX: progress.done / progress.total }} transition={{ duration: 0.2, ease: EASE }} />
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
          <button ref={safe} type="button" onClick={cancel} className={panelSecondaryButton}>Cancel</button>
          <button type="button" onClick={() => { setAsking(null); onRun(asking); }} className={panelButton}>{DECISIONS[asking].verb} {plural(count)}</button>
        </div>
      </div>
    );
  } else {
    content = (
      <>
        <p role="status" className="mr-auto text-sm font-semibold tabular-nums">{count} selected</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onClear} className={cn(panelSecondaryButton, 'border-transparent')}>Clear</button>
          {actions.map((status) => (
            <button
              key={status}
              ref={(node) => { openers.current[status] = node; }}
              type="button"
              onClick={() => setAsking(status)}
              className={status === 'APPROVED' ? panelButton : panelSecondaryButton}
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
      transition={{ duration: 0.2, ease: EASE }}
      className="panel-dark sticky bottom-4 z-20 mx-3 mt-4 flex min-h-[68px] flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-brand-900 p-3 pl-5 text-white shadow-xl ring-1 ring-white/15 sm:mx-6"
    >
      {content}
    </Bar>
  );
};

export default BulkBar;
