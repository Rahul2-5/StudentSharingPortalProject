import React from 'react';
import { ArrowDown, Link2 } from 'lucide-react';
import FileSheet from '../FileSheet';
import Stamp from '../Stamp';
import { TimelineLayout } from '@/components/lightswind/timeline-layout';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const Step = ({ text, tone, children }) => (
  <div className="surface grid overflow-hidden rounded-3xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <p className="self-center p-6 text-lg leading-relaxed text-slate-700 sm:p-8 dark:text-slate-300">{text}</p>
    <div aria-hidden="true" className={`relative flex h-56 items-end justify-center overflow-hidden ${tone}`}>{children}</div>
  </div>
);

const STEPS = [
  {
    title: 'Upload a file',
    content: (
      <Step tone="bg-brand-900" text="Choose a PDF, PowerPoint, image or text file up to 20 MB and give it a title. A subject, semester and tags help others find it.">
        <span className="absolute inset-5 rounded-2xl border-2 border-dashed border-brand-400" />
        <span className="relative mb-14 w-24 -rotate-6"><FileSheet category="PPT" alwaysLight size="lg" /></span>
        <span className="absolute bottom-9 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-800"><ArrowDown size={18} /></span>
      </Step>
    ),
  },
  {
    title: 'An admin checks it',
    content: (
      <Step tone="bg-emerald-100 dark:bg-emerald-950" text="Your file joins the library once it’s approved. You get a notification with the decision either way.">
        <span className="relative w-36 translate-y-6">
          <FileSheet category="PDF" alwaysLight size="lg" className="!rounded-b-none" />
          <Stamp type="APPROVED" delay={0.15} />
        </span>
      </Step>
    ),
  },
  {
    title: 'Get the main points',
    content: (
      <Step tone="bg-ai-100 dark:bg-ai-950" text="Ask for an AI summary of any approved file. It’s written once and saved, so the next student sees it straight away.">
        <span className="mb-8 w-4/5 max-w-[280px] rounded-2xl bg-white p-5 dark:bg-ai-900">
          <span className="flex items-center gap-3 font-display text-lg font-semibold text-ai-900 dark:text-ai-50">
            <span className="relative h-9 w-9 shrink-0"><WispMascot size={60} mood="happy" className="absolute -left-3 -top-4" /></span>
            AI summary
          </span>
          <span className="mt-4 block space-y-2.5">
            {['w-full', 'w-11/12', 'w-full', 'w-3/5'].map((width, index) => <span key={index} className={`block h-2.5 rounded-full bg-ai-200 dark:bg-ai-700 ${width}`} />)}
          </span>
        </span>
      </Step>
    ),
  },
  {
    title: 'Share the link',
    content: (
      <Step tone="bg-amber-100 dark:bg-amber-950" text="Send it to your classmates. Once they log in they can preview, download and rate the file.">
        <span className="absolute bottom-0 flex translate-y-10 gap-3">
          <span className="w-28 -rotate-6"><FileSheet category="IMAGE" alwaysLight size="lg" /></span>
          <span className="w-28 rotate-3"><FileSheet category="PDF" alwaysLight size="lg" /></span>
        </span>
        <span className="relative mb-10 flex items-center gap-2.5 rounded-full bg-brand-950 py-3 pl-4 pr-5 text-base font-semibold text-white"><Link2 size={18} />Link copied</span>
      </Step>
    ),
  },
];

const HowItWorks = () => <TimelineLayout data={STEPS} />;

export default HowItWorks;
