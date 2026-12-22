import React from 'react';
import FileSheet from '../FileSheet';
import { FocusCards } from '@/components/lightswind/focus-cards';

const TYPES = [
  { id: 'PDF', title: 'PDF files', description: 'Typed notes, past papers and anything you would print.', className: 'bg-rose-200 text-rose-950 dark:bg-rose-950 dark:text-rose-100' },
  { id: 'PPT', title: 'Slides', description: 'PowerPoint slides from lectures and seminars.', className: 'bg-amber-200 text-amber-950 dark:bg-amber-950 dark:text-amber-100' },
  { id: 'IMAGE', title: 'Images', description: 'Photos of handwritten pages, diagrams and charts.', className: 'bg-sky-200 text-sky-950 dark:bg-sky-950 dark:text-sky-100' },
  { id: 'OTHER', title: 'Text files', description: 'Plain text, handy for code and quick notes.', className: 'bg-brand-200 text-brand-950 dark:bg-brand-900 dark:text-brand-100' },
];

const FAN = ['-translate-x-[62%] -rotate-12', 'translate-x-[62%] rotate-12', ''];

const Fan = ({ category, open }) => (
  <span className="relative block w-[88px] xl:w-32">
    {FAN.map((spread, index) => (
      <span
        key={index}
        className={`block transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${index < 2 ? 'absolute inset-0' : 'relative'} ${open ? spread : ''}`}
      >
        <FileSheet category={category} size="lg" className={index < 2 ? 'opacity-80' : ''} />
      </span>
    ))}
  </span>
);

/** The four kinds of file in the library, with how many there are of each. */
const FileTypes = ({ library }) => {
  const count = (id) => {
    if (!library) return undefined;
    const total = library.filter((item) => item.category === id).length;
    return total ? `${total.toLocaleString('en-IN')} in the library` : 'None yet';
  };

  return (
    <FocusCards
      items={TYPES.map((type) => ({
        ...type,
        to: `/search?category=${type.id}`,
        meta: count(type.id),
        art: (open) => <Fan category={type.id} open={open} />,
        icon: <FileSheet category={type.id} />,
      }))}
    />
  );
};

export default FileTypes;
