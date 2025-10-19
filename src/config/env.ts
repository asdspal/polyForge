import { z } from 'zod';

export const DEFAULT_PIMLICO_BUNDLER_URL = 'https://api.pimlico.io/v1/polygon-amoy/userOp';

const envSchema = z.object({
  VITE_ENVIRONMENT: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_PRIVY_APP_ID: z.string().min(1, 'VITE_PRIVY_APP_ID is required'),
  VITE_PIMLICO_API_KEY: z.string().min(1, 'VITE_PIMLICO_API_KEY is required'),
  VITE_PIMLICO_BUNDLER_URL: z
    .string()
    .url('VITE_PIMLICO_BUNDLER_URL must be a valid URL')
    .default(DEFAULT_PIMLICO_BUNDLER_URL),
  VITE_PIMLICO_PAYMASTER_POLICY_ID: z.string().min(1).optional(),
  VITE_ALCHEMY_API_KEY: z.string().min(1, 'VITE_ALCHEMY_API_KEY is required'),
  VITE_TOGETHER_API_KEY: z.string().min(1, 'VITE_TOGETHER_API_KEY is required'),
  VITE_POLYGON_AMOY_RPC_URL: z
    .string()
    .url('VITE_POLYGON_AMOY_RPC_URL must be a valid URL')
    .default('https://rpc-amoy.polygon.technology'),
  VITE_WEB3_STORAGE_TOKEN: z.string().min(1, 'VITE_WEB3_STORAGE_TOKEN is required'),
});

export type AppEnvironment = z.infer<typeof envSchema>;

const formatIssues = (issues: z.ZodIssue[]): string =>
  issues
    .map((issue) => {
      const path = issue.path.join('.') || 'root';
      return `• ${path}: ${issue.message}`;
    })
    .join('\n');

export const validateEnv = (source: Record<string, unknown>): AppEnvironment => {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const details = formatIssues(result.error.issues);
    throw new Error(`Environment validation failed:\n${details}`);
  }

  return result.data;
};

const safeImportMetaEnv = (): Record<string, string | undefined> => {
  if (typeof import.meta !== 'undefined' && typeof import.meta.env !== 'undefined') {
    return import.meta.env as Record<string, string | undefined>;
  }

  return {};
};

const safeProcessEnv = (): Record<string, string | undefined> => {
  if (typeof globalThis === 'undefined') {
    return {};
  }

  const globalRef = globalThis as unknown as {
    process?: { env?: Record<string, string | undefined> };
  };

  return globalRef.process?.env ?? {};
};

const buildRawEnv = (): Record<string, string | undefined> => {
  const metaEnv = safeImportMetaEnv();
  const processEnv = safeProcessEnv();

  return {
    VITE_ENVIRONMENT: metaEnv.VITE_ENVIRONMENT ?? processEnv.VITE_ENVIRONMENT,
    VITE_PRIVY_APP_ID: metaEnv.VITE_PRIVY_APP_ID ?? processEnv.VITE_PRIVY_APP_ID,
    VITE_PIMLICO_API_KEY: metaEnv.VITE_PIMLICO_API_KEY ?? processEnv.VITE_PIMLICO_API_KEY,
    VITE_PIMLICO_BUNDLER_URL:
      metaEnv.VITE_PIMLICO_BUNDLER_URL ?? processEnv.VITE_PIMLICO_BUNDLER_URL,
    VITE_PIMLICO_PAYMASTER_POLICY_ID:
      metaEnv.VITE_PIMLICO_PAYMASTER_POLICY_ID ?? processEnv.VITE_PIMLICO_PAYMASTER_POLICY_ID,
    VITE_ALCHEMY_API_KEY: metaEnv.VITE_ALCHEMY_API_KEY ?? processEnv.VITE_ALCHEMY_API_KEY,
    VITE_TOGETHER_API_KEY: metaEnv.VITE_TOGETHER_API_KEY ?? processEnv.VITE_TOGETHER_API_KEY,
    VITE_POLYGON_AMOY_RPC_URL:
      metaEnv.VITE_POLYGON_AMOY_RPC_URL ?? processEnv.VITE_POLYGON_AMOY_RPC_URL,
    VITE_WEB3_STORAGE_TOKEN: metaEnv.VITE_WEB3_STORAGE_TOKEN ?? processEnv.VITE_WEB3_STORAGE_TOKEN,
  };
};

let cachedEnv: AppEnvironment | null = null;

export const getEnv = (): AppEnvironment => {
  if (!cachedEnv) {
    cachedEnv = validateEnv(buildRawEnv());
  }

  return cachedEnv;
};

export const resetEnvCache = (): void => {
  cachedEnv = null;
};
