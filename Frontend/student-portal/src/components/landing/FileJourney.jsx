import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Check, Download, Eye, MousePointer2, Share2, Star } from 'lucide-react';
import FileSheet from '../FileSheet';
import Stamp from '../Stamp';
import { KINDS } from '../notifications/kinds';
import { AI_SUMMARIES_READY } from '../../utils/site';
import { cn } from '@/components/lib/utils';
import { MorphText } from '@/components/lightswind/morph-text';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const UPLOAD = 1;
const CHECK = 2;
const SUMMARY = 3;
const SHARE = 4;

// Where the file is at each step, from the middle of the picture. It starts above the frame.
const PLACES = [
  'translate(-22cqw, -90cqh) rotate(-16deg)',
  'translate(-22cqw, 0cqh) rotate(-5deg)',
  'translate(-4cqw, -6cqh) rotate(3deg) scale(1.3)',
  'translate(-25cqw, 0cqh) rotate(-4deg)',
  'translate(-25cqw, -6cqh) rotate(3deg)',
];

/** True a moment after `on`, for what follows from something else. */
const useAfter = (on, delay) => {
  const still = useReducedMotion();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const timer = window.setTimeout(() => setDone(true), still ? 0 : delay);
    return () => {
      window.clearTimeout(timer);
      setDone(false);
    };
  }, [on, delay, still]);
  return on && done;
};

/** Something that is there for part of the journey. It waits its turn to come in, and leaves at once unless it should `linger`. */
const Part = ({ on, delay = 0, linger = 0, from = 'translate-y-[1em]', className, children }) => (
  <span
    className={cn('block transition-[opacity,transform] motion-reduce:transition-none', on ? 'duration-500' : `opacity-0 duration-200 ${from}`, className)}
    style={{ transitionDelay: `${on ? delay : linger}ms` }}
  >
    {children}
  </span>
);

const label = 'text-[max(12px,0.85em)] font-semibold leading-tight';

// How long each line of text on the file is. The marked ones end up in the summary.
const LINES = [100, 92, 100, 60, 100, 84, 96];
const MARKED = [0, 2, 4];

const FileText = ({ marked }) => (
  <span className="absolute inset-x-[0.8em] top-[28%] space-y-[0.55em]">
    {LINES.map((width, index) => (
      <span key={index} className="relative block h-[0.38em] rounded-full bg-rose-800/20" style={{ width: `${width}%` }}>
        {MARKED.includes(index) && (
          <Part on={marked} delay={300 + MARKED.indexOf(index) * 130} from="scale-x-0" className="absolute inset-x-0 -inset-y-[0.12em] origin-left rounded-full bg-ai-500" />
        )}
      </span>
    ))}
  </span>
);

const FIELDS = [['Title', 'w-full'], ['Subject', 'w-3/4'], ['Semester', 'w-1/3'], ['Tags', 'w-3/5']];

const UploadForm = ({ on }) => (
  <Part on={on} delay={350} from="translate-x-[2em]" className="absolute right-[6cqw] top-1/2 w-[42cqw] -translate-y-1/2 space-y-[1em] rounded-[1em] bg-white p-[1.2em] text-slate-900">
    {FIELDS.map(([name, width], index) => (
      <span key={name} className="flex items-center gap-[0.8em]">
        <span className="min-w-0 flex-1">
          <span className={`${label} block`}>{name}</span>
          <Part on={on} delay={600 + index * 130} from="scale-x-0" className={`mt-[0.6em] h-[0.6em] origin-left rounded-full bg-slate-300 ${width}`} />
        </span>
        <Part on={on} delay={820 + index * 130} from="scale-50" className="shrink-0 rounded-full bg-brand-600 p-[0.25em] text-white">
          <Check className="h-[0.9em] w-[0.9em] [stroke-width:3]" />
        </Part>
      </span>
    ))}
  </Part>
);

const NOTE_LINES = ['w-full', 'w-11/12', 'w-2/3'];

