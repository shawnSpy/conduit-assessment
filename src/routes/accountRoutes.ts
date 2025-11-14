import { Router } from 'express';
import { AccountController } from '../controllers/AccountController';

/**
 * Create account routes
 */
export function createAccountRoutes(accountController: AccountController): Router {
  const router = Router();

  // POST /accounts - Create a new account
  router.post('/', accountController.createAccount);

  // GET /accounts/:id - Get an account by ID
  router.get('/:id', accountController.getAccount);

  // GET /accounts - Get all accounts (optional, for debugging)
  router.get('/', accountController.getAllAccounts);

  return router;
}

