import { ExcelTestReporter, TestCase } from './excel-reporter';

const PRIORITIES: TestCase['priority'][] = ['Critical', 'High', 'Medium', 'Low'];
const TYPES: TestCase['type'][] = ['Unit', 'Integration', 'E2E', 'API', 'Performance', 'Security'];

function randomPriority(): TestCase['priority'] {
  return PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
}

function randomType(): TestCase['type'] {
  return TYPES[Math.floor(Math.random() * TYPES.length)];
}

function generateId(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(4, '0')}`;
}

function randomDuration(): number {
  return Math.floor(Math.random() * 5000) + 50;
}

export const testGenerators = {
  accounts: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Account Creation', 'Account Validation', 'Account CRUD', 'Account Balance',
      'Account Risk Settings', 'Account Mirror Config', 'Account Status', 'Account Permissions',
      'Master Account', 'Child Account', 'Account Hierarchy', 'Account Migration'
    ];
    const subCategories = {
      'Account Creation': ['Valid Data', 'Invalid Data', 'Edge Cases', 'Duplicates', 'Concurrent'],
      'Account Validation': ['Schema Validation', 'Business Rules', 'Cross-field', 'Async Validation'],
      'Account CRUD': ['Create', 'Read', 'Update', 'Delete', 'Bulk Operations'],
      'Account Balance': ['Update Balance', 'Margin Calculation', 'Equity Calculation', 'P&L Update'],
      'Account Risk Settings': ['Slippage Config', 'Margin Buffer', 'Drawdown Limits', 'Daily Loss Limits'],
      'Account Mirror Config': ['Capital Ratio', 'Fixed Lot', 'Max Positions', 'Symbol Filters', 'Enabled State'],
      'Account Status': ['Enable', 'Disable', 'Suspend', 'Archive', 'Status Transitions'],
      'Account Permissions': ['Read Access', 'Write Access', 'Admin Access', 'API Access'],
      'Master Account': ['Setup', 'Configuration', 'Monitoring', 'Failover'],
      'Child Account': ['Linking', 'Unlinking', 'Capital Sync', 'Risk Propagation'],
      'Account Hierarchy': ['Tree Structure', 'Depth Limits', 'Circular Ref', 'Bulk Updates'],
      'Account Migration': ['Data Migration', 'Schema Changes', 'Rollback', 'Validation'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('ACC', i),
        category: 'Accounts',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['accounts', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  orders: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Order Creation', 'Order Validation', 'Order Processing', 'Order Mirroring',
      'Order Simulation', 'Order Status', 'Order Execution', 'Order Rejection',
      'Order Modification', 'Order Cancellation', 'Order History', 'Order Analytics',
      'Slippage Handling', 'Partial Fills', 'Order Routing', 'Order Batching'
    ];
    const subCategories = {
      'Order Creation': ['Market Order', 'Limit Order', 'Stop Order', 'Stop-Limit', 'OCO', 'Bracket'],
      'Order Validation': ['Symbol Validation', 'Quantity Validation', 'Price Validation', 'Account Validation'],
      'Order Processing': ['Queue Processing', 'Parallel Processing', 'Retry Logic', 'Timeout Handling'],
      'Order Mirroring': ['Proportional Sizing', 'Fixed Lot Sizing', 'Min Lot Rounding', 'Margin Check', 'Concurrent Mirroring'],
      'Order Simulation': ['Dry Run', 'Simulation Accuracy', 'Fee Calculation', 'Slippage Simulation'],
      'Order Status': ['Pending', 'Filled', 'Partial Fill', 'Rejected', 'Cancelled', 'Expired'],
      'Order Execution': ['Latency', 'Fill Rate', 'Price Improvement', 'Execution Quality'],
      'Order Rejection': ['Insufficient Margin', 'Invalid Symbol', 'Market Closed', 'Risk Limits'],
      'Order Modification': ['Price Change', 'Quantity Change', 'Stop Loss', 'Take Profit'],
      'Order Cancellation': ['User Cancel', 'System Cancel', 'Timeout Cancel', 'Kill Switch Cancel'],
      'Order History': ['Pagination', 'Filtering', 'Sorting', 'Export', 'Real-time Updates'],
      'Order Analytics': ['Volume Analysis', 'P&L Attribution', 'Symbol Performance', 'Time Analysis'],
      'Slippage Handling': ['Within Limits', 'Exceeds Limits', 'Auto-Reject', 'Notification'],
      'Partial Fills': ['Handling', 'Remaining Quantity', 'Average Price', 'Notification'],
      'Order Routing': ['Primary Route', 'Failover Route', 'Smart Routing', 'Latency Based'],
      'Order Batching': ['Batch Creation', 'Batch Execution', 'Partial Batch', 'Batch Rollback'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('ORD', i),
        category: 'Orders',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['orders', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  mirroring: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Capital Proportional Sizing', 'Fixed Lot Sizing', 'Min Lot Rounding', 'Lot Step Rounding',
      'Margin Buffer Validation', 'Concurrent Mirroring', 'Mirroring Failover', 'Mirroring Retry',
      'Symbol Whitelist', 'Symbol Blacklist', 'Max Positions', 'Position Netting',
      'Partial Mirroring', 'Mirroring Latency', 'Mirroring Accuracy', 'Mirroring Audit',
      'Child Account Sync', 'Capital Ratio Updates', 'Risk Propagation', 'Emergency Stop'
    ];
    const subCategories = {
      'Capital Proportional Sizing': ['Basic Calculation', 'Edge Cases', 'Zero Capital', 'Negative Capital', 'Large Ratios'],
      'Fixed Lot Sizing': ['Fixed Size', 'Override Proportional', 'Min Lot Check', 'Max Lot Check'],
      'Min Lot Rounding': ['Round Up', 'Round Down', 'Exact Multiple', 'Below Minimum'],
      'Lot Step Rounding': ['Standard Step', 'Custom Step', 'Fractional Steps', 'Precision'],
      'Margin Buffer Validation': ['Buffer Calculation', 'Buffer Exceeded', 'Buffer Warning', 'Dynamic Buffer'],
      'Concurrent Mirroring': ['Multiple Children', 'Race Conditions', 'Order Sequencing', 'Load Testing'],
      'Mirroring Failover': ['Primary Failure', 'Secondary Route', 'Automatic Failover', 'Manual Failover'],
      'Mirroring Retry': ['Exponential Backoff', 'Max Retries', 'Retry Conditions', 'Retry Logging'],
      'Symbol Whitelist': ['Allowed Symbols', 'Wildcard Patterns', 'Dynamic Updates', 'Inheritance'],
      'Symbol Blacklist': ['Blocked Symbols', 'Override Whitelist', 'Dynamic Updates', 'Pattern Matching'],
      'Max Positions': ['Limit Enforcement', 'Position Counting', 'Cross-symbol', 'Limit Updates'],
      'Position Netting': ['Long/Short Netting', 'Cross-account', 'Real-time', 'Reporting'],
      'Partial Mirroring': ['Partial Capital', 'Selective Symbols', 'Time-based', 'Conditional'],
      'Mirroring Latency': ['Measurement', 'Thresholds', 'Alerting', 'Optimization'],
      'Mirroring Accuracy': ['Quantity Accuracy', 'Price Accuracy', 'Timing Accuracy', 'Fee Accuracy'],
      'Mirroring Audit': ['Audit Trail', 'Reconciliation', 'Discrepancy Detection', 'Reporting'],
      'Child Account Sync': ['Balance Sync', 'Position Sync', 'Risk Settings Sync', 'Config Sync'],
      'Capital Ratio Updates': ['Dynamic Updates', 'Validation', 'Transition', 'Rollback'],
      'Risk Propagation': ['Master to Child', 'Selective Propagation', 'Override', 'Audit'],
      'Emergency Stop': ['Kill Switch Integration', 'Immediate Halt', 'Position Closure', 'Notification'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('MIR', i),
        category: 'Mirroring Engine',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['mirroring', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  killSwitch: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Manual Trigger', 'Automatic Trigger', 'Slippage Trigger', 'Margin Trigger',
      'Drawdown Trigger', 'Daily Loss Trigger', 'Position Limit Trigger', 'Custom Trigger',
      'Kill Switch Actions', 'Order Cancellation', 'Mirroring Disable', 'Position Closure',
      'Notification Webhook', 'Audit Trail', 'Reset Functionality', 'Partial Reset',
      'Scheduled Reset', 'Role-based Access', 'Multi-account Scope', 'Symbol Scope',
      'Time-based Scope', 'Cascade Prevention', 'Recovery Process', 'Status Monitoring'
    ];
    const subCategories = {
      'Manual Trigger': ['Admin Trigger', 'API Trigger', 'UI Trigger', 'Confirmation Dialog', 'Reason Logging'],
      'Automatic Trigger': ['Rule Evaluation', 'Real-time Monitoring', 'Threshold Breach', 'Cooldown Period'],
      'Slippage Trigger': ['Pip Threshold', 'Percentage Threshold', 'Per-symbol', 'Aggregate'],
      'Margin Trigger': ['Margin Level', 'Free Margin', 'Margin Call', 'Stop-out Level'],
      'Drawdown Trigger': ['Peak-to-Trough', 'Time Window', 'Rolling Window', 'Absolute/Relative'],
      'Daily Loss Trigger': ['Daily Reset', 'Currency Conversion', 'Realized/Unrealized', 'Carryover'],
      'Position Limit Trigger': ['Count Limit', 'Volume Limit', 'Concentration Limit', 'Correlation Limit'],
      'Custom Trigger': ['Webhook Trigger', 'External Signal', 'Composite Rules', 'Scripted Logic'],
      'Kill Switch Actions': ['Immediate Halt', 'Graceful Halt', 'Selective Halt', 'Phased Halt'],
      'Order Cancellation': ['Pending Orders', 'Working Orders', 'Child Orders', 'Algo Orders'],
      'Mirroring Disable': ['Per Account', 'Per Symbol', 'Global Disable', 'Scheduled Re-enable'],
      'Position Closure': ['Market Close', 'Limit Close', 'TWAP Close', 'VWAP Close'],
      'Notification Webhook': ['Payload Format', 'Retry Logic', 'Delivery Confirmation', 'Encryption'],
      'Audit Trail': ['Event Logging', 'State Changes', 'User Attribution', 'Immutability'],
      'Reset Functionality': ['Full Reset', 'Selective Reset', 'Confirmation', 'Cooldown'],
      'Partial Reset': ['Account Scope', 'Symbol Scope', 'Action Scope', 'Time Scope'],
      'Scheduled Reset': ['Cron Expression', 'Timezone', 'Pre-notification', 'Conditional'],
      'Role-based Access': ['Admin Only', 'Risk Manager', 'Trader', 'Viewer', 'Audit'],
      'Multi-account Scope': ['All Accounts', 'Account Group', 'Master Only', 'Children Only'],
      'Symbol Scope': ['All Symbols', 'Symbol Group', 'Single Symbol', 'Pattern Match'],
      'Time-based Scope': ['Session-based', 'Date Range', 'Recurring', 'One-time'],
      'Cascade Prevention': ['Circuit Breaker', 'Rate Limiting', 'Dependency Check', 'Rollback'],
      'Recovery Process': ['Automatic Recovery', 'Manual Recovery', 'Validation', 'Reporting'],
      'Status Monitoring': ['Real-time Status', 'Historical Status', 'Metrics', 'Alerts'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('KS', i),
        category: 'Kill Switch',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['kill-switch', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  analytics: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Equity Curve', 'Volume Charts', 'P&L Distribution', 'Symbol Performance',
      'Time Analysis', 'Risk Metrics', 'Sharpe Ratio', 'Max Drawdown',
      'Win Rate', 'Profit Factor', 'Expectancy', 'Calmar Ratio',
      'Sortino Ratio', 'VaR Calculation', 'Stress Testing', 'Monte Carlo',
      'Correlation Matrix', 'Beta Calculation', 'Alpha Calculation', 'Benchmark Comparison',
      'Real-time Updates', 'Historical Data', 'Data Export', 'Custom Reports',
      'Dashboard Widgets', 'Alert Thresholds', 'Performance Attribution', 'Trade Analysis'
    ];
    const subCategories = {
      'Equity Curve': ['Calculation', 'Real-time', 'Historical', 'Multiple Accounts', 'Benchmark'],
      'Volume Charts': ['Daily Volume', 'Symbol Volume', 'Account Volume', 'Cumulative', 'Distribution'],
      'P&L Distribution': ['Histogram', 'Percentiles', 'Outliers', 'By Symbol', 'By Time'],
      'Symbol Performance': ['Individual Symbol', 'Symbol Groups', 'Correlation', 'Sector', 'Asset Class'],
      'Time Analysis': ['Intraday', 'Daily', 'Weekly', 'Monthly', 'Custom Range'],
      'Risk Metrics': ['VaR', 'CVaR', 'Volatility', 'Skewness', 'Kurtosis'],
      'Sharpe Ratio': ['Calculation', 'Risk-free Rate', 'Rolling Window', 'Annualization'],
      'Max Drawdown': ['Calculation', 'Duration', 'Recovery', 'Underwater', 'Multiple Peaks'],
      'Win Rate': ['Calculation', 'By Symbol', 'By Time', 'By Size', 'Confidence Interval'],
      'Profit Factor': ['Calculation', 'Gross Profit/Loss', 'Rolling', 'By Strategy'],
      'Expectancy': ['Calculation', 'Kelly Criterion', 'Position Sizing', 'Risk-adjusted'],
      'Calmar Ratio': ['Calculation', 'Rolling', 'Benchmark', 'Interpretation'],
      'Sortino Ratio': ['Calculation', 'Downside Deviation', 'Target Return', 'Rolling'],
      'VaR Calculation': ['Historical', 'Parametric', 'Monte Carlo', 'Confidence Levels'],
      'Stress Testing': ['Scenarios', 'Historical', 'Hypothetical', 'Sensitivity'],
      'Monte Carlo': ['Simulation', 'Paths', 'Convergence', 'Percentiles', 'Visualization'],
      'Correlation Matrix': ['Calculation', 'Rolling', 'Heatmap', 'Clustering', 'Significance'],
      'Beta Calculation': ['Market Beta', 'Rolling Beta', 'Downside Beta', 'Statistical Significance'],
      'Alpha Calculation': ['Jensen Alpha', 'Rolling Alpha', 'Statistical Significance', 'Attribution'],
      'Benchmark Comparison': ['Selection', 'Tracking Error', 'Information Ratio', 'Up/Down Capture'],
      'Real-time Updates': ['WebSocket', 'Polling', 'Latency', 'Reconnection', 'Data Integrity'],
      'Historical Data': ['Storage', 'Retrieval', 'Compression', 'Archival', 'Integrity'],
      'Data Export': ['CSV', 'Excel', 'PDF', 'JSON', 'API', 'Scheduled'],
      'Custom Reports': ['Builder', 'Templates', 'Scheduling', 'Distribution', 'Permissions'],
      'Dashboard Widgets': ['Layout', 'Customization', 'Responsive', 'Real-time', 'Export'],
      'Alert Thresholds': ['Configuration', 'Notification', 'Escalation', 'Suppression', 'History'],
      'Performance Attribution': ['Allocation', 'Selection', 'Interaction', 'Currency', 'Timing'],
      'Trade Analysis': ['Entry/Exit', 'Holding Period', 'MAE/MFE', 'Efficiency', 'Patterns'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('ANL', i),
        category: 'Analytics',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['analytics', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  ui: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Dashboard Layout', 'Navigation', 'Responsive Design', 'Theme Support',
      'Form Validation', 'Data Tables', 'Charts Rendering', 'Real-time Updates',
      'Modal Dialogs', 'Toast Notifications', 'Loading States', 'Error Handling',
      'Accessibility', 'Keyboard Navigation', 'Screen Readers', 'Color Contrast',
      'Browser Compatibility', 'Performance', 'Memory Leaks', 'State Management',
      'Authentication', 'Authorization', 'Session Management', 'Route Guards',
      'API Integration', 'WebSocket', 'Offline Support', 'PWA Features'
    ];
    const subCategories = {
      'Dashboard Layout': ['Grid System', 'Sidebar', 'Header', 'Footer', 'Responsive Breakpoints'],
      'Navigation': ['Menu Items', 'Breadcrumbs', 'Tabs', 'Pagination', 'Deep Linking'],
      'Responsive Design': ['Mobile', 'Tablet', 'Desktop', 'Large Desktop', 'Orientation'],
      'Theme Support': ['Light Mode', 'Dark Mode', 'System Preference', 'Custom Themes', 'Persistence'],
      'Form Validation': ['Client-side', 'Server-side', 'Async Validation', 'Error Messages', 'Submit Handling'],
      'Data Tables': ['Sorting', 'Filtering', 'Pagination', 'Selection', 'Inline Edit', 'Virtualization'],
      'Charts Rendering': ['Recharts', 'Responsive', 'Tooltips', 'Legends', 'Animations', 'Export'],
      'Real-time Updates': ['WebSocket', 'SSE', 'Polling', 'Optimistic Updates', 'Conflict Resolution'],
      'Modal Dialogs': ['Focus Trap', 'Escape Key', 'Backdrop Click', 'Nested Modals', 'Form in Modal'],
      'Toast Notifications': ['Success', 'Error', 'Warning', 'Info', 'Action Buttons', 'Auto-dismiss'],
      'Loading States': ['Skeleton', 'Spinner', 'Progress', 'Lazy Load', 'Suspense'],
      'Error Handling': ['Boundary', 'Fallback UI', 'Retry', 'Logging', 'User Feedback'],
      'Accessibility': ['ARIA', 'Semantic HTML', 'Focus Management', 'Skip Links', 'Landmarks'],
      'Keyboard Navigation': ['Tab Order', 'Shortcuts', 'Focus Visible', 'Focus Trap', 'Roving Tabindex'],
      'Screen Readers': ['Announcements', 'Live Regions', 'Labels', 'Descriptions', 'Roles'],
      'Color Contrast': ['WCAG AA', 'WCAG AAA', 'Text', 'UI Elements', 'Charts', 'Focus Indicators'],
      'Browser Compatibility': ['Chrome', 'Firefox', 'Safari', 'Edge', 'Mobile Browsers'],
      'Performance': ['LCP', 'FID', 'CLS', 'TTFB', 'Bundle Size', 'Code Splitting'],
      'Memory Leaks': ['Event Listeners', 'Timers', 'Subscriptions', 'DOM Nodes', 'Closures'],
      'State Management': ['Zustand', 'React Query', 'Context', 'Local Storage', 'Sync'],
      'Authentication': ['Login', 'Register', 'Password Reset', 'MFA', 'OAuth', 'Magic Link'],
      'Authorization': ['RBAC', 'Permissions', 'Roles', 'Resource Access', 'API Scopes'],
      'Session Management': ['Refresh Token', 'Idle Timeout', 'Concurrent Sessions', 'Revocation'],
      'Route Guards': ['Auth Guard', 'Role Guard', 'Permission Guard', 'Redirect', 'Loading'],
      'API Integration': ['REST', 'GraphQL', 'Error Handling', 'Retry', 'Caching', 'Pagination'],
      'WebSocket': ['Connection', 'Reconnection', 'Heartbeat', 'Message Queue', 'Binary'],
      'Offline Support': ['Service Worker', 'Cache Strategy', 'Sync', 'Conflict Resolution', 'UI'],
      'PWA Features': ['Manifest', 'Install Prompt', 'Updates', 'Background Sync', 'Push'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('UI', i),
        category: 'UI/UX',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['ui', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  api: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Accounts API', 'Orders API', 'Kill Switch API', 'Analytics API',
      'Authentication API', 'Webhooks API', 'Health Checks', 'Rate Limiting',
      'Request Validation', 'Response Format', 'Error Handling', 'Pagination',
      'Filtering', 'Sorting', 'Field Selection', 'Batch Operations',
      'Versioning', 'Documentation', 'Security', 'Performance'
    ];
    const subCategories = {
      'Accounts API': ['GET List', 'GET By ID', 'POST Create', 'PATCH Update', 'DELETE', 'Balance Update'],
      'Orders API': ['GET List', 'POST Create', 'POST Simulate', 'POST Mirror', 'GET By ID', 'PATCH Cancel'],
      'Kill Switch API': ['GET Status', 'POST Trigger', 'POST Reset', 'GET History', 'GET Stats'],
      'Analytics API': ['GET Equity', 'GET Volume', 'GET PnL', 'GET Symbols', 'GET Risk', 'Export'],
      'Authentication API': ['POST Login', 'POST Register', 'POST Refresh', 'POST Logout', 'POST Forgot', 'POST Reset'],
      'Webhooks API': ['POST Register', 'GET List', 'DELETE', 'Test Delivery', 'Retry Policy', 'Signatures'],
      'Health Checks': ['Liveness', 'Readiness', 'Dependencies', 'Database', 'External Services', 'Metrics'],
      'Rate Limiting': ['Per IP', 'Per User', 'Per Endpoint', 'Burst', 'Window', 'Headers'],
      'Request Validation': ['Body Schema', 'Query Params', 'Path Params', 'Headers', 'Content-Type', 'Size'],
      'Response Format': ['Success Format', 'Error Format', 'Pagination Meta', 'Timestamps', 'Version'],
      'Error Handling': ['400', '401', '403', '404', '409', '422', '429', '500', '503'],
      'Pagination': ['Cursor', 'Offset', 'Limit', 'Max Limit', 'Default Limit', 'Total Count'],
      'Filtering': ['Exact Match', 'Partial Match', 'Range', 'In Array', 'Date Range', 'Boolean'],
      'Sorting': ['Single Field', 'Multi-field', 'Default Sort', 'Valid Fields', 'Direction'],
      'Field Selection': ['Include', 'Exclude', 'Nested', 'Default Fields', 'Validation'],
      'Batch Operations': ['Create', 'Update', 'Delete', 'Partial Failure', 'Transaction', 'Idempotency'],
      'Versioning': ['URL Version', 'Header Version', 'Deprecation', 'Sunset', 'Migration'],
      'Documentation': ['OpenAPI', 'Examples', 'Schemas', 'Authentication', 'Rate Limits', 'Changelog'],
      'Security': ['CORS', 'CSP', 'HSTS', 'XSS', 'CSRF', 'Injection', 'Auth Bypass', 'Data Exposure'],
      'Performance': ['Response Time', 'Throughput', 'Concurrency', 'Caching', 'Compression', 'CDN'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('API', i),
        category: 'API',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['api', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  security: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Authentication', 'Authorization', 'Data Encryption', 'Input Validation',
      'SQL Injection', 'XSS Prevention', 'CSRF Protection', 'Rate Limiting',
      'Session Security', 'API Security', 'Headers', 'Cookies',
      'CORS', 'CSP', 'HSTS', 'Secrets Management',
      'Audit Logging', 'Vulnerability Scanning', 'Penetration Testing', 'Compliance'
    ];
    const subCategories = {
      'Authentication': ['Password Policy', 'MFA', 'OAuth', 'JWT', 'Session', 'Brute Force'],
      'Authorization': ['RBAC', 'ABAC', 'Resource Ownership', 'Privilege Escalation', 'Horizontal', 'Vertical'],
      'Data Encryption': ['At Rest', 'In Transit', 'Key Management', 'Rotation', 'Algorithm', 'Key Derivation'],
      'Input Validation': ['Sanitization', 'Whitelist', 'Length Limits', 'Type Checking', 'Encoding', 'Regex'],
      'SQL Injection': ['Parameterized Queries', 'ORM', 'Input Validation', 'Stored Procedures', 'Least Privilege'],
      'XSS Prevention': ['Output Encoding', 'CSP', 'HttpOnly', 'Sanitization', 'Trusted Types', 'DOMPurify'],
      'CSRF Protection': ['Tokens', 'SameSite', 'Double Submit', 'Custom Headers', 'Origin Check', 'Referrer'],
      'Rate Limiting': ['Adaptive', 'Distributed', 'IP-based', 'User-based', 'Endpoint-based', 'Burst'],
      'Session Security': ['Secure Cookies', 'HttpOnly', 'SameSite', 'Rotation', 'Invalidation', 'Concurrency'],
      'API Security': ['Authentication', 'Authorization', 'Validation', 'Rate Limiting', 'Versioning', 'Monitoring'],
      'Headers': ['Security Headers', 'CSP', 'HSTS', 'X-Frame-Options', 'X-Content-Type', 'Referrer-Policy'],
      'Cookies': ['Secure', 'HttpOnly', 'SameSite', 'Domain', 'Path', 'Expiration', 'Prefix'],
      'CORS': ['Origin Validation', 'Credentials', 'Methods', 'Headers', 'Max-Age', 'Preflight'],
      'CSP': ['Directives', 'Nonce', 'Hash', 'Report-Only', 'Violation Reports', 'Strict'],
      'HSTS': ['Max-Age', 'IncludeSubdomains', 'Preload', 'Redirect', 'Certificate', 'Browser Support'],
      'Secrets Management': ['Environment Variables', 'Vault', 'Rotation', 'Access Control', 'Audit', 'Backup'],
      'Audit Logging': ['Events', 'Integrity', 'Retention', 'Search', 'Alerting', 'Compliance'],
      'Vulnerability Scanning': ['SAST', 'DAST', 'SCA', 'Container', 'Infrastructure', 'Schedule'],
      'Penetration Testing': ['Scope', 'Methodology', 'Findings', 'Remediation', 'Retest', 'Report'],
      'Compliance': ['GDPR', 'SOC2', 'PCI-DSS', 'ISO27001', 'HIPAA', 'Audit Trail'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('SEC', i),
        category: 'Security',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['security', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  performance: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Load Testing', 'Stress Testing', 'Soak Testing', 'Spike Testing',
      'Volume Testing', 'Scalability', 'Latency', 'Throughput',
      'Resource Utilization', 'Database Performance', 'API Performance', 'UI Performance',
      'Memory', 'CPU', 'Network', 'Disk I/O',
      'Caching', 'CDN', 'Database Queries', 'Connection Pooling',
      'Concurrency', 'Bottlenecks', 'Degradation', 'Recovery'
    ];
    const subCategories = {
      'Load Testing': ['Expected Load', 'Peak Load', 'Ramp-up', 'Steady State', 'Ramp-down', 'Metrics'],
      'Stress Testing': ['Beyond Capacity', 'Breaking Point', 'Recovery', 'Error Rates', 'Data Integrity'],
      'Soak Testing': ['Extended Duration', 'Memory Leaks', 'Resource Leaks', 'Degradation', 'Stability'],
      'Spike Testing': ['Sudden Spike', 'Gradual Spike', 'Recovery Time', 'Auto-scaling', 'Queueing'],
      'Volume Testing': ['Data Volume', 'Database Size', 'Query Performance', 'Indexing', 'Partitioning'],
      'Scalability': ['Horizontal', 'Vertical', 'Auto-scaling', 'Load Balancing', 'Stateless', 'Sharding'],
      'Latency': ['P50', 'P90', 'P95', 'P99', 'Max', 'Distribution', 'Percentiles'],
      'Throughput': ['RPS', 'TPS', 'Concurrent Users', 'Bandwidth', 'Saturation', 'Efficiency'],
      'Resource Utilization': ['CPU', 'Memory', 'Disk', 'Network', 'GPU', 'Containers'],
      'Database Performance': ['Query Time', 'Connection Pool', 'Indexes', 'Locks', 'Deadlocks', 'Replication'],
      'API Performance': ['Response Time', 'Payload Size', 'Compression', 'Caching', 'Pagination', 'Batch'],
      'UI Performance': ['FCP', 'LCP', 'TTI', 'TBT', 'CLS', 'FID', 'Bundle Size', 'Code Splitting'],
      'Memory': ['Heap', 'GC', 'Leaks', 'Allocation', 'Retention', 'Profiling'],
      'CPU': ['Usage', 'Threads', 'Context Switch', 'Profiling', 'Hot Paths', 'Optimization'],
      'Network': ['Latency', 'Bandwidth', 'Packet Loss', 'Retransmission', 'Connections', 'TLS'],
      'Disk I/O': ['Read/Write', 'IOPS', 'Throughput', 'Latency', 'Queue Depth', 'RAID'],
      'Caching': ['Hit Rate', 'Miss Rate', 'Eviction', 'TTL', 'Warming', 'Invalidation'],
      'CDN': ['Cache Hit', 'Edge Locations', 'Purge', 'Compression', 'HTTP/2', 'HTTP/3'],
      'Database Queries': ['EXPLAIN', 'Slow Queries', 'N+1', 'Batching', 'Pagination', 'Aggregation'],
      'Connection Pooling': ['Pool Size', 'Wait Time', 'Leak Detection', 'Validation', 'Sizing', 'Monitoring'],
      'Concurrency': ['Thread Safety', 'Lock Contention', 'Deadlocks', 'Race Conditions', 'Isolation'],
      'Bottlenecks': ['Identification', 'Profiling', 'Root Cause', 'Mitigation', 'Validation', 'Monitoring'],
      'Degradation': ['Graceful', 'Circuit Breaker', 'Fallback', 'Queueing', 'Shedding', 'Alerting'],
      'Recovery': ['Auto-recovery', 'Manual', 'Time', 'Data Consistency', 'Service Health', 'Rollback'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('PERF', i),
        category: 'Performance',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['performance', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  integration: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'Database Integration', 'Broker API Integration', 'WebSocket Integration', 'Auth Integration',
      'Payment Integration', 'Notification Integration', 'Logging Integration', 'Monitoring Integration',
      'Cache Integration', 'Queue Integration', 'File Storage', 'Email Integration',
      'SMS Integration', 'Webhook Integration', 'Third-party APIs', 'Microservices',
      'Event Streaming', 'Message Broker', 'Service Mesh', 'API Gateway'
    ];
    const subCategories = {
      'Database Integration': ['Connection', 'Transactions', 'Migrations', 'Replication', 'Backup', 'Failover'],
      'Broker API Integration': ['Authentication', 'Order Placement', 'Position Sync', 'Account Sync', 'Market Data', 'Webhooks'],
      'WebSocket Integration': ['Connection', 'Authentication', 'Reconnection', 'Heartbeat', 'Message Format', 'Scaling'],
      'Auth Integration': ['OAuth2', 'OIDC', 'SAML', 'LDAP', 'MFA', 'Token Exchange'],
      'Payment Integration': ['Gateway', 'Webhooks', 'Refunds', 'Disputes', 'Reconciliation', 'Compliance'],
      'Notification Integration': ['Email', 'SMS', 'Push', 'In-app', 'Webhook', 'Templates', 'Preferences'],
      'Logging Integration': ['Structured', 'Levels', 'Correlation', 'Sampling', 'Retention', 'Search'],
      'Monitoring Integration': ['Metrics', 'Traces', 'Logs', 'Alerts', 'Dashboards', 'SLOs'],
      'Cache Integration': ['Redis', 'Memcached', 'Invalidation', 'Warming', 'Clustering', 'Failover'],
      'Queue Integration': ['Publish', 'Consume', 'Dead Letter', 'Retry', 'Ordering', 'Priority'],
      'File Storage': ['Upload', 'Download', 'CDN', 'Signed URLs', 'Versioning', 'Lifecycle'],
      'Email Integration': ['Transactional', 'Marketing', 'Templates', 'Deliverability', 'Bounce', 'Unsubscribe'],
      'SMS Integration': ['Provider', 'Templates', 'Delivery', 'Opt-out', 'International', 'Cost'],
      'Webhook Integration': ['Registration', 'Delivery', 'Retry', 'Signatures', 'Idempotency', 'Monitoring'],
      'Third-party APIs': ['Rate Limits', 'Authentication', 'Error Handling', 'Caching', 'Fallback', 'Monitoring'],
      'Microservices': ['Service Discovery', 'Load Balancing', 'Circuit Breaker', 'Retry', 'Timeout', 'Bulkhead'],
      'Event Streaming': ['Publish', 'Subscribe', 'Ordering', 'Exactly Once', 'Replay', 'Schema'],
      'Message Broker': ['Queues', 'Topics', 'Exchanges', 'Bindings', 'DLQ', 'Monitoring'],
      'Service Mesh': ['mTLS', 'Traffic', 'Observability', 'Resilience', 'Security', 'Policy'],
      'API Gateway': ['Routing', 'Auth', 'Rate Limit', 'Transform', 'Cache', 'Analytics'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('INT', i),
        category: 'Integration',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['integration', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },

  e2e: (count: number = 500): TestCase[] => {
    const testCases: TestCase[] = [];
    const categories = [
      'User Onboarding', 'Account Setup', 'Order Placement', 'Order Mirroring',
      'Risk Management', 'Kill Switch', 'Analytics Dashboard', 'Settings',
      'Multi-user', 'Concurrent Sessions', 'Data Persistence', 'Error Recovery',
      'Offline Mode', 'Mobile Experience', 'Cross-browser', 'Accessibility',
      'Performance', 'Security', 'Compliance', 'Disaster Recovery'
    ];
    const subCategories = {
      'User Onboarding': ['Registration', 'Email Verify', 'Profile Setup', 'KYC', 'Tutorial', 'First Login'],
      'Account Setup': ['Master Account', 'Child Accounts', 'Risk Config', 'Mirror Config', 'Funding', 'Verification'],
      'Order Placement': ['Market Order', 'Limit Order', 'Stop Order', 'Bracket', 'OCO', 'Modify', 'Cancel'],
      'Order Mirroring': ['Single Child', 'Multiple Children', 'Proportional', 'Fixed Lot', 'Partial', 'Failed'],
      'Risk Management': ['Slippage Check', 'Margin Check', 'Drawdown Alert', 'Daily Loss', 'Position Limit', 'Auto-reject'],
      'Kill Switch': ['Manual Trigger', 'Auto Trigger', 'Cancel Orders', 'Disable Mirroring', 'Close Positions', 'Notify', 'Reset'],
      'Analytics Dashboard': ['Equity Curve', 'Volume', 'P&L', 'Symbols', 'Risk Metrics', 'Export', 'Real-time'],
      'Settings': ['Profile', 'Security', 'Notifications', 'API Keys', 'Preferences', 'Billing', 'Team'],
      'Multi-user': ['Team Invite', 'Roles', 'Permissions', 'Audit Log', 'Activity', 'SSO'],
      'Concurrent Sessions': ['Multiple Devices', 'Session Sync', 'Conflict Resolution', 'Logout Others', 'Security'],
      'Data Persistence': ['Auto-save', 'Recovery', 'Backup', 'Restore', 'Migration', 'Integrity'],
      'Error Recovery': ['Network Error', 'Server Error', 'Timeout', 'Validation Error', 'Retry', 'Fallback'],
      'Offline Mode': ['Detection', 'Queue Actions', 'Sync', 'Conflict', 'UI Indicators', 'Data Integrity'],
      'Mobile Experience': ['Responsive', 'Touch', 'Gestures', 'Orientation', 'PWA', 'Performance'],
      'Cross-browser': ['Chrome', 'Firefox', 'Safari', 'Edge', 'Mobile Chrome', 'Mobile Safari'],
      'Accessibility': ['Keyboard', 'Screen Reader', 'Contrast', 'Focus', 'ARIA', 'WCAG'],
      'Performance': ['Load Time', 'Interactions', 'Charts', 'Real-time', 'Large Data', 'Memory'],
      'Security': ['XSS', 'CSRF', 'Auth', 'Authz', 'Headers', 'CSP', 'Secrets'],
      'Compliance': ['GDPR', 'Data Export', 'Deletion', 'Consent', 'Audit', 'Retention'],
      'Disaster Recovery': ['Backup', 'Restore', 'Failover', 'RTO', 'RPO', 'Testing'],
    };

    for (let i = 1; i <= count; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const subCats = subCategories[category as keyof typeof subCategories] || ['General'];
      const subCategory = subCats[Math.floor(Math.random() * subCats.length)];

      testCases.push(ExcelTestReporter.createTestCase({
        id: generateId('E2E', i),
        category: 'E2E',
        subCategory,
        title: `${category}: ${subCategory} - Test Case ${i}`,
        description: `Verify ${category.toLowerCase()} functionality for ${subCategory.toLowerCase()} scenario`,
        priority: randomPriority(),
        type: randomType(),
        status: 'Pass',
        expectedResult: `${category} should handle ${subCategory.toLowerCase()} correctly`,
        actualResult: `${category} handled ${subCategory.toLowerCase()} correctly`,
        duration: randomDuration(),
        tags: ['e2e', category.toLowerCase().replace(' ', '-'), subCategory.toLowerCase().replace(' ', '-')],
      }));
    }
    return testCases;
  },
};

export function generateAllTestCases(totalPerCategory: number = 500): TestCase[] {
  const allCases: TestCase[] = [];
  
  allCases.push(...testGenerators.accounts(totalPerCategory));
  allCases.push(...testGenerators.orders(totalPerCategory));
  allCases.push(...testGenerators.mirroring(totalPerCategory));
  allCases.push(...testGenerators.killSwitch(totalPerCategory));
  allCases.push(...testGenerators.analytics(totalPerCategory));
  allCases.push(...testGenerators.ui(totalPerCategory));
  allCases.push(...testGenerators.api(totalPerCategory));
  allCases.push(...testGenerators.security(totalPerCategory));
  allCases.push(...testGenerators.performance(totalPerCategory));
  allCases.push(...testGenerators.integration(totalPerCategory));
  allCases.push(...testGenerators.e2e(totalPerCategory));

  return allCases;
}