import { Request, Response, NextFunction } from 'express';
import { TransactionService } from '../services/TransactionService';
import { CreateTransactionRequest } from '../models/types';
import { ValidationError, NotFoundError } from '../errors/LedgerError';

/**
 * Controller for Transaction endpoints
 */
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  /**
   * POST /transactions - Create a new transaction
   */
  createTransaction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const request: CreateTransactionRequest = req.body;
      
      // Validate request body exists
      if (!request || typeof request !== 'object') {
        throw new ValidationError('Request body must be a valid JSON object');
      }

      // Validate optional fields if provided
      if (request.name !== undefined && typeof request.name !== 'string') {
        throw new ValidationError('Field "name" must be a string');
      }

      if (request.name !== undefined && request.name.trim().length === 0) {
        throw new ValidationError('Field "name" cannot be empty');
      }

      if (request.id !== undefined && typeof request.id !== 'string') {
        throw new ValidationError('Field "id" must be a string');
      }

      if (request.id !== undefined && request.id.trim().length === 0) {
        throw new ValidationError('Field "id" cannot be empty');
      }

      // Validate required field: entries
      if (!request.entries) {
        throw new ValidationError('Field "entries" is required');
      }

      if (!Array.isArray(request.entries)) {
        throw new ValidationError('Field "entries" must be an array');
      }

      if (request.entries.length === 0) {
        throw new ValidationError('Transaction must have at least one entry');
      }

      // Validate each entry
      request.entries.forEach((entry, index) => {
        if (!entry || typeof entry !== 'object') {
          throw new ValidationError(`Entry at index ${index} must be a valid object`);
        }

        // Validate required fields
        if (!entry.direction) {
          throw new ValidationError(`Entry at index ${index}: field "direction" is required`);
        }

        if (typeof entry.direction !== 'string') {
          throw new ValidationError(`Entry at index ${index}: field "direction" must be a string`);
        }

        if (entry.direction !== 'debit' && entry.direction !== 'credit') {
          throw new ValidationError(
            `Entry at index ${index}: invalid direction "${entry.direction}". Must be "debit" or "credit"`
          );
        }

        if (entry.amount === undefined || entry.amount === null) {
          throw new ValidationError(`Entry at index ${index}: field "amount" is required`);
        }

        if (typeof entry.amount !== 'number') {
          throw new ValidationError(`Entry at index ${index}: field "amount" must be a number`);
        }

        if (!Number.isFinite(entry.amount)) {
          throw new ValidationError(`Entry at index ${index}: field "amount" must be a finite number`);
        }

        if (entry.amount <= 0) {
          throw new ValidationError(
            `Entry at index ${index}: amount must be positive. Got: ${entry.amount}`
          );
        }

        if (!entry.account_id) {
          throw new ValidationError(`Entry at index ${index}: field "account_id" is required`);
        }

        if (typeof entry.account_id !== 'string') {
          throw new ValidationError(`Entry at index ${index}: field "account_id" must be a string`);
        }

        if (entry.account_id.trim().length === 0) {
          throw new ValidationError(`Entry at index ${index}: field "account_id" cannot be empty`);
        }

        // Validate optional entry id if provided
        if (entry.id !== undefined && typeof entry.id !== 'string') {
          throw new ValidationError(`Entry at index ${index}: field "id" must be a string`);
        }

        if (entry.id !== undefined && entry.id.trim().length === 0) {
          throw new ValidationError(`Entry at index ${index}: field "id" cannot be empty`);
        }
      });

      const transaction = this.transactionService.createTransaction(request);
      res.status(201).json(transaction);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /transactions/:id - Get a transaction by ID
   */
  getTransaction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      // Validate id parameter
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new ValidationError('Transaction ID must be a non-empty string');
      }

      const transaction = this.transactionService.getTransactionById(id);
      if (!transaction) {
        throw new NotFoundError(`Transaction with id ${id} not found`, 'Transaction', id);
      }
      res.status(200).json(transaction);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /transactions - Get all transactions
   */
  getAllTransactions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const transactions = this.transactionService.getAllTransactions();
      res.status(200).json(transactions);
    } catch (error) {
      next(error);
    }
  };
}

