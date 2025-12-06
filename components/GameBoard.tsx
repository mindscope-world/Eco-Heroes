import React from 'react';
import { Space, Player, SpaceType, PlayerToken } from '../types';
import { Zap, Hexagon, AlertTriangle, MapPin, Factory, Car, Leaf, Ship, Bike } from 'lucide-react';

interface GameBoardProps {
  spaces: Space[];
  players: Player[];
  activePlayerId: number;
  diceValue: number;
  isRolling: boolean;
  globalTemp: number;
}

const PlayerTokenIcon: React.FC<{ token: PlayerToken; className?: string }> = ({ token, className }) => {
  switch (token) {
    case 'car': return <Car className={className} />;
    case 'leaf': return <Leaf className={className} />;
    case 'ship': return <Ship className={className} />;
    case 'bike': return <Bike className={className} />;
    default: return <div className={`w-3 h-3 rounded-full ${className}`} />;
  }
};

const ThreeDDice: React.FC<{ value: number; isRolling: boolean }> = ({ value, isRolling }) => {
  let transform = '';
  if (isRolling) {
      transform = `rotateX(${Math.random() * 720}deg) rotateY(${Math.random() * 720}deg)`;
  } else {
      switch(value) {
          case 1: transform = 'rotateY(0deg)'; break;
          case 2: transform = 'rotateX(90deg)'; break;
          case 3: transform = 'rotateY(90deg)'; break;
          case 4: transform = 'rotateY(-90deg)'; break;
          case 5: transform = 'rotateX(-90deg)'; break;
          case 6: transform = 'rotateY(180deg)'; break;
          default: transform = 'rotateY(0deg)';
      }
  }

  return (
    <div className="dice-scene" style={{ width: '50px', height: '50px' }}>
        <div className="dice-cube" style={{ transform }}>
            <div className="dice-face dice-face--1 flex gap-1"><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div>
            <div className="dice-face dice-face--2 flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div>
            <div className="dice-face dice-face--3 flex gap-1"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div>
            <div className="dice-face dice-face--4 flex flex-col justify-between py-2"><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div></div>
            <div className="dice-face dice-face--5 flex flex-col justify-between py-2"><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div><div className="w-2 h-2 bg-eco-dark rounded-full self-center"></div><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div></div>
            <div className="dice-face dice-face--6 flex flex-col justify-between py-2"><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div><div className="flex gap-3"><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div><div className="w-2 h-2 bg-eco-dark rounded-full"></div></div></div>
        </div>
    </div>
  );
};

const BoardSpace: React.FC<{ space: Space; playersHere: Player[]; activePlayerId: number }> = ({ space, playersHere, activePlayerId }) => {
  const getIcon = () => {
    switch (space.type) {
      case SpaceType.START: return <MapPin className="text-stone-500 w-3 h-3 md:w-4 md:h-4" />;
      case SpaceType.REGION: return <Hexagon className="text-eco-green w-3 h-3 md:w-4 md:h-4" />;
      case SpaceType.PROJECT: return <Factory className="text-purple-600 w-3 h-3 md:w-4 md:h-4" />;
      case SpaceType.EVENT: return <Zap className="text-eco-blue w-3 h-3 md:w-4 md:h-4" />;
      case SpaceType.DISASTER: return <AlertTriangle className="text-eco-red w-3 h-3 md:w-4 md:h-4" />;
      default: return <MapPin />;
    }
  };

  const isOwned = !!space.ownerId;

  return (
    <div className={`
      relative flex flex-col items-center justify-center p-1 rounded-lg h-full w-full
      transition-all duration-200 hover:-translate-y-1 hover:shadow-xl group
      ${space.color} shadow-md border-b-4 
      ${isOwned ? 'border-eco-green shadow-eco-green/10' : 'border-black/10'}
    `}>
      {/* Icon Badge */}
      <div className="absolute -top-2 -right-2 p-1 bg-white rounded-full shadow-sm z-10 scale-75 md:scale-100">
        {getIcon()}
      </div>
      
      {/* Space Name */}
      <div className="text-[7px] md:text-[9px] font-display font-bold text-center uppercase tracking-tight text-stone-800 leading-none px-1">
        {space.name}
      </div>
      
      {/* Cost / Status */}
      {space.cost && !isOwned && (
        <div className="mt-1 text-[7px] md:text-[8px] font-mono bg-stone-900/10 px-1 py-0.5 rounded text-stone-900 font-bold">
          ${space.cost}
        </div>
      )}
      {isOwned && (
        <div className="mt-1 text-[6px] md:text-[8px] font-bold text-eco-green px-1 py-0.5 bg-eco-dark rounded">
          OWNED
        </div>
      )}

      {/* Players on Space */}
      {playersHere.length > 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
           <div className="grid grid-cols-2 gap-1">
             {playersHere.map(p => {
               const isActive = p.id === activePlayerId;
               return (
                 <div 
                   key={p.id} 
                   className={`
                      relative flex items-center justify-center w-6 h-6 md:w-8 md:h-8 rounded-full 
                      ${p.color} border-2 border-white shadow-[0_3px_0_rgba(0,0,0,0.2)]
                      transition-transform duration-300
                      ${isActive ? 'scale-110 -translate-y-1 z-30 ring-2 ring-white ring-offset-2 ring-offset-eco-green' : 'z-20'}
                   `}
                 >
                     <PlayerTokenIcon token={p.token} className="w-3 h-3 md:w-5 md:h-5 text-white drop-shadow-sm" />
                 </div>
               );
             })}
           </div>
        </div>
      )}
    </div>
  );
};

