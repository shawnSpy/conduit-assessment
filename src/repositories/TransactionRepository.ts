import { Transaction } from '../models/types';

/**
 * In-memory repository for Transaction entities
 */
export class TransactionRepository {
  private transactions: Map<string, Transaction> = new Map();

  /**
   * Create a new transaction
   */
  create(transaction: Transaction): Transaction {
    this.transactions.set(transaction.id, transaction);
    return transaction;
  }

  /**
   * Find a transaction by ID
   */
  findById(id: string): Transaction | undefined {
    return this.transactions.get(id);
  }

  /**
   * Get all transactions
   */
  findAll(): Transaction[] {
    return Array.from(this.transactions.values());
  }

  /**
   * Clear all transactions (useful for testing)
   */
  clear(): void {
    this.transactions.clear();
  }
}

