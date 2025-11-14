# Ledger API - Double-Entry Accounting System

A TypeScript/Node.js implementation of a double-entry accounting ledger system with a REST API.

## Overview

This project implements a complete double-entry accounting system where:
- Every transaction consists of balanced entries (debits must equal credits)
- Accounts have directions (debit or credit)
- Account balances are updated according to double-entry accounting rules
- All data is stored in-memory (no database required)

## Architecture

The project follows a layered architecture with clear separation of concerns:

```
src/
├── models/          # Data types and interfaces
├── repositories/    # In-memory data storage
├── services/        # Business logic layer
├── controllers/     # HTTP request handlers
├── routes/          # API route definitions
├── middleware/      # Express middleware (error handling, logging)
├── errors/          # Custom error classes
├── app.ts           # Express app configuration
└── server.ts        # Server entry point
```

### Key Components

- **Models**: TypeScript interfaces for Account, Transaction, and Entry
- **Repositories**: In-memory storage using Maps for O(1) lookups
- **Services**: Business logic implementing double-entry accounting rules
- **Controllers**: Handle HTTP requests and responses
- **Middleware**: Error handling and request logging

## Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript project:
```bash
npm run build
```

## Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The server will start on `http://localhost:5000` by default.

## API Endpoints

### Create Account
**POST** `/accounts`

Create a new account with an optional initial balance.

**Request Body:**
```json
{
  "id": "71cde2aa-b9bc-496a-a6f1-34964d05e6fd",  // optional, will be generated if not provided
  "name": "Checking Account",                     // optional
  "direction": "debit",                           // required: "debit" or "credit"
  "balance": 1000                                 // optional, defaults to 0
}
```

**Response (201 Created):**
```json
{
  "id": "71cde2aa-b9bc-496a-a6f1-34964d05e6fd",
  "name": "Checking Account",
  "direction": "debit",
  "balance": 1000
}
```

**Example:**
```bash
curl --request POST \
     --url http://localhost:5000/accounts \
     --header 'Content-Type: application/json' \
     --data '{
       "name": "Checking Account",
       "direction": "debit",
       "balance": 1000
     }'
```

### Get Account
**GET** `/accounts/:id`

Retrieve an account by its ID.

**Response (200 OK):**
```json
{
  "id": "71cde2aa-b9bc-496a-a6f1-34964d05e6fd",
  "name": "Checking Account",
  "direction": "debit",
  "balance": 1000
}
```

**Example:**
```bash
curl --request GET \
     --url http://localhost:5000/accounts/71cde2aa-b9bc-496a-a6f1-34964d05e6fd
```

### Create Transaction
**POST** `/transactions`

Create a new transaction with balanced entries. The sum of debits must equal the sum of credits.

**Request Body:**
```json
{
  "id": "3256dc3c-7b18-4a21-95c6-146747cf2971",  // optional
  "name": "Transfer funds",                       // optional
  "entries": [
    {
      "direction": "debit",
      "account_id": "fa967ec9-5be2-4c26-a874-7eeeabfc6da8",
      "amount": 100
    },
    {
      "direction": "credit",
      "account_id": "dbf17d00-8701-4c4e-9fc5-6ae33c324309",
      "amount": 100
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "id": "3256dc3c-7b18-4a21-95c6-146747cf2971",
  "name": "Transfer funds",
  "entries": [
    {
      "id": "9f694f8c-9c4c-44cf-9ca9-0cb1a318f0a7",
      "direction": "debit",
      "account_id": "fa967ec9-5be2-4c26-a874-7eeeabfc6da8",
      "amount": 100
    },
    {
      "id": "a5c1b7f0-e52e-4ab6-8f31-c380c2223efa",
      "direction": "credit",
      "account_id": "dbf17d00-8701-4c4e-9fc5-6ae33c324309",
      "amount": 100
    }
  ]
}
```

**Example:**
```bash
curl --request POST \
     --url http://localhost:5000/transactions \
     --header 'Content-Type: application/json' \
     --data '{
       "name": "Transfer funds",
       "entries": [
         {
           "direction": "debit",
           "account_id": "fa967ec9-5be2-4c26-a874-7eeeabfc6da8",
           "amount": 100
         },
         {
           "direction": "credit",
           "account_id": "dbf17d00-8701-4c4e-9fc5-6ae33c324309",
           "amount": 100
         }
       ]
     }'
```

