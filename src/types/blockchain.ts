export interface BlockchainNetwork {
  chainId: number;
  name: string;
  rpcUrl: string;
}

export interface ContractDeploymentParams {
  code: string;
  abi: readonly unknown[];
  bytecode: string;
  constructorArgs?: readonly unknown[];
}