const Summary = ({ on }) => {
  const written = useAfter(on, 1300);
  return (
    <span className="absolute right-[6cqw] top-1/2 -mt-[5.4em] block w-[42cqw]">
      <Part on={on} delay={150} from="translate-x-[2em]" className="relative h-[10.8em] rounded-[1em] rounded-tr-none bg-white [clip-path:polygon(0_0,calc(100%-2.4em)_0,100%_2.4em,100%_100%,0_100%)]">
        <span className="absolute right-0 top-0 h-[2.4em] w-[2.4em] rounded-bl-[0.6em] bg-ai-200" />
        <span className="absolute left-[1.2em] top-[1.2em] flex items-center gap-[0.5em] whitespace-nowrap text-[max(11px,1em)] font-semibold text-slate-900">
          <span className="relative h-[2.2em] w-[2.2em] shrink-0">
            {on && <WispMascot mood={written ? 'happy' : 'thinking'} interactive={false} className="absolute -left-[0.75em] -top-[0.9em] h-[3.7em] w-[3.7em]" />}
          </span>
          AI summary
        </span>
      </Part>
      {!AI_SUMMARIES_READY && (
        <Part on={on} delay={1300} className={`${label} absolute left-1/2 top-full mt-[1.2em] -translate-x-1/2 whitespace-nowrap rounded-[0.8em] bg-ai-100 px-[1.1em] py-[0.8em] text-ai-800`}>Coming soon</Part>
      )}
      {/* The marked lines fly over from the file. They lie on top of the note, whose folded corner would cut them off. */}
      <span className="absolute inset-x-[1.2em] top-[5em] space-y-[1em]">
        {NOTE_LINES.map((width, index) => (
          <span
            key={index}
            className={cn('block h-[0.7em] origin-left rounded-full motion-reduce:!transition-none', width, on ? 'bg-ai-300' : 'bg-ai-500 opacity-0 [transform:translate(calc(-27cqw-5.4em),-2.4em)_scaleX(0.7)]')}
            // They fade where they are and only then go back to the file.
            style={{ transition: on ? ['opacity 0.1s linear', 'transform 0.6s var(--ease)', 'background-color 0.6s linear'].map((move) => `${move} ${700 + index * 150}ms`).join() : 'opacity 0.15s linear, transform 0s 0.15s, background-color 0s 0.15s' }}
          />
        ))}
      </span>
    </span>
  );
};

const ACTION_ICON = 'h-[1.1em] w-[1.1em]';
const CAN_DO = [
  { name: 'Preview', icon: <Eye className={ACTION_ICON} /> },
  { name: 'Download', icon: <Download className={ACTION_ICON} /> },
  { name: 'Rate', icon: <Star className={ACTION_ICON} /> },
];

