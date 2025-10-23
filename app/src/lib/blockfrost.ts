import { BlockfrostProvider } from '../types/collab';

// Mock Blockfrost provider for UI demonstration
export const getBlockfrostProvider = (): BlockfrostProvider => {
  const apiKey = process.env.NEXT_PUBLIC_BLOCKFROST_API_KEY_PREPROD;
  if (!apiKey) {
    throw new Error('Blockfrost API key not found');
  }
  return { apiKey }; // Mock provider
};

export const NETWORK = 'preprod';
export const ALLOCATION_DENOMINATOR = 10000;
