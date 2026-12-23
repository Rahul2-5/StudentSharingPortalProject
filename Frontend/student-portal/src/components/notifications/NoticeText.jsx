import React from 'react';
import { Link } from 'react-router-dom';
import FileSheet from '../FileSheet';
import MaterialLink from '../MaterialLink';
import Stars from '../Stars';
import { KINDS } from './kinds';
import { useSheetStyle } from '../../utils/transitions';

// The same upload can be in the news more than once, so each notice is a place of its own. The drawer and
// the cards name no place: they are still closing when the next page is there, and a sheet can't be in both.
const placeOf = (item, place) => place && `${place}-${item.id}`;

/** The upload's sheet with a small mark for what happened to it. */
export const MarkedSheet = ({ item, place }) => {
  const { icon: Icon, badge } = KINDS[item.type];
  return (
    <span className="relative h-14 shrink-0 self-start" aria-hidden="true">
      <FileSheet category={item.materialCategory} style={useSheetStyle(item.materialId, placeOf(item, place))} />
      <span className={`absolute -bottom-2 -right-3 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-[var(--surface)] ${badge}`}>
        <Icon size={14} className={`[stroke-width:3] ${item.type === 'RATED' ? 'fill-current' : ''}`} />
      </span>
    </span>
  );
};

/** A new upload leads to its review on the admin page, everything else to the file's page. */
const NoticeLink = ({ item, place, ...props }) => (item.type === 'SUBMITTED'
  ? <Link to={`/admin?open=${item.materialId}`} replace={false} {...props} />
  : <MaterialLink id={item.materialId} place={placeOf(item, place)} {...props} />);

/** What happened to which upload, as one link that covers the whole box around it. */
const NoticeText = ({ item, place, onOpen, children }) => (
  <div className="min-w-0 flex-1 text-sm">
    <NoticeLink
      item={item}
      place={place}
      onClick={() => onOpen(item)}
      data-notice={item.id}
      className="block text-slate-700 after:absolute after:inset-0 after:rounded-[inherit] focus-visible:!outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-500 dark:text-slate-300"
    >
      <strong className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere] dark:text-white">{item.materialTitle}</strong>{' '}
      <span className="mt-0.5 flex flex-wrap items-center gap-x-2">
        {KINDS[item.type].says(item)}
        {item.type === 'RATED' && <Stars value={item.score} />}
      </span>
    </NoticeLink>
    {children}
  </div>
);

export default NoticeText;
