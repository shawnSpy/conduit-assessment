import { Request, Response, NextFunction } from 'express';
import { LedgerError } from '../errors/LedgerError';

/**
 * Global error handler middleware
 */
export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (error instanceof LedgerError) {
    // Expected errors (client/validation errors) - log cleanly without stack trace
    if (error.statusCode >= 400 && error.statusCode < 500) {
      console.log(`[${error.name}] ${req.method} ${req.path} - ${error.message}`);
    } else {
      // 5xx errors from LedgerError - log with stack trace
      console.error(`[${error.name}] ${req.method} ${req.path}:`, error);
    }
    
    res.status(error.statusCode).json({
      error: error.message,
      type: error.name,
    });
    return;
  }

  // Unexpected errors - log full stack trace for debugging
  console.error(`[UnexpectedError] ${req.method} ${req.path}:`, error);
  
  res.status(500).json({
    error: 'Internal server error',
    message: error.message,
  });
}

