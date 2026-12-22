import React from 'react';
import { KeyRound, LogOut, PencilLine } from 'lucide-react';
import SemesterStrip from '../SemesterStrip';
import { formatDate } from '../../utils/dates';
import { initialOf } from '../../utils/names';

const actionClass = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors';
const outlined = 'border border-white/30 text-white hover:bg-white/10';

/** The student's index card, standing on the shelf. While the profile is edited it shows the new details. */
const ProfileHeader = ({ user, preview, openForm, onToggleForm, onLogout, detailsRef, passwordRef }) => {
  const { name, program, college, semester } = { ...user, ...preview };
  const study = [program, college].filter(Boolean).join(', ');

  return (
    <header className="overflow-hidden rounded-3xl bg-brand-900 text-white lg:ledge">
      <div className="flex flex-col gap-5 p-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:pb-3">
        <div className="min-w-0 lg:w-full lg:max-w-xl">
          <div aria-hidden="true" className="flex flex-col"><SemesterStrip semester={semester} /></div>
          <div className="flex items-center gap-4 rounded-2xl bg-white p-5 text-slate-900 sm:gap-5 sm:p-6 lg:rounded-b-none">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-700 font-display text-2xl font-semibold text-white sm:h-16 sm:w-16" aria-hidden="true">
              {initialOf(name)}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{name || 'Your name'}</h1>
              <p className="mt-1 break-words text-base text-slate-700">{study || 'Program and college not set'}</p>
              <p className="mt-0.5 break-all text-sm text-slate-600">{user?.email}</p>
              <p className="mt-0.5 text-sm text-slate-600">
                {user?.role === 'ADMIN' ? 'Admin' : 'Student'}
                {semester ? `, semester ${semester}` : ''}
                {user?.createdAt ? `, joined ${formatDate(user.createdAt)}` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap lg:shrink-0 lg:flex-col lg:pb-8 xl:flex-row">
          <button
            ref={detailsRef}
            type="button"
            aria-expanded={openForm === 'details'}
            onClick={() => onToggleForm('details')}
            className={`${actionClass} col-span-2 bg-white text-brand-800 hover:bg-brand-100`}
          >
            <PencilLine size={16} aria-hidden="true" />
            Edit profile
          </button>
          <button
            ref={passwordRef}
            type="button"
            aria-expanded={openForm === 'password'}
            onClick={() => onToggleForm('password')}
            className={`${actionClass} ${outlined}`}
          >
            <KeyRound size={16} aria-hidden="true" />
            Password
          </button>
          <button type="button" onClick={onLogout} className={`${actionClass} ${outlined}`}>
            <LogOut size={16} aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </header>
  );
};

export default ProfileHeader;
