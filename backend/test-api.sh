#!/bin/bash
# Arc Reactor Companion - Complete Demo Script
# Tests all backend endpoints

BASE_URL="http://localhost:3001"
USER_ID="demo-user-$(date +%s)"

echo "🧪 Arc Reactor Companion - API Test Suite"
echo "=========================================="
echo ""
echo "Base URL: $BASE_URL"
echo "User ID: $USER_ID"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local description=$4

  echo -e "${YELLOW}Testing: $description${NC}"
  
  if [ -z "$data" ]; then
    response=$(curl -s -X "$method" \
      -H "Content-Type: application/json" \
      -H "X-User-ID: $USER_ID" \
      "$BASE_URL$endpoint")
  else
    response=$(curl -s -X "$method" \
      -H "Content-Type: application/json" \
      -H "X-User-ID: $USER_ID" \
      -d "$data" \
      "$BASE_URL$endpoint")
  fi
  
  echo "$response" | jq '.' 2>/dev/null || echo "$response"
  echo ""
}

# 1. Health Check
echo -e "${GREEN}=== Health & Info ===${NC}"
test_endpoint "GET" "/" "" "API Info"
test_endpoint "GET" "/health" "" "Health Check"
echo ""

# 2. Chat Endpoints
echo -e "${GREEN}=== Chat Endpoints ===${NC}"

# Start conversation
CONV_DATA='{"userId":"'$USER_ID'"}'
CONV_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "X-User-ID: $USER_ID" \
  -d "$CONV_DATA" \
  "$BASE_URL/api/chat/start")

CONV_ID=$(echo "$CONV_RESPONSE" | jq -r '.conversationId' 2>/dev/null)
echo -e "${YELLOW}Testing: Start Conversation${NC}"
echo "$CONV_RESPONSE" | jq '.'
echo ""

if [ -z "$CONV_ID" ] || [ "$CONV_ID" = "null" ]; then
  echo -e "${RED}Failed to get conversation ID. Skipping further chat tests.${NC}"
else
  # Send message
  MSG_DATA='{"conversationId":"'$CONV_ID'","message":"What is React?","contextType":"learning"}'
  test_endpoint "POST" "/api/chat/message" "$MSG_DATA" "Send Message"

  # Get history
  test_endpoint "GET" "/api/chat/$CONV_ID/history" "" "Get Conversation History"

  # Update context
  CTX_DATA='{"projectPath":"/home/user/project","language":"typescript","currentFile":"main.ts"}'
  test_endpoint "POST" "/api/chat/$CONV_ID/context" "$CTX_DATA" "Update Context"
fi

echo ""

# 3. Developer Context Endpoints
echo -e "${GREEN}=== Developer Context ===${NC}"

# Update context
DEV_CTX='{"projectType":"web","language":"typescript","frameworks":["react","express"],"currentTask":"Building auth"}'
test_endpoint "POST" "/api/developer/context" "$DEV_CTX" "Update Developer Context"

# Get context
test_endpoint "GET" "/api/developer/context" "" "Get Developer Context"

# Record error
ERROR_DATA='{"type":"TypeError","message":"Cannot read property map of undefined","file":"utils.ts","line":42}'
test_endpoint "POST" "/api/developer/error" "$ERROR_DATA" "Record Error"

# Store code snippet
SNIPPET_DATA='{"language":"typescript","code":"const handler = () => { };","filename":"handler.ts","line":10}'
test_endpoint "POST" "/api/developer/code-snippet" "$SNIPPET_DATA" "Store Code Snippet"

# Search
test_endpoint "GET" "/api/developer/search?query=error%20handling" "" "Search Context"

# Frameworks detection
FRAMEWORKS_DATA='{"imports":["react","react-dom","@angular/core"]}'
test_endpoint "POST" "/api/developer/frameworks" "$FRAMEWORKS_DATA" "Detect Frameworks"

# Project type detection
PROJECT_DATA='{"pythonFiles":5,"jsFiles":15,"goFiles":0}'
test_endpoint "POST" "/api/developer/project-type" "$PROJECT_DATA" "Detect Project Type"

echo ""

# 4. Voice Endpoints
echo -e "${GREEN}=== Voice Endpoints ===${NC}"

# Get system prompt
test_endpoint "GET" "/api/voice/system-prompt?userId=$USER_ID" "" "Get Voice System Prompt"

# Create assistant (optional, requires valid keys)
ASSISTANT_DATA='{"name":"Developer Assistant","systemPrompt":"You are a helpful assistant"}'
test_endpoint "POST" "/api/voice/assistant" "$ASSISTANT_DATA" "Create Voice Assistant (may fail without Vapi key)"

echo ""

# 5. Statistics
echo -e "${GREEN}=== Statistics ===${NC}"
test_endpoint "GET" "/api/stats" "" "Get Backend Statistics"

echo ""
echo -e "${GREEN}✅ Test suite completed!${NC}"
echo ""
echo "Notes:"
echo "- Some endpoints may fail if API keys are not configured"
echo "- Voice endpoints require valid Vapi credentials"
echo "- Message response quality depends on LLM configuration"
echo ""
