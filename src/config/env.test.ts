import { describe, expect, it } from 'vitest';

import { DEFAULT_PIMLICO_BUNDLER_URL, resetEnvCache, validateEnv } from './env';

describe('env configuration', () => {
  it('should validate a complete environment configuration', () => {
    const env = validateEnv({
      VITE_ENVIRONMENT: 'development',
      VITE_PRIVY_APP_ID: 'privy-test',
      VITE_PIMLICO_API_KEY: 'pimlico-key',
      VITE_PIMLICO_BUNDLER_URL: 'https://example.com/bundler',
      VITE_PIMLICO_PAYMASTER_POLICY_ID: 'policy-123',
      VITE_ALCHEMY_API_KEY: 'alchemy',
      VITE_TOGETHER_API_KEY: 'together-key',
      VITE_POLYGON_AMOY_RPC_URL: 'https://rpc.example.com',
      VITE_WEB3_STORAGE_TOKEN: 'web3-storage-token',
    });

    expect(env.VITE_ENVIRONMENT).toBe('development');
    expect(env.VITE_PIMLICO_BUNDLER_URL).toBe('https://example.com/bundler');
    expect(env.VITE_PIMLICO_PAYMASTER_POLICY_ID).toBe('policy-123');
  });

  it('should fallback to default bundler URL', () => {
    const env = validateEnv({
      VITE_PRIVY_APP_ID: 'privy-test',
      VITE_PIMLICO_API_KEY: 'pimlico-key',
      VITE_ALCHEMY_API_KEY: 'alchemy',
      VITE_TOGETHER_API_KEY: 'together-key',
      VITE_WEB3_STORAGE_TOKEN: 'web3-storage-token',
    });

    expect(env.VITE_PIMLICO_BUNDLER_URL).toBe(DEFAULT_PIMLICO_BUNDLER_URL);
  });

  it('should throw descriptive errors for invalid configuration', () => {
    expect(() => validateEnv({})).toThrowError(/Environment validation failed/);
  });

  it('should reset cached env state', () => {
    resetEnvCache();
    expect(() => validateEnv({})).toThrow();
  });
});
