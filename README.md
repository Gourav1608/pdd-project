# OMNI-SYNC (OMNI-GNS)

A cloud-native multi-account trade mirroring platform for brokers and traders. Built with Next.js 14, React 18, TypeScript, Tailwind CSS, and MongoDB.

## Features

### Core Functionality
- **Master & Child Account Management**: Add, edit, enable/disable accounts with margin/capital tracking
- **Capital-Proportional Order Mirroring**: Dynamic lot sizing based on child account capital ratios
- **Risk Controls & Kill Switch**: Per-account slippage thresholds, margin buffers, emergency halt
- **Real-Time Execution Feed**: Live order status updates (pending, filled, rejected, skipped)
- **Simulation Mode**: Dry-run orders before live execution
- **Analytics Dashboard**: Equity curves, volume charts, P&L distribution, symbol performance

### Technical Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js service layer
- **Database**: MongoDB with Mongoose ODM
- **State Management**: Zustand (client), TanStack Query (server state)
- **Real-time**: WebSocket support for live updates
- **Validation**: Zod schemas for type-safe validation

## Project Structure

```
omni-sync/
├── public/                 # Static assets
├── scripts/                # Database scripts (seed, migration)
├── src/
│   ├── app/                # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   │   ├── accounts/   # Account CRUD & balance updates
│   │   │   ├── orders/     # Order processing & simulation
│   │   │   └── kill-switch/ # Kill switch management
│   │   └── dashboard/      # Dashboard pages
│   ├── components/         # React components
│   │   ├── ui/             # Base UI components
│   │   ├── charts/         # Chart components (Recharts)
│   │   ├── forms/          # Form components
│   │   └── layout/         # Layout components (Sidebar, Header)
│   ├── lib/                # Core library code
│   │   ├── db/             # Database connection & models
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # Business logic services
│   │   ├── stores/         # Zustand stores
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   └── middleware.ts       # Next.js middleware
├── .env.example            # Environment variables template
├── .env.local              # Local environment variables
├── next.config.js          # Next.js configuration
├── package.json            # Dependencies
├── tailwind.config.ts      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- pnpm/yarn/npm

### Installation

1. Clone and install dependencies:
```bash
cd omni-sync
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your MongoDB URI and other settings
```

3. Start MongoDB (if local):
```bash
mongod
```

4. Seed the database (optional):
```bash
npm run db:seed
```

5. Start development server:
```bash
npm run dev
```

6. Open http://localhost:3000/ (redirects to `/dashboard`)

## Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for the developer handoff and verified test scope. GitHub Actions uses real Jest, Playwright, HTTP, and dependency-audit results; the older scenario generators are retained only as draft ideas and are not used by CI.

## Key Components

### Mirroring Engine (`src/lib/services/mirroring.ts`)
- Parallel async order dispatch to multiple child accounts
- Capital-proportional sizing with min lot/step rounding
- Margin buffer validation
- Simulation & live modes
- Retry logic with exponential backoff

### Capital Sizing (`src/lib/utils/sizing.ts`)
- `calculateChildQuantity()`: Core sizing algorithm
- `simulateMirroring()`: Pre-execution simulation across all children
- `validateOrderRisk()`: Pre-trade risk checks

### Kill Switch (`src/lib/services/killSwitch.ts`)
- Manual & automatic triggers (slippage, margin, drawdown)
- Instant order cancellation & mirroring disable
- Webhook notifications
- Audit trail

### Database Models (`src/lib/db/models/`)
- **Account**: Master/child accounts with risk settings & mirror config
- **Order**: Master & child order tracking with full audit trail
- **TradeLog**: Executed trade records for analytics
- **KillSwitchEvent**: Kill switch activation history

## API Endpoints

### Accounts
- `GET /api/accounts` - List accounts with pagination/filters
- `POST /api/accounts` - Create new account
- `GET /api/accounts/:id` - Get account details
- `PATCH /api/accounts/:id` - Update account
- `DELETE /api/accounts/:id` - Delete account
- `POST /api/accounts/:id/balance` - Update balance/margin

### Orders
- `GET /api/orders` - List orders with filters
- `POST /api/orders` - Process master order (live/simulation)
- `POST /api/orders/simulate` - Run simulation only
- `POST /api/orders/mirror` - Mirror order to children

### Kill Switch
- `GET /api/kill-switch/status` - Current status
- `POST /api/kill-switch/trigger` - Activate kill switch
- `POST /api/kill-switch/reset` - Reset kill switch
- `GET /api/kill-switch/history` - Activation history
- `GET /api/kill-switch/stats` - Statistics

## Configuration

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | Required |
| `NEXT_PUBLIC_APP_URL` | Frontend URL | http://localhost:3000 |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL | ws://localhost:3001 |
| `DEFAULT_MAX_SLIPPAGE_PIPS` | Default slippage limit | 3 |
| `DEFAULT_MIN_LOT_SIZE` | Default minimum lot | 0.01 |
| `DEFAULT_LOT_STEP` | Default lot step | 0.01 |
| `DEFAULT_MARGIN_BUFFER_PERCENT` | Default margin buffer | 10 |

### Risk Settings (per account)
- `maxSlippagePips`: Maximum allowed slippage
- `minLotSize`: Minimum order size
- `lotSize`: Lot rounding increment
- `marginBufferPercent`: Extra margin safety buffer
- `maxDrawdownPercent`: Maximum drawdown before alert
- `dailyLossLimit`: Daily loss limit in account currency

### Mirror Config (child accounts)
- `isEnabled`: Enable/disable mirroring
- `capitalRatio`: Percentage of master capital to mirror
- `useFixedLot`: Use fixed lot size instead of proportional
- `fixedLotSize`: Fixed lot size when enabled
- `maxPositions`: Maximum concurrent positions
- `allowedSymbols`: Whitelist of tradeable symbols
- `blockedSymbols`: Blacklist of symbols

## Deployment

### Docker (Recommended)
```dockerfile
# Build
docker build -t omni-sync .

# Run
docker run -p 3000:3000 --env-file .env.local omni-sync
```

### Vercel
1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Production Checklist
- [ ] Use MongoDB Atlas or managed MongoDB
- [ ] Set up proper authentication (NextAuth.js)
- [ ] Configure broker API credentials securely
- [ ] Set up monitoring (Sentry, Datadog)
- [ ] Enable HTTPS and security headers
- [ ] Configure backup strategy for MongoDB
- [ ] Set up log aggregation

## Development

### Commands
```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript check
npm run db:seed      # Seed database
```

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Component-driven development
- Server components by default
- Client components only when needed

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## Support

For issues and feature requests, please use the GitHub issue tracker.