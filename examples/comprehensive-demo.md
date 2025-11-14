# Comprehensive Demo & Test Scenarios

This document demonstrates various scenarios to test the ledger system.

## Prerequisites
Start the server: `npm run dev`

## Scenario 1: Basic Cash Sale

**Business Case**: A business sells a product for $500 cash.

### Step 1: Create Cash Account (Debit)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cash",
    "direction": "debit",
    "balance": 0
  }'
```

**Expected**: Account created with balance 0
**Save the `id` as `CASH_ID`**

### Step 2: Create Revenue Account (Credit)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Revenue",
    "direction": "credit",
    "balance": 0
  }'
```

**Expected**: Account created with balance 0
**Save the `id` as `REVENUE_ID`**

### Step 3: Record the Sale
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cash Sale",
    "entries": [
      {
        "direction": "debit",
        "account_id": "CASH_ID",
        "amount": 500
      },
      {
        "direction": "credit",
        "account_id": "REVENUE_ID",
        "amount": 500
      }
    ]
  }'
```

**Expected**: 
- Transaction created successfully
- Cash balance: 500 (debit account + debit entry = add)
- Revenue balance: 500 (credit account + credit entry = add)

### Step 4: Verify Balances
```bash
curl http://localhost:5000/accounts/CASH_ID
curl http://localhost:5000/accounts/REVENUE_ID
```

---

## Scenario 2: Business Expense

**Business Case**: Company pays $200 for office supplies with cash.

### Step 1: Create Expenses Account (Debit)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Office Expenses",
    "direction": "debit",
    "balance": 0
  }'
```

**Save the `id` as `EXPENSES_ID`**

### Step 2: Record the Expense
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Office Supplies Purchase",
    "entries": [
      {
        "direction": "debit",
        "account_id": "EXPENSES_ID",
        "amount": 200
      },
      {
        "direction": "credit",
        "account_id": "CASH_ID",
        "amount": 200
      }
    ]
  }'
```

**Expected**:
- Expenses balance: 200 (debit + debit = add)
- Cash balance: 300 (was 500, debit + credit = subtract, 500 - 200 = 300)

---

## Scenario 3: Loan Transaction

**Business Case**: Company takes out a $10,000 loan, cash increases.

### Step 1: Create Loan Payable Account (Credit)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Loan Payable",
    "direction": "credit",
    "balance": 0
  }'
```

**Save the `id` as `LOAN_ID`**

### Step 2: Record the Loan
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bank Loan",
    "entries": [
      {
        "direction": "debit",
        "account_id": "CASH_ID",
        "amount": 10000
      },
      {
        "direction": "credit",
        "account_id": "LOAN_ID",
        "amount": 10000
      }
    ]
  }'
```

**Expected**:
- Cash balance: 10,300 (was 300, + 10,000)
- Loan balance: 10,000 (credit + credit = add)

---

## Scenario 4: Loan Repayment

**Business Case**: Company pays back $1,000 of the loan.

```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Loan Repayment",
    "entries": [
      {
        "direction": "debit",
        "account_id": "LOAN_ID",
        "amount": 1000
      },
      {
        "direction": "credit",
        "account_id": "CASH_ID",
        "amount": 1000
      }
    ]
  }'
```

**Expected**:
- Loan balance: 9,000 (was 10,000, credit + debit = subtract)
- Cash balance: 9,300 (was 10,300, debit + credit = subtract)

---

## Scenario 5: Multi-Entry Transaction

**Business Case**: Purchase equipment for $5,000 with $2,000 cash and $3,000 on credit.

### Step 1: Create Equipment Account (Debit/Asset)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Equipment",
    "direction": "debit",
    "balance": 0
  }'
```

**Save as `EQUIPMENT_ID`**

### Step 2: Create Accounts Payable (Credit/Liability)
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Accounts Payable",
    "direction": "credit",
    "balance": 0
  }'
```

**Save as `AP_ID`**

### Step 3: Record the Purchase
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Equipment Purchase",
    "entries": [
      {
        "direction": "debit",
        "account_id": "EQUIPMENT_ID",
        "amount": 5000
      },
      {
        "direction": "credit",
        "account_id": "CASH_ID",
        "amount": 2000
      },
      {
        "direction": "credit",
        "account_id": "AP_ID",
        "amount": 3000
      }
    ]
  }'
```

