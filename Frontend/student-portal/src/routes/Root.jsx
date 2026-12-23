import React from 'react';
import { Outlet, useNavigation } from 'react-router-dom';
import useScrollMemory from '../hooks/useScrollMemory';
import { TopLoader } from '@/components/lightswind/top-loader';

/** Around every page. While the next page's code is on its way the current one stays up, with a bar along the top. */
const Root = () => {
  const { state } = useNavigation();
  useScrollMemory();

  return (
    <>
      <TopLoader loading={state !== 'idle'} />
      <Outlet />
    </>
  );
};

export default Root;
