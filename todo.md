# Energy Dashboard TODO

## Database Schema
- [x] Create energy data cache tables
- [x] Create charging index history table
- [x] Create user preferences table

## Backend API Integration
- [x] Implement Fingrid API client
- [x] Implement Nord Pool API client
- [x] Implement ENTSO-E API client
- [x] Create data caching layer
- [ ] Add background job for data refresh

## EV Charging Index Engine
- [x] Implement price score calculation
- [x] Implement renewable energy score calculation
- [x] Implement grid load score calculation
- [x] Implement grid stability score calculation
- [x] Create composite index calculator
- [x] Add optimal charging window recommendations

## Frontend Dashboard
- [x] Create carousel component with 4 views
- [x] View 1: Current EV Charging Index + Recommendation
- [x] View 2: 24-hour Price & Index Forecast
- [x] View 3: Renewable Energy Mix (Real-time)
- [x] View 4: Grid Load & Stability Metrics
- [x] Add responsive design
- [x] Add loading states and error handling

## Testing & Deployment
- [x] Test API integrations
- [x] Test index calculations
- [x] Test frontend functionality
- [x] Create checkpoint for deployment

## Demo Version with Mock Data
- [x] Create mock data generator service
- [x] Redesign View 1: Finland Energy Mix
- [x] Redesign View 2: Emissions & Price Graph
- [x] Redesign View 3: EV Charging Index (updated)
- [x] Redesign View 4: Grid Flexibility
- [x] Update Home page with new view structure
- [x] Test all views with mock data
- [x] Create checkpoint for demo version
