export interface CompilationIssue {
  message: string;
  lineNumber?: number;
  type?: string;
  severity: 'error' | 'warning';
}

export interface CompilationResult {
  success: boolean;
  abi?: readonly unknown[];
  bytecode?: string;
  errors?: CompilationIssue[];
  warnings?: CompilationIssue[];
}

export interface DeploymentResult {
  address: string;
  transactionHash: string;
  blockNumber: number;
}

export interface PlaygroundMetadata {
  title?: string;
  description?: string;
  author?: string;
  tags?: string[];
}

export interface Playground {
  version: '1.0';
  id: string;
  createdAt: Date;
  updatedAt?: Date;
  code: string;
  compilerVersion: string;
  chainId: number;
  deployedAddress?: string;
  transactionHash?: string;
  metadata: PlaygroundMetadata;
}

export * from './blockchain';
export * from './validation';