import React from 'react';

/** Marks the searched words inside a text, so it is clear why a result is listed. */
const Highlight = ({ text, term }) => {
  if (!term || !text) return text || null;
  const at = text.toLowerCase().indexOf(term.toLowerCase());
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded bg-amber-200 text-inherit dark:bg-amber-700/70">{text.slice(at, at + term.length)}</mark>
      <Highlight text={text.slice(at + term.length)} term={term} />
    </>
  );
};

export default Highlight;
