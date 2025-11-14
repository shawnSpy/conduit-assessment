import { v4 as uuidv4 } from 'uuid';
import { Transaction, Entry, CreateTransactionRequest } from '../models/types';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { AccountService } from './AccountService';
import { UnbalancedTransactionError, ValidationError } from '../errors/LedgerError';

/**
 * Service layer for Transaction business logic
 */
export class TransactionService {
  constructor(
    private transactionRepository: TransactionRepository,
    private accountService: AccountService
  ) {}

  /**
   * Create and apply a new transaction
   */
  createTransaction(request: CreateTransactionRequest): Transaction {
    // Validate entries exist
    if (!request.entries || request.entries.length === 0) {
      throw new ValidationError('Transaction must have at least one entry');
    }

    // Create entries with IDs
    const entries: Entry[] = request.entries.map((entryReq) => ({
      id: entryReq.id || uuidv4(),
      direction: entryReq.direction,
      amount: entryReq.amount,
      account_id: entryReq.account_id,
    }));

    // Validate all entries
    this.validateEntries(entries);

    // Validate that transaction balances
    this.validateTransactionBalance(entries);

    // Verify all accounts exist before applying
    entries.forEach((entry) => {
      this.accountService.getAccountById(entry.account_id);
    });

    // Create transaction
    const transaction: Transaction = {
      id: request.id || uuidv4(),
      name: request.name,
      entries,
    };

    // Apply all entries to their respective accounts
    this.applyTransaction(transaction);

    // Save transaction
    return this.transactionRepository.create(transaction);
  }

  /**
   * Get a transaction by ID
   */
  getTransactionById(id: string): Transaction | undefined {
    return this.transactionRepository.findById(id);
  }

  /**
   * Apply a transaction by updating all affected accounts
   */
  private applyTransaction(transaction: Transaction): void {
    transaction.entries.forEach((entry) => {
      this.accountService.applyEntry(entry.account_id, entry.direction, entry.amount);
    });
  }

  /**
   * Validate that the transaction entries balance
   * (total debits must equal total credits)
   */
  private validateTransactionBalance(entries: Entry[]): void {
    let totalDebits = 0;
    let totalCredits = 0;

    entries.forEach((entry) => {
      if (entry.direction === 'debit') {
        totalDebits += entry.amount;
      } else {
        totalCredits += entry.amount;
      }
    });

    // Use a small epsilon for floating point comparison
    const epsilon = 0.001;
    if (Math.abs(totalDebits - totalCredits) > epsilon) {
      throw new UnbalancedTransactionError(
        `Transaction does not balance. Debits: ${totalDebits}, Credits: ${totalCredits}`
      );
    }
  }

  /**
   * Validate individual entries
   */
  private validateEntries(entries: Entry[]): void {
    entries.forEach((entry, index) => {
      // Validate direction
      if (entry.direction !== 'debit' && entry.direction !== 'credit') {
        throw new ValidationError(
          `Invalid direction for entry ${index}: ${entry.direction}. Must be 'debit' or 'credit'`
        );
      }

      // Validate amount is positive
      if (entry.amount <= 0) {
        throw new ValidationError(`Entry ${index} amount must be positive. Got: ${entry.amount}`);
      }

      // Validate account_id exists
      if (!entry.account_id) {
        throw new ValidationError(`Entry ${index} must have an account_id`);
      }
    });
  }

  /**
   * Get all transactions
   */
  getAllTransactions(): Transaction[] {
    return this.transactionRepository.findAll();
  }
}

