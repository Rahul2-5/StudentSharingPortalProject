import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { primaryButton } from '../ui/buttons';
import { AI_SUMMARIES_READY } from '../../utils/site';
import { Accordion } from '@/components/lightswind/accordion';

const QUESTIONS = [
  {
    question: 'Do I need an account?',
    answer: 'Not to search the library, or to view and download files. You need one to upload your own, rate a file or save bookmarks. Creating it takes your name, email, a password and your program.',
  },
  {
    question: 'What can I upload?',
    answer: 'PDF, PowerPoint, image (PNG or JPG) and text files, up to 20 MB each. Only a title and the file type are required. A subject, department, semester, description and tags make it easier to find.',
  },
  {
    question: 'When does my upload show up?',
    answer: 'Once an admin has approved it. Until then it isn’t listed in the library, and you can follow its status on your profile. You get a notification when it’s approved or rejected.',
  },
  AI_SUMMARIES_READY ? {
    question: 'How do the AI summaries work?',
    answer: 'Open an approved file and choose Generate summary. Google Gemini reads the text in the file and writes a short summary, which is saved for everyone. It can’t read scanned PDFs, and AI can make mistakes, so check important points in the file itself.',
  } : {
    question: 'When will there be AI summaries?',
    answer: 'They’re coming soon. Google Gemini will read a file and write down its main points, so you know what’s in it before you open it.',
  },
  {
    question: 'Who can see how I rated a file?',
    answer: 'Nobody. Everyone sees the average and how many ratings there are, but not who gave them. You can change your rating later. You can’t rate your own uploads.',
  },
  {
    question: 'Can I delete something I uploaded?',
    answer: 'Yes, from your profile. The file, its ratings and any notifications about it are deleted for good.',
  },
];

const Questions = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-10">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <h2 id="questions-heading" className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Questions</h2>
        <p className="mt-3 max-w-sm text-lg text-slate-600 dark:text-slate-400">
          {isAuthenticated ? 'Got something your classmates could use?' : 'The quickest way to find out is to look around'}
        </p>
        <Link to={isAuthenticated ? '/upload' : '/search'} className={`${primaryButton} mt-6`}>{isAuthenticated ? 'Upload material' : 'Browse materials'}</Link>
      </div>
      <Accordion items={QUESTIONS} defaultOpen={0} className="-mt-5" />
    </div>
  );
};

export default Questions;
