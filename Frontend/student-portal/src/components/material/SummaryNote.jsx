import React, { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { primaryButton } from '../ui/buttons';
import { formatDate } from '../../utils/dates';
import { cn } from '@/components/lib/utils';
import { AiLoadingState } from '@/components/lightswind/ai-loading-state';
import { CopyButton } from '@/components/lightswind/copy-button';
import { WispMascot } from '@/components/lightswind/wisp-mascot';

const PREVIEW_LENGTH = 700;

/** The backend explains a 400 in plain words, except when it passes on the AI service's raw answer. */
const failureReason = (error) => {
  const reason = error.response?.status === 400 && error.response.data?.error;
  return reason && !reason.startsWith('Gemini API error')
    ? reason
    : 'The AI service couldn’t write a summary right now. Try again in a few minutes.';
};

/** The AI summary as a note pinned beside the document. Wisp reads along and shows how it is going. */
const SummaryNote = ({ material, canRegenerate }) => {
  const queryClient = useQueryClient();
  const textRef = useRef(null);
  const [expanded, setExpanded] = useState(false);

  const mutation = useMutation({
    mutationFn: async (regenerate) => {
      const response = await api.post(`/api/materials/${material.id}/summarize`, null, { params: regenerate ? { regenerate: true } : undefined });
      return response.data;
    },
    onSuccess: ({ aiSummary, aiSummaryGeneratedAt }) => {
      queryClient.setQueryData(['material-detail', String(material.id)], (current) => ({ ...(current || material), aiSummary, aiSummaryGeneratedAt }));
      toast.success('Summary ready');
    },
  });

  // Gemini marks key terms with **asterisks**, which are noise on the page and in a copy.
  const summary = material.aiSummary?.replace(/\*\*(.+?)\*\*/g, '$1').trim();
  const isLong = summary?.length > PREVIEW_LENGTH;
  const isApproved = !material.status || material.status === 'APPROVED';

  const handleBlocked = () => {
    // Show and select the whole text, so it can still be copied by hand.
    flushSync(() => setExpanded(true));
    window.getSelection()?.selectAllChildren(textRef.current);
    toast.error('Your browser blocked copying. The summary is selected, so you can copy it yourself.', { duration: 8000 });
  };

  let mood = 'idle';
  if (mutation.isPending) mood = 'thinking';
  else if (mutation.isError) mood = 'surprised';
  else if (mutation.isSuccess) mood = 'happy';

  let body;
  if (mutation.isPending) {
    body = (
      <>
        <AiLoadingState label="Reading the document…" className="mt-5 text-ai-900 dark:text-ai-100" />
        <div className="mt-4 space-y-3 pb-1" aria-hidden="true">
          {['w-full', 'w-11/12', 'w-full', 'w-2/3'].map((width, index) => <div key={index} className={`h-3 animate-pulse rounded bg-ai-200 dark:bg-ai-900 ${width}`} />)}
        </div>
      </>
    );
  } else if (summary) {
    body = (
      <>
        <p ref={textRef} className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-slate-800 dark:text-ai-50">
          {isLong && !expanded ? `${summary.slice(0, summary.lastIndexOf(' ', PREVIEW_LENGTH))}…` : summary}
        </p>
        {isLong && (
          <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="mt-2 text-sm font-semibold text-ai-700 underline-offset-4 hover:underline dark:text-ai-200">
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <CopyButton text={summary} label="Copy summary" onBlocked={handleBlocked} />
          {canRegenerate && (
            <button type="button" onClick={() => mutation.mutate(true)} className="inline-flex h-10 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-ai-800 underline-offset-4 hover:underline dark:text-ai-100">
              <RefreshCw size={16} aria-hidden="true" />
              Write a new one
            </button>
          )}
        </div>
      </>
    );
  } else if (!isApproved) {
    body = <p className="mt-3 text-base text-slate-700 dark:text-ai-100">You can get a summary once this upload is approved</p>;
  } else {
    body = (
      <>
        <p className="mt-3 text-base text-slate-700 dark:text-ai-100">The main points of this file in a few sentences</p>
        <button type="button" onClick={() => mutation.mutate(false)} className={cn(primaryButton, 'mt-5 bg-ai-700 hover:bg-ai-800 dark:bg-ai-600 dark:hover:bg-ai-700')}>
          Generate summary
        </button>
      </>
    );
  }

  return (
    <section
      aria-labelledby="summary-heading"
      className="relative rounded-3xl bg-ai-100 p-6 [clip-path:polygon(0_0,calc(100%-44px)_0,100%_44px,100%_100%,0_100%)] dark:bg-ai-950"
    >
      <span className="absolute right-0 top-0 h-11 w-11 rounded-bl-xl bg-ai-300 dark:bg-ai-700" aria-hidden="true" />
      <h2 id="summary-heading" className="flex items-center gap-3 pr-10 text-xl font-semibold text-slate-900 dark:text-white">
        <span className="relative h-9 w-9 shrink-0">
          <WispMascot size={60} mood={mood} className="absolute -left-3 -top-4" />
        </span>
        AI summary
      </h2>
      {body}
      {mutation.isError && (
        <p role="alert" className="mt-4 flex items-start gap-2 break-words text-sm font-medium text-rose-800 dark:text-rose-200">
          <AlertCircle size={18} className="mt-px shrink-0" aria-hidden="true" />
          {failureReason(mutation.error)}
        </p>
      )}
      {summary && !mutation.isPending && (
        <p className="mt-4 text-sm text-slate-600 dark:text-ai-200">
          Written by AI{material.aiSummaryGeneratedAt ? ` on ${formatDate(material.aiSummaryGeneratedAt)}` : ''}. Check it against the file before you rely on it.
        </p>
      )}
    </section>
  );
};

export default SummaryNote;