const GameBoard: React.FC<GameBoardProps> = ({ spaces, players, activePlayerId, diceValue, isRolling, globalTemp }) => {
  const topRow = spaces.slice(0, 6);
  const rightCol = spaces.slice(6, 10);
  const bottomRow = spaces.slice(10, 16).reverse();
  const leftCol = spaces.slice(16, 20).reverse();

  // Climate Reactor calculations
  const dangerLevel = Math.min((globalTemp / 4) * 100, 100);
  let reactorColor = 'text-eco-green';
  let glowColor = 'shadow-eco-green/50';
  if (globalTemp > 1.5) { reactorColor = 'text-eco-yellow'; glowColor = 'shadow-eco-yellow/50'; }
  if (globalTemp > 2.5) { reactorColor = 'text-orange-500'; glowColor = 'shadow-orange-500/50'; }
  if (globalTemp > 3.5) { reactorColor = 'text-eco-red'; glowColor = 'shadow-eco-red/50'; }

  return (
    // 2D Flat Layout - constrained by viewport min dimension (vmin) to ensure it fits without scrolling
    <div className="relative w-full h-full max-w-[90vmin] max-h-[90vmin] aspect-square p-2 md:p-6 bg-eco-surface rounded-[40px] shadow-2xl border border-white/5 mx-auto">
        
        {/* Grid Container */}
        <div className="grid grid-cols-6 grid-rows-6 gap-1.5 md:gap-3 h-full w-full">
          
          {/* Top Row */}
          {topRow.map((space) => (
            <div key={space.id} className="col-span-1 row-span-1">
               <BoardSpace space={space} playersHere={players.filter(p => p.position === space.id)} activePlayerId={activePlayerId} />
            </div>
          ))}

          {/* Right Column */}
          {rightCol.map((space, i) => (
            <div key={space.id} className="col-start-6 row-span-1" style={{ gridRowStart: i + 2 }}>
               <BoardSpace space={space} playersHere={players.filter(p => p.position === space.id)} activePlayerId={activePlayerId} />
            </div>
          ))}

          {/* Bottom Row */}
          {bottomRow.map((space, i) => (
            <div key={space.id} className="col-span-1 row-span-1 row-start-6" style={{ gridColumnStart: 6 - i }}>
               <BoardSpace space={space} playersHere={players.filter(p => p.position === space.id)} activePlayerId={activePlayerId} />
            </div>
          ))}

          {/* Left Column */}
          {leftCol.map((space, i) => (
            <div key={space.id} className="col-start-1 row-span-1" style={{ gridRowStart: 5 - i }}>
               <BoardSpace space={space} playersHere={players.filter(p => p.position === space.id)} activePlayerId={activePlayerId} />
            </div>
          ))}

          {/* Center Area: Reactor & Dice */}
          <div className="col-start-2 col-end-6 row-start-2 row-end-6 relative flex flex-col items-center justify-center pointer-events-none">
               
               {/* 2D Reactor Core Visualization */}
               <div className={`
                 relative w-48 h-48 md:w-64 md:h-64 rounded-full 
                 border-4 border-dashed border-stone-700/50 
                 flex items-center justify-center
                 transition-all duration-1000 ${isRolling ? 'animate-spin-slow' : ''}
               `}>
                   {/* Inner Glow */}
                   <div className={`absolute inset-4 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-[0_0_60px_rgba(0,0,0,0)] ${glowColor} transition-shadow duration-1000`}></div>
                   
                   {/* Temp Display */}
                   <div className="absolute top-8 flex flex-col items-center z-10">
                      <div className="text-[10px] md:text-xs font-mono uppercase text-stone-500 tracking-widest">Global Temp</div>
                      <div className={`text-2xl md:text-3xl font-mono font-bold ${reactorColor} transition-colors duration-1000`}>
                        +{globalTemp.toFixed(2)}°C
                      </div>
                   </div>

                   {/* Center Dice Placement */}
                   <div className="z-20 transform scale-125 md:scale-150 mt-4 perspective-1000">
                      {/* Rotate container to give isometric look to the dice */}
                      <div className="transform rotate-x-[45deg] rotate-z-[45deg] transition-transform duration-500 hover:scale-110">
                         <ThreeDDice value={diceValue} isRolling={isRolling} />
                      </div>
                   </div>
               </div>

          </div>

        </div>
    </div>
  );
};

export default GameBoard;