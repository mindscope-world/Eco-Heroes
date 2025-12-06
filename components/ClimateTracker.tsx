import React from 'react';
import { Thermometer, AlertTriangle } from 'lucide-react';

interface ClimateTrackerProps {
  temperature: number;
}

const ClimateTracker: React.FC<ClimateTrackerProps> = ({ temperature }) => {
  // Normalize 0-4 range to percentage for the bar height
  const percentage = Math.min((temperature / 4) * 100, 100);
  
  // Determine color based on temp
  let colorClass = 'bg-eco-300';
  if (temperature > 1.5) colorClass = 'bg-yellow-400';
  if (temperature > 2.5) colorClass = 'bg-orange-500';
  if (temperature > 3.5) colorClass = 'bg-red-600';

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-stone-800/80 rounded-2xl border border-stone-600 shadow-2xl backdrop-blur-md w-full max-w-xs">
      <h2 className="text-xl font-display text-white mb-4 flex items-center gap-2">
        <Thermometer className="w-6 h-6" />
        Global Temp
      </h2>
      
      <div className="relative w-12 h-64 bg-stone-900 rounded-full border-4 border-stone-600 overflow-hidden">
        {/* Fill */}
        <div 
          className={`absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-in-out ${colorClass}`}
          style={{ height: `${percentage}%` }}
        />
        
        {/* Markers */}
        <div className="absolute top-[25%] left-0 w-full border-t border-white/30 text-[10px] text-right pr-1 text-white/50">3°C</div>
        <div className="absolute top-[50%] left-0 w-full border-t border-white/30 text-[10px] text-right pr-1 text-white/50">2°C</div>
        <div className="absolute top-[75%] left-0 w-full border-t border-white/30 text-[10px] text-right pr-1 text-white/50">1°C</div>
      </div>

      <div className="mt-4 text-center">
        <div className={`text-4xl font-bold font-mono ${temperature >= 3.5 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
          +{temperature.toFixed(1)}°C
        </div>
        {temperature >= 3.0 && (
          <div className="text-red-400 text-xs mt-2 flex items-center justify-center gap-1 font-bold animate-bounce">
             <AlertTriangle size={12}/> CRITICAL LEVEL
          </div>
        )}
        <div className="text-stone-400 text-xs mt-1">
          Collapse at +4.0°C
        </div>
      </div>
    </div>
  );
};

export default ClimateTracker;