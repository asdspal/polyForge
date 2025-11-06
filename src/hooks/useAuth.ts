import { usePrivy } from '@privy-io/react-auth';
import { useEffect } from 'react';
import { useAppStore } from '../store';
import { logger } from '../utils/logger';

export const useAuth = () => {
  const { ready, authenticated, user, login, logout } = usePrivy();
  
  const { setUser, clearUser } = useAppStore();

  useEffect(() => {
    if (authenticated && user) {
      // Extract user data
      const userData = {
        id: user.id,
        email: user.email?.address,
        walletAddress: user.wallet?.address,
      };
      
      setUser(userData);
      
      // Set logger context
      logger.setAuthContext(userData.id, userData.walletAddress);
    } else if (!authenticated) {
      clearUser();
      
      // Clear logger context
      logger.clearContext();
    }
  }, [authenticated, user, setUser, clearUser]);

  return {
    isReady: ready,
    isAuthenticated: authenticated,
    user,
    login,
    logout,
  };
};