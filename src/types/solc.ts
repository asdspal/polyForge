// Define types for Solidity compiler (solc) output
export interface SolcCompilerOutput {
  contracts: Record<string, Record<string, {
    abi: readonly unknown[];
    bytecode: string; // Raw bytecode string
    evm: {
      bytecode: {
        object: string;
      };
      deployedBytecode: {
        object: string;
      };
    };
    metadata?: string;
  }>>;
  errors?: SolcCompilerError[];
}

export interface SolcCompilerError {
  sourceLocation?: {
    file: string;
    start: number;
    end: number;
  };
  type: string;
  component: string;
  severity: 'error' | 'warning';
  message: string;
  formattedMessage?: string;
}