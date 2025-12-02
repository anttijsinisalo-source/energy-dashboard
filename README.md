# Energy Dashboard

A full-stack web application for monitoring Finnish energy data and optimizing EV charging times based on real-time electricity prices, renewable energy generation, grid load, and stability metrics.

## Features

### 🔋 EV Charging Index
- Real-time charging recommendation based on multiple factors
- Composite index (0-100) with weighted scoring:
  - **Price Score (40%)**: Lower electricity prices = higher score
  - **Renewable Score (30%)**: Higher renewable generation = higher score
  - **Load Score (20%)**: Lower grid load = higher score
  - **Stability Score (10%)**: Better grid stability = higher score
- Optimal charging window recommendations for the next 24 hours

### 📊 Interactive Dashboard
Four-view carousel dashboard with:
1. **Current EV Charging Index**: Real-time recommendation with component breakdowns
2. **24-Hour Forecast**: Price and index predictions with statistics
3. **Renewable Energy Mix**: Real-time generation breakdown (wind, solar, hydro, nuclear, fossil)
4. **Grid Metrics**: Load trends and stability indicators

### 🌐 Data Sources
- **Fingrid**: Finnish grid operator data (generation, load, imbalance prices, FCR prices)
- **Nord Pool**: Day-ahead electricity prices for Finland
- **ENTSO-E**: European electricity market data (generation forecasts, cross-border flows)

## Technology Stack

- **Frontend**: React 19, Tailwind CSS 4, Recharts, shadcn/ui
- **Backend**: Express, tRPC 11, Node.js
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **APIs**: Axios for external data fetching

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database

### API Keys Required

1. **Fingrid API Key**
   - Register at: https://data.fingrid.fi/en/instructions
   - Create a free account and generate an API key
   - Rate limit: 10 requests/minute

2. **ENTSO-E API Key**
   - Register at: https://transparency.entsoe.eu/
   - Go to "My Account Settings" → "Web API Security Token"
   - Generate a security token

3. **Nord Pool** (No API key required for public data)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables (API keys are managed through the Manus platform)

4. Run database migrations:
   ```bash
   pnpm db:push
   ```

5. Start the development server:
   ```bash
   pnpm dev
   ```

6. Open http://localhost:3000 in your browser

### Initial Data Load

Click the "Refresh Data" button in the dashboard header to fetch the initial dataset. Note that data fetching takes approximately 30 seconds due to API rate limits.

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components (Home, views)
│   │   ├── components/    # Reusable UI components
│   │   └── lib/           # tRPC client setup
├── server/                # Backend Express + tRPC
│   ├── routers.ts         # tRPC API routes
│   ├── fingridClient.ts   # Fingrid API integration
│   ├── nordpoolClient.ts  # Nord Pool API integration
│   ├── entsoeClient.ts    # ENTSO-E API integration
│   ├── energyDataService.ts    # Data aggregation layer
│   ├── chargingIndexService.ts # Index calculation engine
│   └── db.ts              # Database helpers
├── drizzle/               # Database schema and migrations
│   └── schema.ts
└── shared/                # Shared types and constants
```

## EV Charging Index Methodology

The charging index is calculated using a weighted composite score:

### Price Score (40% weight)
- Normalized against 24-hour price range (5th-95th percentile)
- Lower prices result in higher scores

### Renewable Energy Score (30% weight)
- Based on percentage of renewable generation (wind, solar, hydro)
- Bonus points for high wind (>50%) or solar (>10%) generation

### Grid Load Score (20% weight)
- Normalized against peak capacity
- Time-of-day adjustments:
  - Night hours (23:00-06:00): +15 points
  - Off-peak (10:00-15:00): +10 points
  - Peak hours (07:00-09:00, 17:00-20:00): -15 points

### Grid Stability Score (10% weight)
- FCR (Frequency Containment Reserve) prices (60% of stability score)
- Imbalance volumes (40% of stability score)

### Recommendation Levels
- **Optimal (85-100)**: Charge Now - Ideal conditions
- **Excellent (70-84)**: Highly Recommended
- **Good (55-69)**: Recommended
- **Moderate (40-54)**: Acceptable - charge if needed
- **Fair (25-39)**: Consider Waiting
- **Poor (0-24)**: Avoid - delay if possible

## API Rate Limits

- **Fingrid**: 10 requests/minute, 10,000/day
- **Nord Pool**: No documented limits
- **ENTSO-E**: No documented limits

The application automatically adds delays between Fingrid API calls to respect rate limits.

## Development

### Running Tests
```bash
pnpm test
```

### Database Migrations
```bash
pnpm db:push
```

### Type Checking
```bash
pnpm check
```

## Future Enhancements

- [ ] Add background job for automatic data refresh (every 15 minutes)
- [ ] Implement user preferences for charging duration and time windows
- [ ] Add push notifications for optimal charging times
- [ ] Historical data analysis and trends
- [ ] Integration with EV charging station APIs
- [ ] Mobile app version
- [ ] Multi-country support

## License

MIT

## Acknowledgments

- Data provided by Fingrid, Nord Pool, and ENTSO-E
- Built with the Manus platform
