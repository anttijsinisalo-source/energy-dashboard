import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle, Wind, Sun, Droplet, Zap, Flame } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function EnergyMixView() {
  const { data: energyMix, isLoading } = trpc.demo.getEnergyMix.useQuery(undefined, {
    refetchInterval: 5000, // Refresh every 5 seconds for demo
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (!energyMix) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No energy mix data available.</p>
      </div>
    );
  }

  const totalGeneration = energyMix.wind + energyMix.solar + energyMix.hydro + energyMix.nuclear + energyMix.fossil;
  const renewableGeneration = energyMix.wind + energyMix.solar + energyMix.hydro;
  const renewablePercentage = (renewableGeneration / totalGeneration) * 100;

  // Prepare pie chart data
  const pieData = [
    { name: 'Wind', value: energyMix.wind, color: '#10b981' },
    { name: 'Solar', value: energyMix.solar, color: '#f59e0b' },
    { name: 'Hydro', value: energyMix.hydro, color: '#3b82f6' },
    { name: 'Nuclear', value: energyMix.nuclear, color: '#8b5cf6' },
    { name: 'Fossil', value: energyMix.fossil, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const generationSources = [
    { 
      name: 'Wind Power', 
      value: energyMix.wind, 
      percentage: (energyMix.wind / totalGeneration) * 100,
      icon: Wind,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      isRenewable: true
    },
    { 
      name: 'Solar Power', 
      value: energyMix.solar, 
      percentage: (energyMix.solar / totalGeneration) * 100,
      icon: Sun,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
      isRenewable: true
    },
    { 
      name: 'Hydro Power', 
      value: energyMix.hydro, 
      percentage: (energyMix.hydro / totalGeneration) * 100,
      icon: Droplet,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
      isRenewable: true
    },
    { 
      name: 'Nuclear', 
      value: energyMix.nuclear, 
      percentage: (energyMix.nuclear / totalGeneration) * 100,
      icon: Zap,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
      isRenewable: false
    },
    { 
      name: 'Fossil Fuels', 
      value: energyMix.fossil, 
      percentage: (energyMix.fossil / totalGeneration) * 100,
      icon: Flame,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      isRenewable: false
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
        <h3 className="text-xl font-bold text-white mb-1">Finland Energy Mix</h3>
        <p className="text-slate-400">Real-time generation breakdown</p>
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
                        {source.isRenewable && <span className="ml-2 text-green-400">• Renewable</span>}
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
          <p className="text-2xl font-bold text-orange-400">{(energyMix.nuclear + energyMix.fossil).toFixed(0)}</p>
          <p className="text-xs text-slate-400">MW</p>
        </Card>
      </div>
    </div>
  );
}
