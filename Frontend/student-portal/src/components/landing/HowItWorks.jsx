import React from 'react';
import FileJourney from './FileJourney';
import { TimelineLayout } from '@/components/lightswind/timeline-layout';

const STEPS = [
  { title: 'Upload a file', text: 'Choose a PDF, PowerPoint, image or text file up to 20 MB and give it a title. A subject, semester and tags help others find it.' },
  { title: 'An admin checks it', text: 'Your file joins the library once it’s approved. You get a notification with the decision either way.' },
  { title: 'Get the main points', text: 'Ask for an AI summary of any approved file. It’s written once and saved, so the next student sees it straight away.' },
  { title: 'Share the link', text: 'Send it to your classmates. Once they log in they can preview, download and rate the file.' },
];

const HowItWorks = () => <TimelineLayout data={STEPS} renderStage={(step) => <FileJourney step={step} />} />;

export default HowItWorks;
