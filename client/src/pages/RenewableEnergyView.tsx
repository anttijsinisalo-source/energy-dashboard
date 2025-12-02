import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, Wind, Sun, Droplet, Zap } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function RenewableEnergyView() {
  const { data: generation, isLoading } = trpc.energy.getGeneration.useQuery({ hours: 1 });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!generation || generation.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No generation data available. Please refresh to fetch latest data.</p>
      </div>
    );
  }

  // Aggregate generation by type (latest actual values only)
  const actualGeneration = generation.filter(g => g.isForecast === 0);
  const genByType = actualGeneration.reduce((acc, g) => {
    if (!acc[g.generationType]) {
      acc[g.generationType] = 0;
    }
    acc[g.generationType] = Math.max(acc[g.generationType], g.generationMw);
    return acc;
  }, {} as Record<string, number>);

  const wind = genByType.wind || 0;
  const solar = genByType.solar || 0;
  const hydro = genByType.hydro || 0;
  const nuclear = genByType.nuclear || 0;
  const fossil = genByType.fossil || 0;

  const totalGeneration = wind + solar + hydro + nuclear + fossil;
  const renewableGeneration = wind + solar + hydro;
  const renewablePercentage = totalGeneration > 0 ? (renewableGeneration / totalGeneration) * 100 : 0;

  // Prepare pie chart data
  const pieData = [
    { name: 'Wind', value: wind, color: '#10b981' },
    { name: 'Solar', value: solar, color: '#f59e0b' },
    { name: 'Hydro', value: hydro, color: '#3b82f6' },
    { name: 'Nuclear', value: nuclear, color: '#8b5cf6' },
    { name: 'Fossil', value: fossil, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const generationSources = [
    { 
      name: 'Wind Power', 
      value: wind, 
      percentage: totalGeneration > 0 ? (wind / totalGeneration) * 100 : 0,
      icon: Wind,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20'
    },
    { 
      name: 'Solar Power', 
      value: solar, 
      percentage: totalGeneration > 0 ? (solar / totalGeneration) * 100 : 0,
      icon: Sun,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20'
    },
    { 
      name: 'Hydro Power', 
      value: hydro, 
      percentage: totalGeneration > 0 ? (hydro / totalGeneration) * 100 : 0,
      icon: Droplet,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20'
    },
    { 
      name: 'Nuclear', 
      value: nuclear, 
      percentage: totalGeneration > 0 ? (nuclear / totalGeneration) * 100 : 0,
      icon: Zap,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20'
    },
    { 
      name: 'Fossil Fuels', 
      value: fossil, 
      percentage: totalGeneration > 0 ? (fossil / totalGeneration) * 100 : 0,
      icon: Zap,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Renewable Percentage */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-40 h-40 rounded-full bg-gradient-to-br from-green-500/20 to-blue-500/20 border-4 border-green-400/50 mb-4">
          <div>
            <div className="text-5xl font-bold text-green-400">
              {renewablePercentage.toFixed(0)}%
            </div>
            <div className="text-slate-400 text-sm mt-1">Renewable</div>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white mb-1">Current Energy Mix</h3>
        <p className="text-slate-400">Real-time generation data from Finland</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Generation Distribution</h4>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value: number) => `${value.toFixed(0)} MW`}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Generation Sources List */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-400 mb-3">Power Generation by Source</h4>
          {generationSources.map((source) => {
            const Icon = source.icon;
            return (
              <Card key={source.name} className="bg-slate-800/50 border-white/10 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${source.bgColor}`}>
                      <Icon className={`w-5 h-5 ${source.color}`} />
                    </div>
                    <div>
                      <p className="text-white font-medium">{source.name}</p>
                      <p className="text-xs text-slate-400">
                        {source.percentage.toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${source.color}`}>
                      {source.value.toFixed(0)}
                    </p>
                    <p className="text-xs text-slate-400">MW</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <p className="text-sm text-slate-400 mb-1">Total Generation</p>
          <p className="text-2xl font-bold text-white">{totalGeneration.toFixed(0)}</p>
          <p className="text-xs text-slate-400">MW</p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <p className="text-sm text-slate-400 mb-1">Renewable</p>
          <p className="text-2xl font-bold text-green-400">{renewableGeneration.toFixed(0)}</p>
          <p className="text-xs text-slate-400">MW</p>
        </Card>
        <Card className="bg-slate-800/50 border-white/10 p-4 text-center">
          <p className="text-sm text-slate-400 mb-1">Non-Renewable</p>
          <p className="text-2xl font-bold text-orange-400">{(nuclear + fossil).toFixed(0)}</p>
          <p className="text-xs text-slate-400">MW</p>
        </Card>
      </div>
    </div>
  );
}
