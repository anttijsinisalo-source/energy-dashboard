import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, Activity, TrendingDown, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function GridMetricsView() {
  const { data: gridLoad, isLoading: loadLoading } = trpc.energy.getGridLoad.useQuery({ hours: 24 });
  const { data: stability, isLoading: stabilityLoading } = trpc.energy.getStability.useQuery({ hours: 24 });

  const isLoading = loadLoading || stabilityLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!gridLoad || gridLoad.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No grid metrics available. Please refresh to fetch latest data.</p>
      </div>
    );
  }

  // Prepare chart data
  const loadChartData = gridLoad
    .slice()
    .reverse()
    .map((entry) => ({
      time: new Date(entry.timestamp).toLocaleTimeString('en-FI', { hour: '2-digit', minute: '2-digit' }),
      load: entry.loadMw,
    }));

  // Calculate statistics
  const currentLoad = gridLoad[0]?.loadMw || 0;
  const avgLoad = gridLoad.reduce((sum, e) => sum + e.loadMw, 0) / gridLoad.length;
  const maxLoad = Math.max(...gridLoad.map(e => e.loadMw));
  const minLoad = Math.min(...gridLoad.map(e => e.loadMw));
  const loadTrend = gridLoad.length > 1 ? gridLoad[0]!.loadMw - gridLoad[1]!.loadMw : 0;

  // Stability metrics
  const currentFCR = stability?.[0]?.fcrPriceEurMw || 0;
  const avgFCR = stability && stability.length > 0 
    ? stability.reduce((sum, e) => sum + (e.fcrPriceEurMw || 0), 0) / stability.length 
    : 0;

  // Determine load status
  const getLoadStatus = (load: number, avg: number) => {
    const ratio = load / avg;
    if (ratio < 0.8) return { status: 'Low', color: 'text-green-400', bgColor: 'bg-green-500/20' };
    if (ratio < 1.1) return { status: 'Normal', color: 'text-blue-400', bgColor: 'bg-blue-500/20' };
    if (ratio < 1.3) return { status: 'High', color: 'text-orange-400', bgColor: 'bg-orange-500/20' };
    return { status: 'Critical', color: 'text-red-400', bgColor: 'bg-red-500/20' };
  };

  const loadStatus = getLoadStatus(currentLoad, avgLoad);

  return (
    <div className="space-y-6">
      {/* Current Load Status */}
      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-40 h-40 rounded-full ${loadStatus.bgColor} border-4 border-white/10 mb-4`}>
          <div>
            <div className={`text-4xl font-bold ${loadStatus.color}`}>
              {currentLoad.toFixed(0)}
            </div>
            <div className="text-slate-400 text-sm mt-1">MW</div>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white mb-1">Grid Load: {loadStatus.status}</h3>
        <div className="flex items-center justify-center gap-2 text-slate-400">
          {loadTrend > 0 ? (
            <>
              <TrendingUp className="w-4 h-4 text-orange-400" />
              <span>Increasing ({loadTrend.toFixed(0)} MW)</span>
            </>
          ) : (
            <>
              <TrendingDown className="w-4 h-4 text-green-400" />
              <span>Decreasing ({Math.abs(loadTrend).toFixed(0)} MW)</span>
            </>
          )}
        </div>
      </div>

      {/* Load Chart */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-3">24-Hour Grid Load</h4>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={loadChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="time" 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
            />
            <YAxis 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
              label={{ value: 'Load (MW)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value: number) => [`${value.toFixed(0)} MW`, 'Load']}
            />
            <Area 
              type="monotone" 
              dataKey="load" 
              stroke="#8b5cf6" 
              fill="#8b5cf6" 
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-purple-400" />
            <h4 className="text-sm font-medium text-slate-400">Load Statistics</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">Current:</span>
              <span className={`font-semibold ${loadStatus.color}`}>{currentLoad.toFixed(0)} MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Average:</span>
              <span className="text-white font-semibold">{avgLoad.toFixed(0)} MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Peak:</span>
              <span className="text-orange-400 font-semibold">{maxLoad.toFixed(0)} MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Minimum:</span>
              <span className="text-green-400 font-semibold">{minLoad.toFixed(0)} MW</span>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-yellow-400" />
            <h4 className="text-sm font-medium text-slate-400">Grid Stability</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-300">FCR Price:</span>
              <span className="text-white font-semibold">{currentFCR.toFixed(2)} EUR/MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Avg FCR:</span>
              <span className="text-white font-semibold">{avgFCR.toFixed(2)} EUR/MW</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Status:</span>
              <span className="text-green-400 font-semibold">Stable</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Insights */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-2">Grid Insights</h4>
        <ul className="space-y-2 text-slate-300 text-sm">
          <li>• Load variation: {((maxLoad - minLoad) / avgLoad * 100).toFixed(0)}% range over 24h</li>
          <li>• Current load is {((currentLoad / avgLoad - 1) * 100).toFixed(0)}% {currentLoad > avgLoad ? 'above' : 'below'} average</li>
          <li>• {loadStatus.status} load conditions - {loadStatus.status === 'Low' || loadStatus.status === 'Normal' ? 'Good time for EV charging' : 'Consider waiting for lower load'}</li>
        </ul>
      </Card>
    </div>
  );
}
