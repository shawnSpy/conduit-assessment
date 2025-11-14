#!/bin/bash

# Example usage script demonstrating the Ledger API
# Make sure the server is running on localhost:5000 before executing this script

BASE_URL="http://localhost:5000"

echo "=========================================="
echo "Ledger API Example Usage"
echo "=========================================="
echo ""

# 1. Health check
echo "1. Health Check"
echo "GET $BASE_URL/health"
curl -s -X GET "$BASE_URL/health" | json_pp
echo -e "\n"

# 2. Create debit account (e.g., Cash/Asset account)
echo "2. Creating Debit Account (Cash)"
echo "POST $BASE_URL/accounts"
ACCOUNT1_RESPONSE=$(curl -s -X POST "$BASE_URL/accounts" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cash",
    "direction": "debit",
    "balance": 1000
  }')
echo $ACCOUNT1_RESPONSE | json_pp
ACCOUNT1_ID=$(echo $ACCOUNT1_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo -e "\n"

# 3. Create credit account (e.g., Revenue account)
echo "3. Creating Credit Account (Revenue)"
echo "POST $BASE_URL/accounts"
ACCOUNT2_RESPONSE=$(curl -s -X POST "$BASE_URL/accounts" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Revenue",
    "direction": "credit",
    "balance": 0
  }')
echo $ACCOUNT2_RESPONSE | json_pp
ACCOUNT2_ID=$(echo $ACCOUNT2_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo -e "\n"

# 4. Create debit account (e.g., Expenses)
echo "4. Creating Debit Account (Expenses)"
echo "POST $BASE_URL/accounts"
ACCOUNT3_RESPONSE=$(curl -s -X POST "$BASE_URL/accounts" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Expenses",
    "direction": "debit",
    "balance": 0
  }')
echo $ACCOUNT3_RESPONSE | json_pp
ACCOUNT3_ID=$(echo $ACCOUNT3_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo -e "\n"

# 5. Record a sale (debit Cash, credit Revenue)
echo "5. Recording a Sale (Debit Cash +$500, Credit Revenue +$500)"
echo "POST $BASE_URL/transactions"
curl -s -X POST "$BASE_URL/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Sale\",
    \"entries\": [
      {
        \"direction\": \"debit\",
        \"account_id\": \"$ACCOUNT1_ID\",
        \"amount\": 500
      },
      {
        \"direction\": \"credit\",
        \"account_id\": \"$ACCOUNT2_ID\",
        \"amount\": 500
      }
    ]
  }" | json_pp
echo -e "\n"

# 6. Record an expense (debit Expenses, credit Cash)
echo "6. Recording an Expense (Debit Expenses +$200, Credit Cash -$200)"
echo "POST $BASE_URL/transactions"
curl -s -X POST "$BASE_URL/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Office Supplies\",
    \"entries\": [
      {
        \"direction\": \"debit\",
        \"account_id\": \"$ACCOUNT3_ID\",
        \"amount\": 200
      },
      {
        \"direction\": \"credit\",
        \"account_id\": \"$ACCOUNT1_ID\",
        \"amount\": 200
      }
    ]
  }" | json_pp
echo -e "\n"

# 7. Check final balances
echo "7. Final Account Balances"
echo "---"
echo "Cash Account:"
echo "GET $BASE_URL/accounts/$ACCOUNT1_ID"
curl -s -X GET "$BASE_URL/accounts/$ACCOUNT1_ID" | json_pp
echo ""
echo "Expected: 1000 (initial) + 500 (sale) - 200 (expense) = 1300"
echo -e "\n"

echo "Revenue Account:"
echo "GET $BASE_URL/accounts/$ACCOUNT2_ID"
curl -s -X GET "$BASE_URL/accounts/$ACCOUNT2_ID" | json_pp
echo ""
echo "Expected: 0 (initial) + 500 (sale) = 500"
echo -e "\n"

echo "Expenses Account:"
echo "GET $BASE_URL/accounts/$ACCOUNT3_ID"
curl -s -X GET "$BASE_URL/accounts/$ACCOUNT3_ID" | json_pp
echo ""
echo "Expected: 0 (initial) + 200 (expense) = 200"
echo -e "\n"

# 8. Try to create an unbalanced transaction (should fail)
echo "8. Testing Validation - Unbalanced Transaction (should fail)"
echo "POST $BASE_URL/transactions"
curl -s -X POST "$BASE_URL/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Invalid Transaction\",
    \"entries\": [
      {
        \"direction\": \"debit\",
        \"account_id\": \"$ACCOUNT1_ID\",
        \"amount\": 100
      },
      {
        \"direction\": \"credit\",
        \"account_id\": \"$ACCOUNT2_ID\",
        \"amount\": 200
      }
    ]
  }" | json_pp
echo -e "\n"

echo "=========================================="
echo "Example completed!"
echo "=========================================="

