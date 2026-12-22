import React from 'react';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const BACK = 'absolute bg-brand-200 dark:bg-brand-800';
const FRONT = 'absolute bg-brand-100/80 backdrop-blur-[5px] dark:bg-brand-900/80';

/** An empty folder with nobody but Wisp in it. The same folder as on the dashboard, for a light page. */
const WispFolder = ({ mood = 'idle', className = '' }) => (
  <span className={`relative block h-32 w-36 ${className}`} aria-hidden="true">
    <span className={`${BACK} inset-x-0 bottom-0 h-[76px] rounded-2xl rounded-tl-none`} />
    <span className={`${BACK} bottom-[76px] left-0 h-3 w-14 rounded-t-xl`} />
    <WispMascot size={112} mood={mood} className="absolute bottom-8 left-1/2 -ml-14" />
    <span className={`${FRONT} inset-x-0 bottom-0 h-14 rounded-2xl rounded-tr-none`} />
    <span className={`${FRONT} bottom-14 right-0 h-3 w-[58%] rounded-t-xl`} />
  </span>
);

export default WispFolder;
