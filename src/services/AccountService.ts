import { v4 as uuidv4 } from 'uuid';
import { Account, CreateAccountRequest, Direction } from '../models/types';
import { AccountRepository } from '../repositories/AccountRepository';
import { NotFoundError, ValidationError } from '../errors/LedgerError';

/**
 * Service layer for Account business logic
 */
export class AccountService {
  constructor(private accountRepository: AccountRepository) {}

  /**
   * Create a new account
   */
  createAccount(request: CreateAccountRequest): Account {
    this.validateDirection(request.direction);

    const account: Account = {
      id: request.id || uuidv4(),
      name: request.name,
      balance: request.balance || 0,
      direction: request.direction,
    };

    return this.accountRepository.create(account);
  }

  /**
   * Get an account by ID
   */
  getAccountById(id: string): Account {
    const account = this.accountRepository.findById(id);
    if (!account) {
      throw new NotFoundError(`Account with id ${id} not found`, 'Account', id);
    }
    return account;
  }

  /**
   * Update an account's balance
   * This is called internally when applying entries
   */
  updateAccountBalance(accountId: string, newBalance: number): Account {
    const account = this.getAccountById(accountId);
    account.balance = newBalance;
    return this.accountRepository.update(account);
  }

  /**
   * Apply an entry to an account
   * Balance calculation rule:
   * - If account direction == entry direction: add amount
   * - If account direction != entry direction: subtract amount
   */
  applyEntry(accountId: string, entryDirection: Direction, entryAmount: number): Account {
    const account = this.getAccountById(accountId);
    
    let newBalance: number;
    if (account.direction === entryDirection) {
      // Same direction: add
      newBalance = account.balance + entryAmount;
    } else {
      // Different direction: subtract
      newBalance = account.balance - entryAmount;
    }

    return this.updateAccountBalance(accountId, newBalance);
  }

  /**
   * Validate direction value
   */
  private validateDirection(direction: string): void {
    if (direction !== 'debit' && direction !== 'credit') {
      throw new ValidationError(`Invalid direction: ${direction}. Must be 'debit' or 'credit'`);
    }
  }

  /**
   * Get all accounts
   */
  getAllAccounts(): Account[] {
    return this.accountRepository.findAll();
  }
}

