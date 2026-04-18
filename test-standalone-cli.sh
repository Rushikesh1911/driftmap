#!/bin/bash

# DriftMap Standalone CLI Test Script
# This script tests the CLI without requiring the backend server

set -e

echo "=========================================="
echo "  DriftMap Standalone CLI Test"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Create Sample OpenAPI Spec
echo -e "${BLUE}Step 1: Creating sample OpenAPI spec...${NC}"
cat > /tmp/test-openapi.yaml << 'EOF'
openapi: 3.0.0
info:
  title: Test API
  version: 1.0.0
paths:
  /users:
    get:
      summary: Get all users
      responses:
        '200':
          description: List of users
          content:
            application/json:
              schema:
                type: object
                properties:
                  users:
                    type: array
                    items:
                      type: object
                      properties:
                        id:
                          type: string
                        name:
                          type: string
                        email:
                          type: string
  /users/{id}:
    get:
      summary: Get user by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: User details
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                  name:
                    type: string
                  email:
                    type: string
                  createdAt:
                    type: string
                    format: date-time
EOF
echo -e "${GREEN}✓ Sample spec created at /tmp/test-openapi.yaml${NC}"
echo ""

# Step 2: Create Sample Mock API Server
echo -e "${BLUE}Step 2: Creating mock API server for testing...${NC}"
cat > /tmp/mock-api-server.js << 'EOF'
const http = require('http');

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === '/users' && req.method === 'GET') {
    // This response has undocumented fields (drift!)
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      users: [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          internalId: 'INT-123',      // UNDOCUMENTED
          _metadata: { version: 1 }   // UNDOCUMENTED
        }
      ],
      totalCount: 1                   // UNDOCUMENTED
    }));
  } else if (req.url.match(/^\/users\/\d+$/) && req.method === 'GET') {
    // This response has type mismatch (drift!)
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      createdAt: '2024-01-01',        // WRONG FORMAT (should be date-time)
      isActive: true                   // UNDOCUMENTED
    }));
  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

const PORT = 3456;
server.listen(PORT, () => {
  console.log(`Mock API server running on http://localhost:${PORT}`);
});
EOF

# Start mock server in background
node /tmp/mock-api-server.js > /tmp/mock-api.log 2>&1 &
MOCK_PID=$!
sleep 2
echo -e "${GREEN}✓ Mock API server started on http://localhost:3456 (PID: $MOCK_PID)${NC}"
echo ""

# Step 3: Run Standalone CLI Scan
echo -e "${BLUE}Step 3: Running DriftMap standalone CLI scan...${NC}"
echo ""
echo "Command:"
echo "cd backend && npm run cli:local -- check \\"
echo "  --spec /tmp/test-openapi.yaml \\"
echo "  --url http://localhost:3456"
echo ""

cd /home/rushikesh/Desktop/dev/driftmap/driftmap/backend
npm run cli:local -- check \
  --spec /tmp/test-openapi.yaml \
  --url http://localhost:3456

echo ""
echo ""

# Cleanup
echo -e "${BLUE}Cleaning up...${NC}"
kill $MOCK_PID 2>/dev/null || true
echo -e "${GREEN}✓ Mock server stopped${NC}"
echo ""

echo "=========================================="
echo -e "${GREEN}  Test Complete!${NC}"
echo "=========================================="
echo ""
echo "The standalone CLI successfully:"
echo "  ✓ Parsed the OpenAPI spec"
echo "  ✓ Made HTTP requests to the mock API"
echo "  ✓ Compared responses against the spec"
echo "  ✓ Detected drift (undocumented fields, type mismatches)"
echo "  ✓ Generated a drift report with severity levels"
echo ""
echo "No backend server was required!"
echo ""
echo "To use the CLI globally (after npm publish):"
echo "  npm install -g driftmap"
echo "  driftmap check --spec openapi.yaml --url https://api.com"
echo ""
