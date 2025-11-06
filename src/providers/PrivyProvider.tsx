import { PrivyProvider as PrivyProviderBase } from '@privy-io/react-auth';
import type { ReactNode } from 'react';
import { POLYGON_AMOY } from '../config/chains';

interface PrivyProviderProps {
  children: ReactNode;
}

import React from 'react';
export const PrivyProvider: React.FC<PrivyProviderProps> = ({ children }) => {
  return (
    <PrivyProviderBase
      appId={(import.meta.env.VITE_PRIVY_APP_ID as string) || ''}
      config={{
        loginMethods: ['google', 'github', 'email'],
        appearance: {
          theme: 'light',
          accentColor: '#8247E5',
        },
        embeddedWallets: {
          // @ts-expect-error: createOnLogin type compatibility issue with Privy SDK
          createOnLogin: 'users-without-wallets',
        },
        // @ts-expect-error: Chain type compatibility issue with Privy SDK
        defaultChain: POLYGON_AMOY,
        // @ts-expect-error: Chain type compatibility issue with Privy SDK
        supportedChains: [POLYGON_AMOY],
      }}
    >
      {children}
    </PrivyProviderBase>
  );
};