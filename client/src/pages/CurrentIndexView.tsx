import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Loader2, Zap, TrendingUp, Leaf, Activity, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function CurrentIndexView() {
  const { data: currentIndex, isLoading, error } = trpc.energy.getCurrentIndex.useQuery(undefined, {
    refetchInterval: 60000, // Refresh every minute
  });

  const { data: optimalWindows } = trpc.energy.getOptimalWindows.useQuery({
    lookAheadHours: 24,
    minWindowHours: 2,
    maxWindows: 3,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  if (error || !currentIndex) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <AlertCircle className="w-16 h-16" />
        <p>No data available. Please refresh to fetch latest energy data.</p>
      </div>
    );
  }

  const getIndexColor = (index: number) => {
    if (index >= 85) return "text-green-400";
    if (index >= 70) return "text-green-500";
    if (index >= 55) return "text-yellow-400";
    if (index >= 40) return "text-orange-400";
    if (index >= 25) return "text-orange-500";
    return "text-red-400";
  };

  const getProgressColor = (index: number) => {
    if (index >= 85) return "bg-green-400";
    if (index >= 70) return "bg-green-500";
    if (index >= 55) return "bg-yellow-400";
    if (index >= 40) return "bg-orange-400";
    if (index >= 25) return "bg-orange-500";
    return "bg-red-400";
  };

  return (
    <div className="space-y-6">
      {/* Main Index Display */}
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-48 h-48 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-white/10 mb-4">
          <div>
            <div className={`text-6xl font-bold ${getIndexColor(currentIndex.overallIndex)}`}>
              {currentIndex.overallIndex.toFixed(0)}
            </div>
            <div className="text-slate-400 text-sm mt-1">/ 100</div>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">{currentIndex.recommendation.toUpperCase()}</h3>
        <p className="text-slate-300 text-lg">{currentIndex.recommendationText}</p>
      </div>

      {/* Component Scores */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <span className="text-slate-300 font-medium">Price Score</span>
          </div>
          <div className="text-2xl font-bold text-white mb-2">
            {currentIndex.components.priceScore.toFixed(0)}
          </div>
          <Progress 
            value={currentIndex.components.priceScore} 
            className="h-2"
          />
          <p className="text-xs text-slate-400 mt-2">40% weight</p>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-5 h-5 text-green-400" />
            <span className="text-slate-300 font-medium">Renewable Score</span>
          </div>
          <div className="text-2xl font-bold text-white mb-2">
            {currentIndex.components.renewableScore.toFixed(0)}
          </div>
          <Progress 
            value={currentIndex.components.renewableScore} 
            className="h-2"
          />
          <p className="text-xs text-slate-400 mt-2">30% weight</p>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-5 h-5 text-purple-400" />
            <span className="text-slate-300 font-medium">Load Score</span>
          </div>
          <div className="text-2xl font-bold text-white mb-2">
            {currentIndex.components.loadScore.toFixed(0)}
          </div>
          <Progress 
            value={currentIndex.components.loadScore} 
            className="h-2"
          />
          <p className="text-xs text-slate-400 mt-2">20% weight</p>
        </Card>

        <Card className="bg-slate-800/50 border-white/10 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-slate-300 font-medium">Stability Score</span>
          </div>
          <div className="text-2xl font-bold text-white mb-2">
            {currentIndex.components.stabilityScore.toFixed(0)}
          </div>
          <Progress 
            value={currentIndex.components.stabilityScore} 
            className="h-2"
          />
          <p className="text-xs text-slate-400 mt-2">10% weight</p>
        </Card>
      </div>

      {/* Optimal Charging Windows */}
      {optimalWindows && optimalWindows.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-white mb-3">Optimal Charging Windows (Next 24h)</h4>
          <div className="space-y-3">
            {optimalWindows.map((window, index) => (
              <Card key={index} className="bg-slate-800/50 border-white/10 p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-medium">
                        {new Date(window.startTime).toLocaleTimeString('en-FI', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                        {' - '}
                        {new Date(window.endTime).toLocaleTimeString('en-FI', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({window.durationHours}h)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {window.reasons.map((reason, i) => (
                        <span key={i} className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${getIndexColor(window.averageIndex)}`}>
                      {window.averageIndex.toFixed(0)}
                    </div>
                    <div className="text-xs text-slate-400">Index</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
