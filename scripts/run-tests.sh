#!/bin/bash

# OMNI-SYNC Comprehensive Test Runner
# Runs 500+ test cases per category and generates Excel reports

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

# Configuration
TESTS_PER_CATEGORY=${TESTS_PER_CATEGORY:-500}
TEST_CATEGORIES=${TEST_CATEGORIES:-"all"}
OUTPUT_DIR=${OUTPUT_DIR:-"./test-reports"}
RUN_E2E=${RUN_E2E:-"false"}
RUN_PERF=${RUN_PERF:-"false"}
RUN_SECURITY=${RUN_SECURITY:-"false"}

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║       OMNI-SYNC Comprehensive Test Suite                     ║"
echo "║       500+ Test Cases Per Category                           ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "Configuration:"
echo "  Tests per category: $TESTS_PER_CATEGORY"
echo "  Categories: $TEST_CATEGORIES"
echo "  Output directory: $OUTPUT_DIR"
echo "  Run E2E: $RUN_E2E"
echo "  Run Performance: $RUN_PERF"
echo "  Run Security: $RUN_SECURITY"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm ci
fi

# Run unit/integration tests
echo "Running unit & integration tests..."
npm run test -- --passWithNoTests 2>&1 | tee test-output.log

# Generate comprehensive test cases and Excel report
echo "Generating comprehensive test cases..."
npx tsx run-all-tests.ts

# Run E2E tests if requested
if [ "$RUN_E2E" = "true" ]; then
    echo "Running E2E tests..."
    
    # Build and start app
    npm run build
    npm run start &
    APP_PID=$!
    
    # Wait for app to start
    sleep 30
    
    # Run Playwright tests
    npx playwright test --config=playwright.config.ts
    
    # Kill app
    kill $APP_PID
fi

# Run performance tests if requested
if [ "$RUN_PERF" = "true" ]; then
    echo "Running performance tests..."
    
    # Build and start app
    npm run build
    npm run start &
    APP_PID=$!
    
    sleep 30
    
    # Run k6
    k6 run performance-tests/load-test.js
    
    kill $APP_PID
fi

# Run security tests if requested
if [ "$RUN_SECURITY" = "true" ]; then
    echo "Running security tests..."
    npm audit --audit-level=high
    
    if [ -n "$SNYK_TOKEN" ]; then
        npx snyk test
    fi
fi

# Generate consolidated report
echo "Generating consolidated report..."
npx tsx scripts/consolidate-reports.ts

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    TEST SUITE COMPLETE                       ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "Reports available in: $OUTPUT_DIR"
ls -la "$OUTPUT_DIR"/*.xlsx 2>/dev/null || echo "No Excel reports found"