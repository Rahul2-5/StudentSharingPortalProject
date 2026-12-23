import React, { useState } from 'react';

/**
 * What a row of tabs shows. When the choice changes, the new content comes in from the side its tab
 * is on, one item after the other. `position` is the place of the chosen tab in the row.
 */
const TabContent = ({ as = 'div', position, className = '', children, ...props }) => {
  const [shown, setShown] = useState({ position, from: undefined });
  if (shown.position !== position) setShown({ position, from: position > shown.position ? '16px' : '-16px' });

  const Tag = as;
  return (
    <Tag key={position} className={`${shown.from ? 'side-in' : ''} ${className}`} style={{ '--from': shown.from }} {...props}>
      {children}
    </Tag>
  );
};

export default TabContent;
