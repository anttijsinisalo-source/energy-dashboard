import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, Activity, Battery, Repeat, Zap } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

export default function GridFlexibilityView() {
  const { data: currentFlex, isLoading: loadingCurrent } = trpc.demo.getGridFlexibility.useQuery(undefined, {
    refetchInterval: 5000,
  });
  
  const { data: history, isLoading: loadingHistory } = trpc.demo.getGridFlexibilityHistory.useQuery();

  const isLoading = loadingCurrent || loadingHistory;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!currentFlex) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No grid flexibility data available.</p>
      </div>
    );
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-400';
      case 'good': return 'text-blue-400';
      case 'moderate': return 'text-yellow-400';
      case 'limited': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'excellent': return 'from-green-500/20 to-emerald-500/20 border-green-400/50';
      case 'good': return 'from-blue-500/20 to-cyan-500/20 border-blue-400/50';
      case 'moderate': return 'from-yellow-500/20 to-orange-500/20 border-yellow-400/50';
      case 'limited': return 'from-red-500/20 to-pink-500/20 border-red-400/50';
      default: return 'from-slate-500/20 to-slate-500/20 border-slate-400/50';
    }
  };

  // Flexibility components for radar chart
  const radarData = [
    { 
      component: 'Demand Response', 
      value: (currentFlex.demandResponseCapacity / 1200) * 100,
      fullMark: 100 
    },
    { 
      component: 'Storage', 
      value: (currentFlex.storageAvailability / 1800) * 100,
      fullMark: 100 
    },
    { 
      component: 'Interconnectors', 
      value: (currentFlex.interconnectorCapacity / 3000) * 100,
      fullMark: 100 
    },
  ];

  // History chart data
  const historyData = history?.map((entry) => ({
    time: new Date(entry.timestamp).toLocaleTimeString('en-FI', { hour: '2-digit', minute: '2-digit' }),
    flexibility: entry.flexibilityIndex,
  })) || [];

  // Calculate statistics
  const avgFlex = history ? history.reduce((sum, e) => sum + e.flexibilityIndex, 0) / history.length : 0;
  const maxFlex = history ? Math.max(...history.map(e => e.flexibilityIndex)) : 0;
  const minFlex = history ? Math.min(...history.map(e => e.flexibilityIndex)) : 0;

  return (
    <div className="space-y-6">
      {/* Current Flexibility Index */}
      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-44 h-44 rounded-full bg-gradient-to-br ${getStatusBg(currentFlex.status)} border-4 mb-4`}>
          <div>
            <div className={`text-5xl font-bold ${getStatusColor(currentFlex.status)}`}>
              {currentFlex.flexibilityIndex.toFixed(0)}
            </div>
            <div className="text-slate-400 text-sm mt-2">Flexibility Index</div>
          </div>
        </div>
        <h3 className={`text-xl font-bold ${getStatusColor(currentFlex.status)} mb-1 uppercase tracking-wide`}>
          {currentFlex.status}
        </h3>
        <p className="text-slate-300">Grid flexibility status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flexibility Components */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Flexibility Resources</h4>
          
          <Card className="bg-slate-800/50 border-white/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <Repeat className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Demand Response</p>
                  <p className="text-xs text-slate-400">Load shifting capacity</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-400">
                  {currentFlex.demandResponseCapacity.toFixed(0)}
                </p>
                <p className="text-xs text-slate-400">MW</p>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-white/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <Battery className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Storage Availability</p>
                  <p className="text-xs text-slate-400">Battery + pumped hydro</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-400">
                  {currentFlex.storageAvailability.toFixed(0)}
                </p>
                <p className="text-xs text-slate-400">MW</p>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-white/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/20">
                  <Zap className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Interconnector Capacity</p>
                  <p className="text-xs text-slate-400">Cross-border links</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-400">
                  {currentFlex.interconnectorCapacity.toFixed(0)}
                </p>
                <p className="text-xs text-slate-400">MW</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Radar Chart */}
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Resource Distribution</h4>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis 
                dataKey="component" 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]}
                tick={{ fill: '#94a3b8' }}
              />
              <Radar 
                name="Capacity" 
                dataKey="value" 
                stroke="#10b981" 
                fill="#10b981" 
                fillOpacity={0.6} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value: number) => `${value.toFixed(0)}%`}
              />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* 24-Hour Trend */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-3">24-Hour Flexibility Trend</h4>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={historyData}>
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
            <Area 
              type="monotone" 
              dataKey="flexibility" 
              stroke="#10b981" 
              fill="#10b981"
              fillOpacity={0.3}
              strokeWidth={2}
              name="Flexibility Index"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <Activity className="w-5 h-5 text-blue-400 mx-auto mb-2" />
          <p className="text-sm text-slate-400 mb-1">24h Average</p>
          <p className="text-2xl font-bold text-white">{avgFlex.toFixed(0)}</p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <Activity className="w-5 h-5 text-green-400 mx-auto mb-2" />
          <p className="text-sm text-slate-400 mb-1">Peak Flexibility</p>
          <p className="text-2xl font-bold text-green-400">{maxFlex.toFixed(0)}</p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <Activity className="w-5 h-5 text-orange-400 mx-auto mb-2" />
          <p className="text-sm text-slate-400 mb-1">Minimum</p>
          <p className="text-2xl font-bold text-orange-400">{minFlex.toFixed(0)}</p>
        </Card>
      </div>

      {/* Info Card */}
      <Card className="bg-slate-800/50 border-white/10 p-4">
        <h4 className="text-sm font-medium text-slate-400 mb-2">What is Grid Flexibility?</h4>
        <p className="text-slate-300 text-sm leading-relaxed">
          Grid flexibility measures the power system's ability to respond to changes in electricity supply and demand. 
          Higher flexibility means better capacity to integrate renewable energy, manage peak loads, and maintain grid stability. 
          This is achieved through demand response programs, energy storage systems, and interconnections with neighboring grids.
        </p>
      </Card>
    </div>
  );
}