**Expected**:
- Equipment: 5,000 (debit + debit = add)
- Cash: 7,300 (was 9,300, - 2,000)
- Accounts Payable: 3,000 (credit + credit = add)
- Total debits (5,000) = Total credits (2,000 + 3,000) ✓

---

## Error Testing Scenarios

### Test 1: Unbalanced Transaction
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Transaction",
    "entries": [
      {
        "direction": "debit",
        "account_id": "CASH_ID",
        "amount": 100
      },
      {
        "direction": "credit",
        "account_id": "REVENUE_ID",
        "amount": 200
      }
    ]
  }'
```

**Expected**: 400 Bad Request - "Transaction does not balance"

### Test 2: Invalid Direction
```bash
curl -X POST http://localhost:5000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Account",
    "direction": "invalid"
  }'
```

**Expected**: 400 Bad Request - "Invalid direction"

### Test 3: Non-existent Account
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Transaction",
    "entries": [
      {
        "direction": "debit",
        "account_id": "non-existent-id",
        "amount": 100
      },
      {
        "direction": "credit",
        "account_id": "REVENUE_ID",
        "amount": 100
      }
    ]
  }'
```

**Expected**: 404 Not Found - "Account with id non-existent-id not found"

### Test 4: Negative Amount
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Transaction",
    "entries": [
      {
        "direction": "debit",
        "account_id": "CASH_ID",
        "amount": -100
      },
      {
        "direction": "credit",
        "account_id": "REVENUE_ID",
        "amount": -100
      }
    ]
  }'
```

**Expected**: 400 Bad Request - "Entry amount must be positive"

### Test 5: Empty Entries
```bash
curl -X POST http://localhost:5000/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Transaction",
    "entries": []
  }'
```

**Expected**: 400 Bad Request - "Transaction must have at least one entry"

---

## Balance Verification Table

After completing Scenarios 1-5, final balances should be:

| Account           | Direction | Balance | Calculation |
|-------------------|-----------|---------|-------------|
| Cash              | debit     | 7,300   | 0 + 500 - 200 + 10,000 - 1,000 - 2,000 |
| Revenue           | credit    | 500     | 0 + 500 |
| Office Expenses   | debit     | 200     | 0 + 200 |
| Loan Payable      | credit    | 9,000   | 0 + 10,000 - 1,000 |
| Equipment         | debit     | 5,000   | 0 + 5,000 |
| Accounts Payable  | credit    | 3,000   | 0 + 3,000 |

**Total Debits**: 7,300 + 200 + 5,000 = 12,500
**Total Credits**: 500 + 9,000 + 3,000 = 12,500
**Balance Check**: ✓ System is balanced

---

## Understanding the Rules

### Rule Summary

**When Account Direction = Entry Direction → ADD**
- Debit account + Debit entry → Increase asset
- Credit account + Credit entry → Increase liability/revenue

**When Account Direction ≠ Entry Direction → SUBTRACT**
- Debit account + Credit entry → Decrease asset
- Credit account + Debit entry → Decrease liability/revenue

### Visual Guide

```
DEBIT ACCOUNT (e.g., Cash, Assets)
├─ Debit Entry  → Balance INCREASES (+)
└─ Credit Entry → Balance DECREASES (-)

CREDIT ACCOUNT (e.g., Revenue, Liabilities)
├─ Credit Entry → Balance INCREASES (+)
└─ Debit Entry  → Balance DECREASES (-)
```

### Real-World Examples

1. **Receive Cash** (Asset increases)
   - Debit: Cash (+)
   - Credit: Revenue (+)

2. **Pay Expense** (Asset decreases)
   - Debit: Expense (+)
   - Credit: Cash (-)

3. **Take Loan** (Asset + Liability increase)
   - Debit: Cash (+)
   - Credit: Loan Payable (+)

4. **Repay Loan** (Asset + Liability decrease)
   - Debit: Loan Payable (-)
   - Credit: Cash (-)

---

## Quick Verification Commands

Get all accounts:
```bash
curl http://localhost:5000/accounts
```

Get all transactions:
```bash
curl http://localhost:5000/transactions
```

Health check:
```bash
curl http://localhost:5000/health
```

