import express, { Application } from 'express';
import { AccountRepository } from './repositories/AccountRepository';
import { TransactionRepository } from './repositories/TransactionRepository';
import { AccountService } from './services/AccountService';
import { TransactionService } from './services/TransactionService';
import { AccountController } from './controllers/AccountController';
import { TransactionController } from './controllers/TransactionController';
import { createAccountRoutes } from './routes/accountRoutes';
import { createTransactionRoutes } from './routes/transactionRoutes';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

/**
 * Create and configure the Express application
 */
export function createApp(): Application {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(requestLogger);

  // Initialize repositories
  const accountRepository = new AccountRepository();
  const transactionRepository = new TransactionRepository();

  // Initialize services
  const accountService = new AccountService(accountRepository);
  const transactionService = new TransactionService(transactionRepository, accountService);

  // Initialize controllers
  const accountController = new AccountController(accountService);
  const transactionController = new TransactionController(transactionService);

  // Register routes
  app.use('/accounts', createAccountRoutes(accountController));
  app.use('/transactions', createTransactionRoutes(transactionController));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Root endpoint
  app.get('/', (req, res) => {
    res.status(200).json({
      message: 'Ledger API',
      version: '1.0.0',
      endpoints: {
        accounts: {
          create: 'POST /accounts',
          get: 'GET /accounts/:id',
          list: 'GET /accounts',
        },
        transactions: {
          create: 'POST /transactions',
          get: 'GET /transactions/:id',
          list: 'GET /transactions',
        },
      },
    });
  });

  // Error handling middleware (must be last)
  app.use(errorHandler);

  return app;
}

