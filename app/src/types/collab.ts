// Cardano Collab Types

export interface Collaborator {
  name: string;
  address: string;
  allocation: number; // Internal format (0-10000)
}

export interface CollabDatum {
  collaborators: Collaborator[];
  allocation_finalized: boolean;
}

export interface CollabFormCollaborator {
  name: string;
  address: string;
  allocation: string; // String format for form inputs
}

export interface TransactionResult {
  success: boolean;
  error?: string;
  unsignedTx?: string;
  collabId?: string;
  datum?: CollabDatum;
  amount?: string;
  payouts?: Payout[];
  txHash?: string;
  message?: string;
}

export interface Payout {
  address: string;
  amount: number;
}

export interface FetchResult extends TransactionResult {
  collabId?: string;
}

export interface BlockfrostProvider {
  apiKey: string;
}
