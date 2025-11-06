import { describe, it, expect } from 'vitest';
import { compileContract, CompilationError } from './compiler';

// Sample valid Solidity contract
const validContract = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleStorage {
    uint256 private value;

    function set(uint256 newValue) public {
        value = newValue;
    }

    function get() public view returns (uint256) {
        return value;
    }
}
`;

// Sample contract with syntax error
const invalidContract = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleStorage {
    uint256 private value;

    function set(uint256 newValue) public {
        value = newValue  // Missing semicolon
    }

    function get() public view returns (uint256) {
        return value;
    }
}
`;

// Sample contract with multiple contracts
const multiContract = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ContractA {
    uint256 public valueA;

    constructor(uint256 _value) {
        valueA = _value;
    }
}

contract ContractB {
    uint256 public valueB;

    function setValue(uint256 _value) public {
        valueB = _value;
    }
}
`;

describe('compiler service', () => {
  describe('compileContract', () => {
    it('should compile a valid Solidity contract successfully', async () => {
      const result = await compileContract(validContract, '0.8.20');
      
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(Array.isArray(result.abi)).toBe(true);
      expect(result.bytecode).toBeDefined();
      expect(typeof result.bytecode).toBe('string');
      expect(result.bytecode.startsWith('0x')).toBe(true);
      expect(result.bytecode.length).toBeGreaterThan(2); // More than just '0x'
    });

    it('should return a proper ABI structure for valid contracts', async () => {
      const result = await compileContract(validContract, '0.8.20');
      
      expect(result.abi).toBeDefined();
      expect(Array.isArray(result.abi)).toBe(true);
      
      // Check that ABI contains expected function definitions
      const functionNames = result.abi
        .filter((item: { type?: string }) => item.type === 'function')
        .map((item: { name?: string }) => item.name as string);
        
      expect(functionNames).toContain('set');
      expect(functionNames).toContain('get');
    });

    it('should handle syntax errors properly', async () => {
      await expect(compileContract(invalidContract, '0.8.20')).rejects.toThrow(CompilationError);
      
      try {
        await compileContract(invalidContract, '0.8.20');
      } catch (error) {
        expect(error).toBeInstanceOf(CompilationError);
        if (error instanceof CompilationError) {
          expect(error.errors).toBeDefined();
          expect(Array.isArray(error.errors)).toBe(true);
          expect(error.errors.length).toBeGreaterThan(0);
          
          // Check that errors have proper structure
          const firstError = error.errors[0];
          expect(firstError.severity).toBe('error');
          expect(typeof firstError.message).toBe('string');
          expect(typeof firstError.formattedMessage).toBe('string');
        }
      }
    });

    it('should handle multiple contracts in a single file', async () => {
      const result = await compileContract(multiContract, '0.8.20');
      
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(Array.isArray(result.abi)).toBe(true);
      expect(result.bytecode).toBeDefined();
      expect(typeof result.bytecode).toBe('string');
      expect(result.bytecode.startsWith('0x')).toBe(true);
    });

    it('should handle different Solidity versions', async () => {
      // Test with a different version format
      const result = await compileContract(validContract, '0.8.19');
      
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(result.bytecode).toBeDefined();
      expect(result.bytecode.startsWith('0x')).toBe(true);
    });

    it('should return warnings but still compile if there are only warnings', async () => {
      // Create a contract that might generate warnings but still compiles
      const contractWithWarnings = `
      // SPDX-License-Identifier: MIT
      pragma solidity ^0.8.20;

      contract WarningContract {
          function unusedFunction() public pure returns (uint256) {
              return 42; // This might generate an "unused function" warning
          }
      }
      `;
      
      const result = await compileContract(contractWithWarnings, '0.8.20');
      
      // The contract should still compile successfully
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(result.bytecode).toBeDefined();
      expect(result.bytecode.startsWith('0x')).toBe(true);
      
      // If there are warnings, they should be in the result
      if (result.warnings) {
        expect(Array.isArray(result.warnings)).toBe(true);
      }
    });

    it('should throw CompilationError with proper structure for compilation failures', async () => {
      const invalidCode = 'invalid solidity code';
      
      await expect(compileContract(invalidCode, '0.8.20')).rejects.toThrow(CompilationError);
      
      try {
        await compileContract(invalidCode, '0.8.20');
      } catch (error) {
        expect(error).toBeInstanceOf(CompilationError);
        if (error instanceof CompilationError) {
          expect(error.name).toBe('CompilationError');
          expect(error.errors).toBeDefined();
          expect(Array.isArray(error.errors)).toBe(true);
          expect(error.message).toBe('Compilation failed');
        }
      }
    });

    it('should validate that bytecode starts with 0x prefix', async () => {
      const result = await compileContract(validContract, '0.8.20');
      
      expect(result.bytecode).toBeDefined();
      expect(result.bytecode.startsWith('0x')).toBe(true);
    });

    it('should validate that ABI is a valid JSON array', async () => {
      const result = await compileContract(validContract, '0.8.20');
      
      expect(result.abi).toBeDefined();
      expect(Array.isArray(result.abi)).toBe(true);
      
      // Try to parse the ABI to ensure it's valid JSON
      expect(() => {
        const abiCopy = JSON.stringify(result.abi as unknown[]);
        JSON.parse(abiCopy);
      }).not.toThrow();
    });

    it('should handle empty contract code', async () => {
      await expect(compileContract('', '0.8.20')).rejects.toThrow(CompilationError);
    });

    it('should handle very simple contract', async () => {
      const simpleContract = `
      // SPDX-License-Identifier: MIT
      pragma solidity ^0.8.20;
      
      contract Simple {}
      `;
      
      const result = await compileContract(simpleContract, '0.8.20');
      
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(result.bytecode).toBeDefined();
      expect(result.bytecode.startsWith('0x')).toBe(true);
    });
  });

  describe('performance', () => {
    it('should compile contracts within 5 seconds', async () => {
      const startTime = Date.now();
      
      await compileContract(validContract, '0.8.20');
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Compilation should be under 5 seconds (using 500ms for testing purposes)
      expect(duration).toBeLessThan(5000);
    });

    it('should compile larger contracts efficiently', async () => {
      // Create a larger contract to test performance
      let largeContract = `
      // SPDX-License-Identifier: MIT
      pragma solidity ^0.8.20;
      
      contract LargeContract {
      `;
      
      // Add many functions to make it larger
      for (let i = 0; i < 50; i++) {
        largeContract += `
        function function${i}() public pure returns (uint256) {
            return ${i};
        }
        `;
      }
      
      largeContract += `
      }
      `;
      
      const startTime = Date.now();
      
      const result = await compileContract(largeContract, '0.8.20');
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should still compile within 5 seconds
      expect(duration).toBeLessThan(5000);
      expect(result).toBeDefined();
      expect(result.abi).toBeDefined();
      expect(result.bytecode).toBeDefined();
      expect(result.bytecode.startsWith('0x')).toBe(true);
    });
  });
});