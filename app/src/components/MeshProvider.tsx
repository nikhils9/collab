'use client';

import { MeshProvider as MeshSDKProvider } from '@meshsdk/react';
import { ReactNode } from 'react';

interface MeshProviderProps {
  children: ReactNode;
}

export default function MeshProvider({ children }: MeshProviderProps) {
  return (
    <MeshSDKProvider>
      {children}
    </MeshSDKProvider>
  );
}
