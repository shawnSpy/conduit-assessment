import { Request, Response, NextFunction } from 'express';
import { AccountService } from '../services/AccountService';
import { CreateAccountRequest } from '../models/types';
import { ValidationError } from '../errors/LedgerError';

/**
 * Controller for Account endpoints
 */
export class AccountController {
    constructor(private accountService: AccountService) { }

    /**
     * POST /accounts - Create a new account
     */
    createAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const request: CreateAccountRequest = req.body;
            
            // Validate request body exists
            if (!request || typeof request !== 'object') {
                throw new ValidationError('Request body must be a valid JSON object');
            }

            // Validate required field: direction
            if (!request.direction) {
                throw new ValidationError('Field "direction" is required');
            }

            // Validate direction type
            if (typeof request.direction !== 'string') {
                throw new ValidationError('Field "direction" must be a string');
            }

            // Validate direction value
            if (request.direction !== 'debit' && request.direction !== 'credit') {
                throw new ValidationError(`Invalid direction: "${request.direction}". Must be "debit" or "credit"`);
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

            if (request.balance !== undefined) {
                if (typeof request.balance !== 'number') {
                    throw new ValidationError('Field "balance" must be a number');
                }
                if (!Number.isFinite(request.balance)) {
                    throw new ValidationError('Field "balance" must be a finite number');
                }
            }

            const account = this.accountService.createAccount(request);
            res.status(201).json(account);
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /accounts/:id - Get an account by ID
     */
    getAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { id } = req.params;
            
            // Validate id parameter
            if (!id || typeof id !== 'string' || id.trim().length === 0) {
                throw new ValidationError('Account ID must be a non-empty string');
            }

            const account = this.accountService.getAccountById(id);
            res.status(200).json(account);
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /accounts - Get all accounts
     */
    getAllAccounts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const accounts = this.accountService.getAllAccounts();
            res.status(200).json(accounts);
        } catch (error) {
            next(error);
        }
    };
}

