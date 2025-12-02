import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, TrendingDown, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function EmissionsPriceView() {
  const { data: priceEmissions, isLoading } = trpc.demo.getPriceEmissions.useQuery(undefined, {
    refetchInterval: 10000, // Refresh every 10 seconds for demo
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!priceEmissions || priceEmissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No price and emissions data available.</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = priceEmissions.map((entry) => ({
    time: new Date(entry.timestamp).toLocaleTimeString('en-FI', { hour: '2-digit', minute: '2-digit' }),
    price: entry.priceEurMwh,
    emissions: entry.emissionsGCo2Kwh,
  }));

  // Calculate statistics
  const avgPrice = priceEmissions.reduce((sum, e) => sum + e.priceEurMwh, 0) / priceEmissions.length;
  const maxPrice = Math.max(...priceEmissions.map(e => e.priceEurMwh));
  const minPrice = Math.min(...priceEmissions.map(e => e.priceEurMwh));
  
  const avgEmissions = priceEmissions.reduce((sum, e) => sum + e.emissionsGCo2Kwh, 0) / priceEmissions.length;
  const maxEmissions = Math.max(...priceEmissions.map(e => e.emissionsGCo2Kwh));
  const minEmissions = Math.min(...priceEmissions.map(e => e.emissionsGCo2Kwh));

  // Current values (most recent)
  const currentPrice = priceEmissions[priceEmissions.length - 1]?.priceEurMwh || 0;
  const currentEmissions = priceEmissions[priceEmissions.length - 1]?.emissionsGCo2Kwh || 0;

  // Trends
  const priceTrend = priceEmissions.length > 1 
    ? currentPrice - priceEmissions[priceEmissions.length - 2]!.priceEurMwh 
    : 0;
  const emissionsTrend = priceEmissions.length > 1 
    ? currentEmissions - priceEmissions[priceEmissions.length - 2]!.emissionsGCo2Kwh 
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-1 text-center">Electricity Price & Emissions</h3>
        <p className="text-slate-400 text-center mb-4">24-hour correlation analysis</p>
        
        {/* Current Values */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Card className="bg-slate-800/50 border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Current Price</span>
              {priceTrend !== 0 && (
                <div className="flex items-center gap-1">
                  {priceTrend > 0 ? (
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-400" />
                  )}
                  <span className={`text-xs ${priceTrend > 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {Math.abs(priceTrend).toFixed(1)}
                  </span>
                </div>
              )}
            </div>
            <div className="text-3xl font-bold text-blue-400">{currentPrice.toFixed(2)}</div>
            <div className="text-xs text-slate-400 mt-1">EUR/MWh</div>
          </Card>

          <Card className="bg-slate-800/50 border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Current Emissions</span>
              {emissionsTrend !== 0 && (
                <div className="flex items-center gap-1">
                  {emissionsTrend > 0 ? (
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-400" />
                  )}
                  <span className={`text-xs ${emissionsTrend > 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {Math.abs(emissionsTrend).toFixed(0)}
                  </span>
                </div>
              )}
            </div>
            <div className="text-3xl font-bold text-green-400">{currentEmissions.toFixed(0)}</div>
            <div className="text-xs text-slate-400 mt-1">g CO₂/kWh</div>
          </Card>
        </div>

        {/* Chart */}
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">24-Hour Trend</h4>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="time" 
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
              />
              <YAxis 
                yAxisId="left"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
                label={{ value: 'Price (EUR/MWh)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
                label={{ value: 'Emissions (g CO₂/kWh)', angle: 90, position: 'insideRight', fill: '#94a3b8' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="price" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
                name="Price (EUR/MWh)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="emissions" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981' }}
                name="Emissions (g CO₂/kWh)"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Price Statistics (EUR/MWh)</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">Average:</span>
              <span className="text-white font-semibold">{avgPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Peak:</span>
              <span className="text-red-400 font-semibold">{maxPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Lowest:</span>
              <span className="text-green-400 font-semibold">{minPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Range:</span>
              <span className="text-white font-semibold">{(maxPrice - minPrice).toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Emissions Stats (g CO₂/kWh)</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">Average:</span>
              <span className="text-white font-semibold">{avgEmissions.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Highest:</span>
              <span className="text-red-400 font-semibold">{maxEmissions.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Lowest:</span>
              <span className="text-green-400 font-semibold">{minEmissions.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Reduction:</span>
              <span className="text-green-400 font-semibold">{((1 - minEmissions / maxEmissions) * 100).toFixed(0)}%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Insights */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-2">Key Insights</h4>
        <ul className="space-y-2 text-slate-300 text-sm">
          <li>• Lower electricity prices typically correlate with higher renewable generation and lower emissions</li>
          <li>• Peak price hours (morning & evening) often have higher emissions due to fossil fuel backup</li>
          <li>• Optimal charging during low-price, low-emission periods reduces both cost and environmental impact</li>
        </ul>
      </Card>
    </div>
  );
}
