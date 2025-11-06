// Define types for compilation results
import type { SolcCompilerOutput, SolcCompilerError } from '@/types/solc';

export interface CompilationResult {
  abi: readonly any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
 bytecode: string;
 metadata?: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  errors?: CompilerError[];
  warnings?: CompilerError[];
}

export interface CompilerError {
  severity: 'error' | 'warning';
  message: string;
  formattedMessage: string;
  sourceLocation?: {
    file: string;
    start: number;
    end: number;
  };
  line?: number;
  column?: number;
}

// Cache for loaded compiler versions
const compilerCache = new Map<string, any>(); // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * Compiles Solidity code using the solc compiler
 * @param code - Solidity source code to compile
 * @param version - Solidity compiler version (e.g., "0.8.20")
 * @returns Compilation result with ABI and bytecode
 */
export async function compileContract(code: string, version: string): Promise<CompilationResult> {
  try {
    // Load the compiler
    const solc = await loadCompiler(version); // eslint-disable-line @typescript-eslint/no-unsafe-assignment
    
    // Prepare the input for the compiler
    const input = {
      language: 'Solidity',
      sources: {
        'Contract.sol': {
          content: code
        }
      },
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        },
        outputSelection: {
          '*': {
            '*': ['*']
          }
        }
      }
    };

    // Compile the contract
    const output: SolcCompilerOutput = JSON.parse(solc.compile(JSON.stringify(input))); // eslint-disable-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument

    // Check for compilation errors
    if (output.errors) {
      const errors: CompilerError[] = [];
      const warnings: CompilerError[] = [];
      
      output.errors.forEach((error: SolcCompilerError) => {
        const parsedError = parseCompilerError(error);
        
        if (error.severity === 'error') {
          errors.push(parsedError);
        } else {
          warnings.push(parsedError);
        }
      });

      if (errors.length > 0) {
        throw new CompilationError('Compilation failed', errors);
      }

      // If there are only warnings, we still return the compiled result
      if (warnings.length > 0) {
        // Extract contract data even if there are warnings
        const contractData = extractContractData(output);
        return {
          abi: contractData.abi as readonly unknown[],
          bytecode: contractData.bytecode,
          metadata: contractData.metadata as Record<string, unknown>,
          warnings
        };
      }
    }

    // Extract and return the compiled contract data
    const contractData = extractContractData(output);
    
    return {
      abi: contractData.abi as readonly unknown[],
      bytecode: contractData.bytecode,
      metadata: contractData.metadata as Record<string, unknown>
    };
  } catch (error) {
    if (error instanceof CompilationError) {
      throw error;
    }
    throw new CompilationError('Compilation failed', [{
      severity: 'error',
      message: error instanceof Error ? error.message : 'Unknown compilation error',
      formattedMessage: error instanceof Error ? error.message : 'Unknown compilation error'
    }]);
  }
}

/**
 * Loads the solc compiler for the specified version
 * Caches the compiler to avoid reloading
 */
async function loadCompiler(version: string): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  // Check if compiler is already cached
  if (compilerCache.has(version)) {
    return compilerCache.get(version);
  }

  // For now, we'll use the imported solc directly
  // In a real implementation with WASM, we would load the specific version
  const solc = await import('solc');
  
  // Cache the compiler for future use
  compilerCache.set(version, solc.default || solc);
  return solc.default || solc;
}

/**
 * Extracts ABI and bytecode from the compilation output
 */
function extractContractData(output: SolcCompilerOutput): { abi: any[]; bytecode: string; metadata?: Record<string, any> } { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!output.contracts || !output.contracts['Contract.sol']) {
    throw new CompilationError('No contracts found in compilation output', []);
  }

  const contracts = output.contracts['Contract.sol'];
 const contractNames = Object.keys(contracts);
  
  if (contractNames.length === 0) {
    throw new CompilationError('No contracts found in compilation output', []);
  }

  // For simplicity, we'll take the first contract
  // In a more complex scenario, we might want to handle multiple contracts
  const contractName = contractNames[0];
  const contractData = contracts[contractName];

  // Extract ABI
  const abi = contractData.abi || [];

  // Extract bytecode (with 0x prefix)
  let bytecode = '';
  if (contractData.evm && contractData.evm.bytecode && contractData.evm.bytecode.object) {
    bytecode = '0x' + contractData.evm.bytecode.object;
  } else if (typeof contractData.bytecode === 'string') {
    bytecode = contractData.bytecode.startsWith('0x') ? contractData.bytecode : '0x' + contractData.bytecode;
  }

  // Extract metadata
  const metadata = contractData.metadata ? JSON.parse(contractData.metadata) as Record<string, unknown> : undefined;

  return { abi: abi as unknown[], bytecode, metadata };
}

/**
 * Parses a compiler error into a structured format
 */
function parseCompilerError(error: SolcCompilerError): CompilerError {
  const parsedError: CompilerError = {
    severity: error.severity || 'error',
    message: error.message || error.formattedMessage || 'Unknown error',
    formattedMessage: error.formattedMessage || error.message || 'Unknown error'
  };

  // Extract source location if available
  if (error.sourceLocation) {
    parsedError.sourceLocation = error.sourceLocation;
  }

  // Try to extract line number from formatted message
  if (error.formattedMessage) {
    const lineMatch = error.formattedMessage.match(/(:[0-9]+:[0-9]+:)/);
    if (lineMatch) {
      const lineCol = lineMatch[0].substring(1).split(':');
      if (lineCol.length >= 2) {
        parsedError.line = parseInt(lineCol[0]);
        parsedError.column = parseInt(lineCol[1]);
      }
    }
  }

  return parsedError;
}

/**
 * Custom error class for compilation errors
 */
export class CompilationError extends Error {
  errors: CompilerError[];

  constructor(message: string, errors: CompilerError[]) {
    super(message);
    this.name = 'CompilationError';
    this.errors = errors;
  }
}