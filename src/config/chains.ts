export const POLYGON_AMOY = {
  chainId: 80002,
  name: 'Polygon Amoy',
  rpcUrl: 'https://rpc-amoy.polygon.technology',
  blockExplorer: 'https://amoy.polygonscan.com',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
} as const;

export const SUPPORTED_CHAINS = [POLYGON_AMOY] as const;

export type SupportedChainId = (typeof SUPPORTED_CHAINS)[number]['chainId'];

export const isSupportedChain = (chainId: number): chainId is SupportedChainId =>
  SUPPORTED_CHAINS.some((chain) => chain.chainId === chainId);
