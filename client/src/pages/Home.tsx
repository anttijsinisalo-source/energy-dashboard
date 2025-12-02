import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Zap, TrendingUp, Leaf, Activity } from "lucide-react";
import EnergyMixView from "./EnergyMixView";
import EmissionsPriceView from "./EmissionsPriceView";
import ChargingIndexView from "./ChargingIndexView";
import GridFlexibilityView from "./GridFlexibilityView";

const views = [
  {
    id: 1,
    title: "EV Charging Index",
    icon: Zap,
    component: ChargingIndexView,
    description: "Optimal charging recommendation"
  },
  {
    id: 2,
    title: "Energy Mix",
    icon: Leaf,
    component: EnergyMixView,
    description: "Finland generation breakdown"
  },
  {
    id: 3,
    title: "Price & Emissions",
    icon: TrendingUp,
    component: EmissionsPriceView,
    description: "Cost and environmental impact"
  },
  {
    id: 4,
    title: "Grid Flexibility",
    icon: Activity,
    component: GridFlexibilityView,
    description: "System flexibility metrics"
  }
];

export default function Home() {
  const [currentView, setCurrentView] = useState(0);

  const handleNext = () => {
    setCurrentView((prev) => (prev + 1) % views.length);
  };

  const handlePrev = () => {
    setCurrentView((prev) => (prev - 1 + views.length) % views.length);
  };

  const handleDotClick = (index: number) => {
    setCurrentView(index);
  };

  const CurrentComponent = views[currentView]!.component;
  const CurrentIcon = views[currentView]!.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Energy Dashboard</h1>
              <p className="text-sm text-slate-400">Finland Energy Data & EV Charging Optimizer</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* View Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <CurrentIcon className="w-8 h-8 text-green-400" />
            <h2 className="text-3xl font-bold text-white">{views[currentView]!.title}</h2>
          </div>
          <p className="text-slate-400">{views[currentView]!.description}</p>
        </div>

        {/* Carousel Container */}
        <div className="relative max-w-6xl mx-auto">
          {/* Navigation Buttons */}
          <Button
            onClick={handlePrev}
            variant="ghost"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 z-10 bg-black/40 hover:bg-black/60 text-white border border-white/20"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>

          <Button
            onClick={handleNext}
            variant="ghost"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 z-10 bg-black/40 hover:bg-black/60 text-white border border-white/20"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>

          {/* View Content */}
          <Card className="bg-black/40 border-white/10 backdrop-blur-sm p-8 min-h-[600px]">
            <CurrentComponent />
          </Card>

          {/* Dot Navigation */}
          <div className="flex justify-center gap-2 mt-6">
            {views.map((view, index) => (
              <button
                key={view.id}
                onClick={() => handleDotClick(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentView
                    ? "bg-green-400 w-8"
                    : "bg-white/30 hover:bg-white/50"
                }`}
                aria-label={`Go to ${view.title}`}
              />
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 max-w-6xl mx-auto">
          {views.map((view, index) => {
            const Icon = view.icon;
            return (
              <Card
                key={view.id}
                onClick={() => setCurrentView(index)}
                className={`p-4 cursor-pointer transition-all ${
                  index === currentView
                    ? "bg-gradient-to-br from-green-500/20 to-blue-500/20 border-green-400/50"
                    : "bg-black/20 border-white/10 hover:bg-black/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${index === currentView ? "text-green-400" : "text-slate-400"}`} />
                  <div>
                    <p className={`font-medium ${index === currentView ? "text-white" : "text-slate-300"}`}>
                      {view.title}
                    </p>
                    <p className="text-xs text-slate-500">{view.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>Demo dashboard with simulated real-time data | Navigate with arrows or click view cards</p>
        </div>
      </footer>
    </div>
  );
}
