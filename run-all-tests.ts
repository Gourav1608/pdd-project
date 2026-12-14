#!/usr/bin/env npx tsx

import { runFullTestSuite } from './src/lib/test-utils/test-runner';

runFullTestSuite()
  .then(reportPath => {
    console.log(`Actual Jest results: ${reportPath}`);
  })
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
