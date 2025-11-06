import { z } from 'zod';

// Schema for deploying a contract
export const DeployContractSchema = z.object({
  code: z.string().min(1).max(100000),
  chainId: z.literal(80002), // Polygon Amoy testnet
  abi: z.any(),
  bytecode: z.string().regex(/^0x[0-9a-fA-F]*$/), // Must have 0x prefix
  constructorArgs: z.array(z.any()).optional(),
});

// Type inference for deploy contract request
export type DeployContractRequest = z.infer<typeof DeployContractSchema>;

// Schema for playground metadata
export const PlaygroundMetadataSchema = z.object({
  title: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  author: z.string().uuid().optional(),
  tags: z.array(z.string()).max(5).optional(),
});

// Generic validation function
export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Validation error: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
}