import { Account } from '../models/types';

/**
 * In-memory repository for Account entities
 */
export class AccountRepository {
  private accounts: Map<string, Account> = new Map();

  /**
   * Create a new account
   */
  create(account: Account): Account {
    this.accounts.set(account.id, account);
    return account;
  }

  /**
   * Find an account by ID
   */
  findById(id: string): Account | undefined {
    return this.accounts.get(id);
  }

  /**
   * Update an existing account
   */
  update(account: Account): Account {
    this.accounts.set(account.id, account);
    return account;
  }

  /**
   * Get all accounts
   */
  findAll(): Account[] {
    return Array.from(this.accounts.values());
  }

  /**
   * Delete an account by ID
   */
  delete(id: string): boolean {
    return this.accounts.delete(id);
  }

  /**
   * Clear all accounts (useful for testing)
   */
  clear(): void {
    this.accounts.clear();
  }
}

