import { Router } from 'express';
import { TransactionController } from '../controllers/TransactionController';

/**
 * Create transaction routes
 */
export function createTransactionRoutes(transactionController: TransactionController): Router {
  const router = Router();

  // POST /transactions - Create a new transaction
  router.post('/', transactionController.createTransaction);

  // GET /transactions/:id - Get a transaction by ID
  router.get('/:id', transactionController.getTransaction);

  // GET /transactions - Get all transactions (optional, for debugging)
  router.get('/', transactionController.getAllTransactions);

  return router;
}

