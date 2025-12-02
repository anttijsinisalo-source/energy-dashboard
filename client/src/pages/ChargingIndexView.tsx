import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, Zap, TrendingUp, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";

export default function ChargingIndexView() {
  const { data: currentIndex, isLoading: loadingCurrent } = trpc.demo.getChargingIndex.useQuery(undefined, {
    refetchInterval: 5000,
  });
  
  const { data: forecast, isLoading: loadingForecast } = trpc.demo.getChargingIndexForecast.useQuery();

  const isLoading = loadingCurrent || loadingForecast;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!currentIndex) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No charging index data available.</p>
      </div>
    );
  }

  // Get recommendation color
  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'optimal': return 'text-green-400';
      case 'excellent': return 'text-emerald-400';
      case 'good': return 'text-blue-400';
      case 'moderate': return 'text-yellow-400';
      case 'fair': return 'text-orange-400';
      case 'poor': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const getRecommendationBg = (recommendation: string) => {
    switch (recommendation) {
      case 'optimal': return 'from-green-500/20 to-emerald-500/20 border-green-400/50';
      case 'excellent': return 'from-emerald-500/20 to-blue-500/20 border-emerald-400/50';
      case 'good': return 'from-blue-500/20 to-cyan-500/20 border-blue-400/50';
      case 'moderate': return 'from-yellow-500/20 to-orange-500/20 border-yellow-400/50';
      case 'fair': return 'from-orange-500/20 to-red-500/20 border-orange-400/50';
      case 'poor': return 'from-red-500/20 to-pink-500/20 border-red-400/50';
      default: return 'from-slate-500/20 to-slate-500/20 border-slate-400/50';
    }
  };

  // Component scores
  const componentScores = [
    { name: 'Price', score: currentIndex.priceScore, weight: '40%', color: '#3b82f6' },
    { name: 'Renewable', score: currentIndex.renewableScore, weight: '30%', color: '#10b981' },
    { name: 'Load', score: currentIndex.loadScore, weight: '20%', color: '#f59e0b' },
    { name: 'Stability', score: currentIndex.stabilityScore, weight: '10%', color: '#8b5cf6' },
  ];

  // Forecast chart data
  const forecastData = forecast?.map((entry) => ({
    time: new Date(entry.timestamp).toLocaleTimeString('en-FI', { hour: '2-digit', minute: '2-digit' }),
    index: entry.overallIndex,
  })) || [];

  // Find optimal charging windows (index >= 70)
  const optimalWindows = forecast?.filter(entry => entry.overallIndex >= 70) || [];
  const nextOptimalWindow = optimalWindows.find(entry => new Date(entry.timestamp) > new Date());

  return (
    <div className="space-y-6">
      {/* Current Index */}
      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-br ${getRecommendationBg(currentIndex.recommendation)} border-4 mb-4`}>
          <div>
            <div className={`text-6xl font-bold ${getRecommendationColor(currentIndex.recommendation)}`}>
              {currentIndex.overallIndex.toFixed(0)}
            </div>
            <div className="text-slate-400 text-sm mt-2">Charging Index</div>
          </div>
        </div>
        <h3 className={`text-xl font-bold ${getRecommendationColor(currentIndex.recommendation)} mb-1 uppercase tracking-wide`}>
          {currentIndex.recommendation}
        </h3>
        <p className="text-slate-300">{currentIndex.recommendationText}</p>
      </div>

      {/* Component Breakdown */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-3">Score Components</h4>
        <div className="space-y-3">
          {componentScores.map((component) => (
            <div key={component.name}>
              <div className="flex justify-between mb-1">
                <span className="text-slate-300 text-sm">
                  {component.name} <span className="text-slate-500">({component.weight})</span>
                </span>
                <span className="text-white font-semibold">{component.score.toFixed(0)}</span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${component.score}%`,
                    backgroundColor: component.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 24-Hour Forecast */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-3">24-Hour Forecast</h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={forecastData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="time" 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
            />
            <YAxis 
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="index" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 3 }}
              name="Charging Index"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Next Optimal Window */}
      {nextOptimalWindow && (
        <Card className="bg-gradient-to-br from-green-500/10 to-blue-500/10 border-green-400/30 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-green-500/20">
              <Clock className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex-1">
              <h4 className="text-white font-semibold mb-1">Next Optimal Charging Window</h4>
              <p className="text-slate-300 text-sm">
                {new Date(nextOptimalWindow.timestamp).toLocaleTimeString('en-FI', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })} - Index: {nextOptimalWindow.overallIndex.toFixed(0)}
              </p>
              <p className="text-slate-400 text-xs mt-1">
                {nextOptimalWindow.recommendationText}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-slate-800/50 border-white/10 p-3 text-center">
          <Zap className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Avg 24h</p>
          <p className="text-lg font-bold text-white">
            {forecast ? (forecast.reduce((sum, e) => sum + e.overallIndex, 0) / forecast.length).toFixed(0) : '-'}
          </p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-3 text-center">
          <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Peak Index</p>
          <p className="text-lg font-bold text-green-400">
            {forecast ? Math.max(...forecast.map(e => e.overallIndex)).toFixed(0) : '-'}
          </p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-3 text-center">
          <Clock className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Optimal Hours</p>
          <p className="text-lg font-bold text-white">
            {optimalWindows.length}
          </p>
        </Card>
      </div>
    </div>
  );
}
