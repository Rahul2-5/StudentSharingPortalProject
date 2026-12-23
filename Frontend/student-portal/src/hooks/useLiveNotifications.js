import { useEffect } from 'react';
import api from '../api/axios';

const AGAIN_AFTER = 5 * 1000;
// The server says something every 25 seconds. A line that is silent for longer is dead, for instance
// because the phone has changed networks.
const SILENT_FOR = 60 * 1000;
const PAUSE = 1000;

/** Reads the open line until it ends. EventSource can't send the login, so this is a fetch. */
const listen = async (signal, onMessage) => {
  const response = await fetch(`${api.defaults.baseURL}/api/notifications/live`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    signal,
  });
  // The login has run out. Loading the list logs the user out as usual.
  if (response.status === 401) onMessage('event:changed');
  if (!response.ok) return;

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = '';
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    // An empty line ends a message, which can arrive in pieces.
    const messages = (text + part.value).split('\n\n');
    text = messages.pop();
    messages.forEach(onMessage);
  }
};

/** Runs `job` at once, but only one at a time and one a second. Calls in between lead to one more run. */
const paced = (job) => {
  let running = false;
  let again = false;
  return async () => {
    again = true;
    if (running) return;
    running = true;
    while (again) {
      again = false;
      await Promise.all([job(), new Promise((done) => { window.setTimeout(done, PAUSE); })]);
    }
    running = false;
  };
};

/**
 * Calls `onChange` as soon as the server has news, and once whenever a line opens. A broken line is
 * opened again. Only the tab in front holds one, because a browser allows six per server over HTTP/1.
 */
const useLiveNotifications = (enabled, onChange) => {
  useEffect(() => {
    if (!enabled) return undefined;
    const change = paced(onChange);
    let line;
    let timer;

    const close = () => {
      line?.abort();
      window.clearTimeout(timer);
    };
    const openIn = (wait) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(open, wait);
    };
    const open = () => {
      close();
      if (document.hidden) return;
      const own = new AbortController();
      line = own;
      openIn(SILENT_FOR);
      listen(own.signal, (message) => {
        if (own.signal.aborted) return;
        openIn(SILENT_FOR);
        if (message.startsWith('event:changed')) change();
      }).catch(() => {}).then(() => {
        if (!own.signal.aborted) openIn(AGAIN_AFTER);
      });
    };

    open();
    document.addEventListener('visibilitychange', open);
    return () => {
      document.removeEventListener('visibilitychange', open);
      close();
    };
  }, [enabled, onChange]);
};

export default useLiveNotifications;
