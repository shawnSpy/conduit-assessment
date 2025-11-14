/**
 * Base error class for ledger-specific errors
 * Includes statusCode for proper HTTP response handling
 */
export class LedgerError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error thrown when a resource is not found (404)
 * Use this for missing accounts, transactions, or other resources
 */
export class NotFoundError extends LedgerError {
  constructor(message: string, public resourceType?: string, public resourceId?: string) {
    super(message, 404);
  }
}

/**
 * Error thrown when a transaction doesn't balance
 */
export class UnbalancedTransactionError extends LedgerError {
  constructor(message: string = 'Transaction entries must balance (total debits must equal total credits)') {
    super(message, 400);
  }
}

/**
 * Error thrown for validation failures
 */
export class ValidationError extends LedgerError {
  constructor(message: string) {
    super(message, 400);
  }
}

