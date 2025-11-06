import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

const WalletConnect: React.FC = () => {
  const { login, isReady } = useAuth();

  const handleConnect = () => {
    login();
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
        <div className="mb-6">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed bg-gray-200" />
          <h2 className="text-2xl font-bold text-gray-800">Connect Wallet</h2>
          <p className="mt-2 text-gray-600">
            Connect your wallet to deploy and interact with smart contracts
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={handleConnect}
          disabled={!isReady}
          className="w-full py-3 text-lg"
        >
          Connect Wallet to Deploy
        </Button>

        <p className="mt-4 text-xs text-gray-500">
          By connecting, you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
};

export default WalletConnect;
