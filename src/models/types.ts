/**
 * Direction types for accounts and entries
 */
export type Direction = 'debit' | 'credit';

/**
 * Account represents a financial account in the ledger system
 */
export interface Account {
  id: string;
  name?: string;
  balance: number;
  direction: Direction;
}

/**
 * Entry represents a single ledger entry within a transaction
 */
export interface Entry {
  id: string;
  direction: Direction;
  amount: number;
  account_id: string;
}

/**
 * Transaction represents a complete transaction with balanced entries
 */
export interface Transaction {
  id: string;
  name?: string;
  entries: Entry[];
}

/**
 * Request DTOs (Data Transfer Objects)
 */
export interface CreateAccountRequest {
  id?: string;
  name?: string;
  balance?: number;
  direction: Direction;
}

export interface CreateTransactionRequest {
  id?: string;
  name?: string;
  entries: CreateEntryRequest[];
}

export interface CreateEntryRequest {
  id?: string;
  direction: Direction;
  amount: number;
  account_id: string;
}

