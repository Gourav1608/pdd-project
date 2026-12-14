#!/usr/bin/env sh
set -eu

# Run only tests that execute real application logic and browser assertions.
npm run type-check
npm run test:all
npm run build
npm run test:e2e
