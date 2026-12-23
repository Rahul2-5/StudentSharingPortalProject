import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { stepButton } from '../ui/buttons';
import { carrySheets } from '../../utils/transitions';
import { Tooltip } from '@/components/lightswind/tooltip';

const Step = ({ direction, label, icon, next, focused, onStep }) => {
  const Icon = icon;
  return (
    <Tooltip content={label}>
      {/* The page is new after every step, so the button that was pressed takes the focus back. */}
      <button type="button" aria-label={label} aria-disabled={!next} autoFocus={focused} onClick={() => next && onStep(direction, next)} className={stepButton}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </Tooltip>
  );
};

/** Steps through the list the material was opened from. Going back still leads to that list. */
const FileSteps = ({ id }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const list = state?.list || [];
  const at = list.indexOf(id);
  if (at < 0 || list.length < 2) return null;

  const step = (direction, next) => {
    // The list gets this one's sheet back, not the first one's.
    carrySheets([{ place: state.place, id: next, from: id }]);
    navigate(`/materials/${next}`, { replace: true, state: { ...state, stepped: direction } });
  };

  return (
    <div role="group" aria-label="Files in this list" className="flex items-center gap-2">
      <span className="mr-1 text-sm tabular-nums text-slate-600 dark:text-slate-400">{at + 1} of {list.length}</span>
      <Step direction="back" label="Previous file" icon={ChevronLeft} next={list[at - 1]} focused={state.stepped === 'back'} onStep={step} />
      <Step direction="on" label="Next file" icon={ChevronRight} next={list[at + 1]} focused={state.stepped === 'on'} onStep={step} />
    </div>
  );
};

export default FileSteps;
