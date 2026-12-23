import React from 'react';
import { MaterialSkeleton } from '../MaterialFace';

export const MaterialGrid = ({ children, className = 'lg:grid-cols-3' }) => (
  <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${className}`}>{children}</div>
);

export const SkeletonGrid = ({ count, className }) => (
  <div role="status">
    <span className="sr-only">Loading materials…</span>
    <MaterialGrid className={className}>
      {Array.from({ length: count }, (_, index) => (
        <MaterialSkeleton key={index} />
      ))}
    </MaterialGrid>
  </div>
);
