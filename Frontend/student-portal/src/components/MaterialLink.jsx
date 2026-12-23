import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { backFrom } from '../utils/backLink';
import { carrySheets } from '../utils/transitions';

/**
 * A link to a material. `place` names the list it stands in, so the sheet beside it (which takes its
 * style from useSheetStyle with the same place) becomes the big one on the material's page. `list`
 * holds the ids of the whole list, so the page can step through it.
 */
const MaterialLink = ({ id, place, list, onClick, children, ...props }) => {
  const location = useLocation();
  return (
    <Link
      to={`/materials/${id}`}
      state={{ back: backFrom(location), place, list }}
      data-place={place}
      onClick={(event) => {
        if (place) carrySheets([{ place, id }]);
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </Link>
  );
};

export default MaterialLink;
