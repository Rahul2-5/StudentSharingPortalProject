import React from 'react';
import FileJourney from './FileJourney';
import { AI_SUMMARIES_READY } from '../../utils/site';
import { TimelineLayout } from '@/components/lightswind/timeline-layout';

const STEPS = [
  { title: 'Upload a file', text: 'Choose a PDF, PowerPoint, image or text file up to 20 MB and give it a title. A subject, semester and tags help others find it.' },
  { title: 'An admin checks it', text: 'Your file joins the library once it’s approved. You get a notification with the decision either way.' },
  AI_SUMMARIES_READY
    ? { title: 'Get the main points', text: 'Ask for an AI summary of any approved file. It’s written once and saved, so the next student sees it straight away.' }
    : { title: 'Get the main points', badge: 'Coming soon', text: 'An AI summary will tell you what’s in a file before you open it.' },
  { title: 'Share the link', text: 'Send it to your classmates. They can view and download the file without an account, and rate it once they log in.' },
];

const HowItWorks = () => <TimelineLayout data={STEPS} renderStage={(step) => <FileJourney step={step} />} />;

export default HowItWorks;
