import { describe, it, expect } from 'vitest';
import {
  type CompilationResult,
 type DeploymentResult,
  type Playground,
  type PlaygroundMetadata,
  DeployContractSchema,
  type DeployContractRequest,
  validate,
  PlaygroundMetadataSchema
} from '../index';

describe('Type Definitions and Validation', () => {
  it('should properly define CompilationResult interface', () => {
    const result: CompilationResult = {
      success: true,
      abi: [{ some: 'abi' }],
      bytecode: '0x1234',
      errors: [],
      warnings: []
    };
    
    expect(result.success).toBe(true);
    expect(result.abi).toEqual([{ some: 'abi' }]);
    expect(result.bytecode).toBe('0x1234');
  });

  it('should properly define DeploymentResult interface', () => {
    const result: DeploymentResult = {
      address: '0x1234567890123456789012345678901234567890',
      transactionHash: '0xabcdef1234567890',
      blockNumber: 123456
    };
    
    expect(result.address).toBe('0x1234567890123456789012345678901234567890');
    expect(result.transactionHash).toBe('0xabcdef1234567890');
    expect(result.blockNumber).toBe(123456);
  });

  it('should properly define Playground interface', () => {
    const metadata: PlaygroundMetadata = {
      title: 'Test Contract',
      description: 'A test contract',
      author: 'test@example.com',
      tags: ['test', 'solidity']
    };
    
    const playground: Playground = {
      version: '1.0',
      id: 'test-id',
      createdAt: new Date(),
      code: 'pragma solidity ^0.8.0;',
      compilerVersion: '0.8.20',
      chainId: 80002,
      metadata
    };
    
    expect(playground.version).toBe('1.0');
    expect(playground.metadata).toEqual(metadata);
  });

  it('should validate DeployContractSchema correctly', () => {
    const validData = {
      code: 'pragma solidity ^0.8.0; contract Test {}',
      chainId: 80002,
      abi: [{ type: 'constructor' }],
      bytecode: '0x608060405234801561001057600080fd5b50604051',
      constructorArgs: []
    };

    const result = DeployContractSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should fail validation for invalid DeployContractSchema data', () => {
    const invalidData = {
      code: '', // Empty code should fail
      chainId: 80002,
      abi: [{ type: 'constructor' }],
      bytecode: '0x608060405234801561001057600080fd5b50604051',
      constructorArgs: []
    };

    const result = DeployContractSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should properly infer DeployContractRequest type', () => {
    const requestData: DeployContractRequest = {
      code: 'pragma solidity ^0.8.0; contract Test {}',
      chainId: 80002,
      abi: [{ type: 'constructor' }],
      bytecode: '0x608060405234801561001057600080fd5b50604051',
      constructorArgs: []
    };

    expect(requestData.code).toContain('pragma solidity');
    expect(requestData.chainId).toBe(80002);
  });

  it('should validate PlaygroundMetadataSchema correctly', () => {
    const validMetadata = {
      title: 'Test Title',
      description: 'Test Description',
      author: '123e4567-e89b-12d3-a456-426614174000', // Valid UUID
      tags: ['tag1', 'tag2']
    };

    const result = PlaygroundMetadataSchema.safeParse(validMetadata);
    expect(result.success).toBe(true);
  });

  it('should fail validation for invalid author in PlaygroundMetadataSchema', () => {
    const invalidMetadata = {
      title: 'Test Title',
      description: 'Test Description',
      author: 'invalid-uuid', // Invalid UUID
      tags: ['tag1', 'tag2']
    };

    const result = PlaygroundMetadataSchema.safeParse(invalidMetadata);
    expect(result.success).toBe(false);
  });

  it('should validate with validate function and return typed data', () => {
    const validData = {
      code: 'pragma solidity ^0.8.0; contract Test {}',
      chainId: 80002,
      abi: [{ type: 'constructor' }],
      bytecode: '0x608060405234801561001057600080fd5b50604051',
      constructorArgs: []
    };

    const validatedData = validate(DeployContractSchema, validData);
    expect(validatedData.code).toContain('pragma solidity');
    expect(validatedData.chainId).toBe(80002);
  });

 it('should throw error when validation fails in validate function', () => {
    const invalidData = {
      code: '', // Empty code should fail
      chainId: 80002,
      abi: [{ type: 'constructor' }],
      bytecode: '0x608060405234801561001057600080fd5b50604051',
      constructorArgs: []
    };

    expect(() => validate(DeployContractSchema, invalidData)).toThrow('Validation error');
  });
});