### Get Transaction
**GET** `/transactions/:id`

Retrieve a transaction by its ID.

**Example:**
```bash
curl --request GET \
     --url http://localhost:5000/transactions/3256dc3c-7b18-4a21-95c6-146747cf2971
```

### Health Check
**GET** `/health`

Check if the server is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Double-Entry Accounting Rules

### Balance Calculation

When an entry is applied to an account, the balance is updated based on the relationship between the account's direction and the entry's direction:

| Account Direction | Entry Direction | Effect on Balance |
|-------------------|----------------|-------------------|
| debit             | debit          | Add amount        |
| credit            | credit         | Add amount        |
| debit             | credit         | Subtract amount   |
| credit            | debit          | Subtract amount   |

**Rule**: Same directions add, different directions subtract.

### Examples

#### Example 1: Basic Transfer
Transfer $100 from a debit account to a credit account:

```bash
# Create two accounts
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{"name": "Cash", "direction": "debit", "balance": 500}'
# Response: {"id": "account-1", "name": "Cash", "direction": "debit", "balance": 500}

curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{"name": "Revenue", "direction": "credit"}'
# Response: {"id": "account-2", "name": "Revenue", "direction": "credit", "balance": 0}

# Create transaction
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Record sale",
    "entries": [
      {"direction": "debit", "account_id": "account-1", "amount": 100},
      {"direction": "credit", "account_id": "account-2", "amount": 100}
    ]
  }'

# Check balances
curl http://localhost:5000/accounts/account-1
# Response: {"id": "account-1", "name": "Cash", "direction": "debit", "balance": 600}

curl http://localhost:5000/accounts/account-2
# Response: {"id": "account-2", "name": "Revenue", "direction": "credit", "balance": 100}
```

#### Example 2: Understanding the Rules

| Starting Balance | Account Direction | Entry Direction | Entry Amount | Ending Balance | Explanation |
|------------------|-------------------|-----------------|--------------|----------------|-------------|
| 0                | debit             | debit           | 100          | 100            | Same direction: add |
| 0                | credit            | credit          | 100          | 100            | Same direction: add |
| 100              | debit             | credit          | 100          | 0              | Different direction: subtract |
| 100              | credit            | debit           | 100          | 0              | Different direction: subtract |

## Validation & Error Handling

The API performs comprehensive validation:

- **Transaction Balance**: Debits must equal credits
- **Direction Validation**: Must be "debit" or "credit"
- **Amount Validation**: Must be positive
- **Account Existence**: All referenced accounts must exist
- **Entry Requirements**: Transactions must have at least one entry

**Error Response Format:**
```json
{
  "error": "Error message",
  "type": "ErrorType"
}
```

**Common Errors:**
- `400 Bad Request`: Validation errors, unbalanced transactions
- `404 Not Found`: Account or transaction not found
- `500 Internal Server Error`: Unexpected errors

## Project Structure Details

### Type Safety
The entire codebase uses TypeScript with strict mode enabled for maximum type safety.

### Dependency Injection
Services receive their dependencies through constructor injection, making the code testable and modular.

### Error Handling
Custom error classes (`LedgerError`, `NotFoundError`, `ValidationError`, `UnbalancedTransactionError`) provide clear error semantics.

### Separation of Concerns
- **Repositories**: Handle data persistence
- **Services**: Implement business rules
- **Controllers**: Handle HTTP concerns
- **Routes**: Define API structure

## Development

### TypeScript Configuration
The project uses strict TypeScript settings:
- Strict null checks
- No implicit any
- Unused locals/parameters detection
- No implicit returns

### Code Style
- Clear naming conventions
- Comprehensive JSDoc comments
- Single responsibility principle
- Interface-based design

## Future Enhancements

Potential improvements for production use:
- Persistent database storage (PostgreSQL, MongoDB)
- Transaction rollback/reversal support
- Audit trail and transaction history
- Account balance history
- Multi-currency support
- Authentication and authorization
- Rate limiting
- Comprehensive test suite (unit, integration, e2e)
- API documentation (Swagger/OpenAPI)
- Logging framework (Winston, Pino)
- Input sanitization and security hardening

## License

MIT

## Contact

For questions about this implementation, please refer to the challenge documentation or contact the development team.

