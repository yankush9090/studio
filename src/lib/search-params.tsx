'use client';

import React, { createContext, useContext, Suspense } from 'react';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

const SearchParamsContext = createContext<ReadonlyURLSearchParams | null>(null);

export function useAppSearchParams() {
  const context = useContext(SearchParamsContext);
  if (!context) {
    throw new Error('useAppSearchParams must be used within a SearchParamsProvider');
  }
  return context;
}

// This internal component is needed because we need to use the hook inside Suspense
function SearchParamsInitializer({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  return (
    <SearchParamsContext.Provider value={searchParams}>
      {children}
    </SearchParamsContext.Provider>
  );
}

export function SearchParamsProvider({ children }: { children: React.ReactNode }) {
  // Suspense is key to prevent race conditions with searchParams
  return (
    <Suspense>
      <SearchParamsInitializer>{children}</SearchParamsInitializer>
    </Suspense>
  );
}
