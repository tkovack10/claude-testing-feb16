#!/bin/bash
# ==========================================
#   Pull Open Jobs from AccuLynx
#   USA Roof Masters
# ==========================================

API_KEY="MzcwYmZhM2MtYWZkMi00Yjg4LTkzY2UtMzUyYzA4ZWE4OGFkYTBhNmM2ZDYtOTIxZi00ODRlLWI5MDItNDczOGZiNTU2ODk5"
BASE_URL="https://api.acculynx.com/api/v2"

echo "=========================================="
echo "  Pulling Open Jobs from AccuLynx"
echo "  USA Roof Masters"
echo "=========================================="
echo ""

# Fetch jobs
echo "Fetching jobs..."
RESPONSE=$(curl -s -w "\n%{http_code}" \
  "${BASE_URL}/jobs" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Accept: application/json")

HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -ne 200 ]; then
  echo "Error: API returned HTTP $HTTP_CODE"
  echo "$BODY"
  exit 1
fi

# Save raw JSON
echo "$BODY" > acculynx-jobs.json
echo "Raw JSON saved to acculynx-jobs.json"
echo ""

# Pretty print if jq is available
if command -v jq &> /dev/null; then
  TOTAL=$(echo "$BODY" | jq '.results | length // 0' 2>/dev/null || echo "$BODY" | jq 'length // 0' 2>/dev/null)
  echo "Total jobs returned: $TOTAL"
  echo ""
  echo "=========================================="
  echo "  Open Jobs Summary"
  echo "=========================================="

  # Try to parse common AccuLynx job fields
  echo "$BODY" | jq -r '
    (.results // .)[] |
    "Job #\(.jobNumber // .id // "N/A") | \(.customerName // .contactName // .contact.firstName // "N/A") | \(.streetAddress // .location.address // .address // "N/A") | Status: \(.currentMilestone // .milestone // .status // "N/A")"
  ' 2>/dev/null || echo "$BODY" | jq '.' 2>/dev/null
else
  echo "Install jq for formatted output: brew install jq"
  echo ""
  echo "Raw response:"
  echo "$BODY"
fi

echo ""
echo "=========================================="
echo "  Done! Results saved to acculynx-jobs.json"
echo "=========================================="
