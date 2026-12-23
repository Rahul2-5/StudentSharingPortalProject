import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import FileSheet from '../FileSheet';
import { MeteorsFlow } from '@/components/lightswind/meteors-flow';
import { WispMascot } from '@/components/lightswind/wisp-mascot';
import { ENTER } from '../../utils/motion';

// The canvas is a fixed height so the meteors always land under the sheet, whatever text follows.
const SKY = 340;
const LANDING = 196;

const MOODS = {
  waiting: { wispDensity: 1.5, flowSpeed: 0.3 },
  dragging: { wispDensity: 3.4, flowSpeed: 0.55 },
  calm: { wispDensity: 0.3, flowSpeed: 0.16 },
};

const DroppedSheet = motion.span;

/**
 * A night sky whose meteors land where the file sits. Wisp stands there to catch it, and `face` is
 * how it feels about that. Neither ever takes clicks or drops.
 */
const MeteorPanel = ({ mood, face = 'idle', category, sheetStyle, emptySheet, children, ...props }) => (
  <div className="top-panel panel-dark relative overflow-hidden rounded-3xl bg-brand-950 text-white" {...props}>
    <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-brand-900 to-brand-950" style={{ height: SKY }}>
      <MeteorsFlow
        {...MOODS[mood]}
        horizontalBeamOffset={0}
        verticalBeamOffset={LANDING / SKY - 0.5}
        horizontalSizing={1.7}
        glowIntensity={0.8}
      />
    </div>
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-end justify-center" style={{ height: LANDING + 6 }}>
      <WispMascot size={152} tone="paper" mood={face} interactive={false} className="absolute left-1/2 top-2 -ml-[76px]" />
      <AnimatePresence mode="popLayout" initial={false}>
        {category ? (
          <DroppedSheet
            key={category}
            initial={{ y: -LANDING, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={ENTER}
          >
            <FileSheet category={category} alwaysLight className="!h-24 !w-[74px] !p-2.5 !text-base" style={sheetStyle} />
          </DroppedSheet>
        ) : emptySheet}
      </AnimatePresence>
    </div>
    {children(LANDING + 24)}
  </div>
);

export default MeteorPanel;
