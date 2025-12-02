import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ForecastView() {
  const { data: indexHistory, isLoading: indexLoading } = trpc.energy.getIndexHistory.useQuery({ hours: 24 });
  const { data: prices, isLoading: pricesLoading } = trpc.energy.getPrices.useQuery({ hours: 24 });

  const isLoading = indexLoading || pricesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!indexHistory || !prices || indexHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No forecast data available. Please refresh to fetch latest data.</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = indexHistory
    .slice()
    .reverse()
    .map((entry) => {
      const timestamp = new Date(entry.timestamp);
      const priceEntry = prices.find(p => 
        Math.abs(new Date(p.timestamp).getTime() - timestamp.getTime()) < 15 * 60 * 1000
      );

      return {
        time: timestamp.toLocaleTimeString('en-FI', { hour: '2-digit', minute: '2-digit' }),
        index: entry.overallIndex,
        price: priceEntry?.priceEurMwh || 0,
      };
    });

  // Calculate statistics
  const avgIndex = indexHistory.reduce((sum, e) => sum + e.overallIndex, 0) / indexHistory.length;
  const maxIndex = Math.max(...indexHistory.map(e => e.overallIndex));
  const minIndex = Math.min(...indexHistory.map(e => e.overallIndex));
  
  const avgPrice = prices.reduce((sum, p) => sum + p.priceEurMwh, 0) / prices.length;
  const maxPrice = Math.max(...prices.map(p => p.priceEurMwh));
  const minPrice = Math.min(...prices.map(p => p.priceEurMwh));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-4">24-Hour Index & Price Forecast</h3>
        
        {/* Chart */}
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <ResponsiveContainer width="100%" height={300}>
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
                label={{ value: 'Index', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8' }}
                label={{ value: 'Price (EUR/MWh)', angle: 90, position: 'insideRight', fill: '#94a3b8' }}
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
                dataKey="index" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981' }}
                name="Charging Index"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="price" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
                name="Price (EUR/MWh)"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Charging Index Stats</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">Average:</span>
              <span className="text-white font-semibold">{avgIndex.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Maximum:</span>
              <span className="text-green-400 font-semibold">{maxIndex.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Minimum:</span>
              <span className="text-orange-400 font-semibold">{minIndex.toFixed(1)}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Price Stats (EUR/MWh)</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">Average:</span>
              <span className="text-white font-semibold">{avgPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Maximum:</span>
              <span className="text-red-400 font-semibold">{maxPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Minimum:</span>
              <span className="text-green-400 font-semibold">{minPrice.toFixed(2)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Insights */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-2">Key Insights</h4>
        <ul className="space-y-2 text-slate-300 text-sm">
          <li>• Price variation: {((maxPrice - minPrice) / avgPrice * 100).toFixed(0)}% range</li>
          <li>• Index stability: {((maxIndex - minIndex) / avgIndex * 100).toFixed(0)}% variation</li>
          <li>• Best charging times are typically during night hours (low demand, lower prices)</li>
        </ul>
      </Card>
    </div>
  );
}