const Sharing = ({ on }) => {
  const copied = useAfter(on, 650);
  return (
    <>
      <span className="absolute left-[25cqw] top-1/2 mt-[6.6em] block -translate-x-1/2">
        <Part on={on} delay={200} className={`${label} flex items-center gap-[0.6em] whitespace-nowrap rounded-[0.8em] bg-white px-[1.1em] py-[0.8em] text-brand-900`}>
          {copied ? <Check className="h-[1.2em] w-[1.2em] shrink-0 [stroke-width:3]" /> : <Share2 className="h-[1.2em] w-[1.2em] shrink-0" />}
          <MorphText text={copied ? 'Link copied' : 'Share'} />
        </Part>
      </span>
      {/* From the file to everyone who gets the link. */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        className={cn('absolute left-[38cqw] top-1/2 -mt-[8em] h-[14em] w-[20cqw] text-brand-300 transition-[clip-path,opacity] motion-reduce:transition-none', on ? 'duration-700 [clip-path:inset(0)]' : 'opacity-0 duration-200 [clip-path:inset(0_100%_0_0)]')}
        style={{ transitionDelay: on ? '800ms' : '0ms' }}
      >
        {[13, 50, 87].map((y) => <path key={y} d={`M0 50C55 50 45 ${y} 100 ${y}`} stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <span className="absolute right-[6cqw] top-1/2 -mt-[8em] flex h-[14em] w-[36cqw] flex-col justify-between">
        {CAN_DO.map(({ name, icon }, index) => (
          <Part key={name} on={on} delay={1050 + index * 130} from="-translate-x-[1em]" className="flex h-[3.8em] items-center gap-[0.8em] rounded-[1em] bg-white pl-[0.8em] text-slate-900">
            <span className="flex h-[2.2em] w-[2.2em] shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">{icon}</span>
            <span className={label}>{name}</span>
          </Part>
        ))}
      </span>
    </>
  );
};

/**
 * One file on its way through the portal: dropped in, checked, summed up and shared. The file is the
 * same sheet all along, so each step moves on from the one before. Sizes follow the box it is put in.
 */
const FileJourney = ({ step }) => {
  const checked = step >= CHECK;
  const still = useReducedMotion();
  return (
    <div className="squared absolute inset-0 overflow-hidden rounded-3xl text-white [container-type:size]">
      <div className="absolute inset-0 text-[length:clamp(9px,min(2.9cqw,3.6cqh),20px)]">
        <Part on={step <= UPLOAD} from="scale-95" className={cn('absolute left-[28cqw] top-1/2 -ml-[7.5em] -mt-[8.8em] h-[17.6em] w-[15em] rounded-[1.4em] border-2 border-dashed transition-[opacity,transform,border-color]', step === UPLOAD ? 'border-white/80' : 'border-brand-400')} />

        <span className="absolute inset-0 m-auto h-[13.4em] w-[10em] transition-transform duration-700 motion-reduce:transition-none" style={{ transform: PLACES[step] }}>
          <span className={cn('block', step === CHECK && 'journey-thud')}>
            <FileSheet category="PDF" alwaysLight size="lg" className="!rounded-[0.8em] !p-[0.8em] !text-[max(11px,1em)] ![--fold:2.2em]">
              <FileText marked={step >= SUMMARY} />
            </FileSheet>
            <Stamp type="APPROVED" landed={checked} delay={step === CHECK && !still ? 1.05 : 0} className="!top-[72%] !rounded-[0.4em] !border-[0.16em] !px-[0.5em] !py-[0.1em] !text-[max(11px,1.2em)]" />
          </span>
          {step === CHECK && (
            <span className="journey-lens absolute left-[1em] top-[2.6em] block h-[4.6em] w-[4.6em] rounded-full border-[0.45em] border-brand-950 bg-white/40 opacity-0">
              <span className="absolute left-[88%] top-[88%] h-[0.6em] w-[2.4em] origin-left rotate-45 rounded-full bg-brand-950" />
            </span>
          )}
          <Part on={step === 0} linger={480} from="translate-x-[1.5em] translate-y-[1.5em]" className="absolute -bottom-[1.2em] right-[0.8em] [@media(pointer:coarse)]:hidden">
            <MousePointer2 className="h-[2.2em] w-[2.2em] fill-white text-brand-950" />
          </Part>
        </span>

        <UploadForm on={step === UPLOAD} />
        <Part on={step === CHECK} delay={1450} from="translate-x-[2em]" className={`${label} absolute bottom-[7cqh] right-[6cqw] flex w-[17em] min-w-[180px] items-center gap-[0.9em] rounded-[1em] bg-white p-[1em] text-slate-900 shadow-xl shadow-brand-950/40`}>
          <span className={`shrink-0 rounded-full p-[0.45em] ${KINDS.APPROVED.badge}`}><Check className="h-[1.1em] w-[1.1em] [stroke-width:3]" /></span>
          {KINDS.APPROVED.says()}
        </Part>
        <Summary on={step === SUMMARY} />
        <Sharing on={step === SHARE} />
      </div>
    </div>
  );
};

export default FileJourney;
