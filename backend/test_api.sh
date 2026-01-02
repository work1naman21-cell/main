#!/bin/bash

BASE_URL="http://localhost:8000"

echo "=== Testing Job Bank API ==="
echo ""

# Test 1: Root endpoint
echo "1. Testing root endpoint..."
curl -s "$BASE_URL/" | python3 -m json.tool
echo ""
echo ""

# Test 2: Login User 1
echo "2. Login as User 1 (john@example.com)..."
RESPONSE1=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}')
echo "$RESPONSE1" | python3 -m json.tool
TOKEN1=$(echo "$RESPONSE1" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")
echo "Token extracted: ${TOKEN1:0:50}..."
echo ""
echo ""

# Test 3: Get User 1 Keywords
echo "3. Get User 1's keywords..."
curl -s -X GET "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN1" | python3 -m json.tool
echo ""
echo ""

# Test 4: Login User 2
echo "4. Login as User 2 (jane@example.com)..."
RESPONSE2=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"password123"}')
echo "$RESPONSE2" | python3 -m json.tool
TOKEN2=$(echo "$RESPONSE2" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")
echo ""
echo ""

# Test 5: Get User 2 Keywords
echo "5. Get User 2's keywords..."
curl -s -X GET "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN2" | python3 -m json.tool
echo ""
echo ""

# Test 6: User 2 creates a keyword that User 1 already has (test shared keyword)
echo "6. User 2 creates keyword 'aiml' (already exists, should reuse)..."
curl -s -X POST "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"aiml"}' | python3 -m json.tool
echo ""
echo ""

# Test 7: Get User 2 Keywords again (should now include aiml)
echo "7. Get User 2's keywords again (should include aiml)..."
curl -s -X GET "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN2" | python3 -m json.tool
echo ""
echo ""

# Test 8: Get User 1's jobs
echo "8. Get User 1's jobs (matching their keywords)..."
curl -s -X GET "$BASE_URL/jobs/my-jobs?page=1&page_size=10" \
  -H "Authorization: Bearer $TOKEN1" | python3 -m json.tool | head -40
echo ""
echo ""

# Test 9: Search jobs
echo "9. Search jobs by keywords (python, javascript)..."
curl -s -X GET "$BASE_URL/jobs/search?keywords=python,javascript&page=1&page_size=10" \
  -H "Authorization: Bearer $TOKEN1" | python3 -m json.tool | head -40
echo ""
echo ""

# Test 10: Update job status
echo "10. Update job status (job_id=7)..."
curl -s -X PUT "$BASE_URL/jobs/7/status" \
  -H "Authorization: Bearer $TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{"status":"applied"}' | python3 -m json.tool
echo ""
echo ""

# Test 11: User 1 deletes a keyword
echo "11. User 1 deletes keyword 'aiml'..."
curl -s -X DELETE "$BASE_URL/keywords/9" \
  -H "Authorization: Bearer $TOKEN1" -w "\nHTTP Status: %{http_code}\n"
echo ""
echo ""

# Test 12: Verify User 1's keywords (aiml should be gone)
echo "12. Get User 1's keywords (aiml should be removed)..."
curl -s -X GET "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN1" | python3 -m json.tool
echo ""
echo ""

# Test 13: Verify User 2 still has aiml
echo "13. Get User 2's keywords (aiml should still be there)..."
curl -s -X GET "$BASE_URL/keywords" \
  -H "Authorization: Bearer $TOKEN2" | python3 -m json.tool
echo ""
echo ""

echo "=== Testing Complete ==="

