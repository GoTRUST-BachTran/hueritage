#!/bin/bash
# Create a HaBaNa user via GoTrue Admin API
# Usage: ./create-user.sh +84969427306 123456 "Bố Boyê" dad
#
# IMPORTANT: Do NOT use SQL INSERT into auth.users — pgcrypto bcrypt
# is NOT compatible with GoTrue's Go bcrypt. Always use this script.

set -euo pipefail

PHONE="${1:?Usage: $0 <phone> <pin> [display_name] [role]}"
PIN="${2:?PIN required (6 digits)}"
DISPLAY_NAME="${3:-}"
ROLE="${4:-mom}"

# Load from .env or environment
SUPABASE_URL="${SUPABASE_URL:-https://lefupijyszfptkitkepa.supabase.co}"
SUPABASE_SERVICE_ROLE_KEY="${SUPABASE_SERVICE_ROLE_KEY:?Set SUPABASE_SERVICE_ROLE_KEY}"

echo "Creating user: $PHONE (role: $ROLE)..."

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${SUPABASE_URL}/auth/v1/admin/users" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -d "{
    \"phone\": \"${PHONE}\",
    \"password\": \"${PIN}\",
    \"phone_confirm\": true,
    \"user_metadata\": {\"display_name\": \"${DISPLAY_NAME}\", \"role\": \"${ROLE}\"},
    \"app_metadata\": {\"provider\": \"phone\", \"providers\": [\"phone\"]}
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" != "200" ]; then
  echo "ERROR (HTTP $HTTP_CODE): $BODY"
  exit 1
fi

USER_ID=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "User created: $USER_ID"

# Create profile with must_change_pin = true
echo "Creating profile..."
curl -s -X POST "${SUPABASE_URL}/rest/v1/profiles" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=minimal" \
  -d "{
    \"id\": \"${USER_ID}\",
    \"display_name\": \"${DISPLAY_NAME}\",
    \"role_label\": \"${ROLE}\",
    \"must_change_pin\": true
  }" > /dev/null

echo "Done! User $PHONE created with PIN $PIN (must change on first login)"
