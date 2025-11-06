import { format } from 'prettier/standalone';
import parserSolidity from 'prettier-plugin-solidity';

/**
 * Formats Solidity code using prettier-plugin-solidity
 * @param code - The Solidity code to format
 * @returns The formatted Solidity code
 * @throws Error if the code contains invalid syntax
 */
export const formatSolidityCode = async (code: string): Promise<string> => {
  try {
    const formattedCode = await format(code, {
      parser: 'solidity-parse',
      plugins: [parserSolidity],
      printWidth: 100,
      tabWidth: 4,
      useTabs: false,
      singleQuote: true,
    });
    
    return formattedCode;
  } catch (error) {
    // Throw a meaningful error if the syntax is invalid
    if (error instanceof Error) {
      throw new Error(`Invalid Solidity syntax: ${error.message}`);
    }
    throw new Error('Invalid Solidity syntax: Unable to format code due to syntax errors');
  }
};

export const truncateAddress = (address: string): string => {
 if (address.length <= 10) return address;
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};