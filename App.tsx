import React, { useState, useEffect } from 'react';
import { GameState, Player, SpaceType, ResourceType, EventCard, Space } from './types';
import { INITIAL_SPACES, INITIAL_PLAYERS, EVENTS } from './constants';
import GameBoard from './components/GameBoard';
import { Dices, Coins, Zap, Box, Trophy, AlertTriangle, ArrowRight, ChevronDown, ChevronUp, Info, Globe, Menu, User, Car, Leaf } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    players: INITIAL_PLAYERS,
    currentPlayerIndex: 0,
    globalTemperature: 0.5,
    spaces: INITIAL_SPACES,
    turnPhase: 'ROLL',
    diceRoll: null,
    lastLog: "Welcome to Eco Heroes! Player 1, start the game.",
    winnerId: null,
  });

  const [activeEvent, setActiveEvent] = useState<EventCard | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [visualRoll, setVisualRoll] = useState(1);
  const [targetPosition, setTargetPosition] = useState<number | null>(null);
  const [showSpaceDetails, setShowSpaceDetails] = useState(true);
  const [showPlayerList, setShowPlayerList] = useState(true);

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const currentSpace = gameState.spaces[currentPlayer.position];

  const logMessage = (msg: string) => {
    setGameState(prev => ({ ...prev, lastLog: msg }));
  };

  // --- Movement Animation Effect ---
  useEffect(() => {
    if (targetPosition === null) return;

    const player = gameState.players[gameState.currentPlayerIndex];
    
    // Check if arrived
    if (player.position === targetPosition) {
        setTargetPosition(null); // Stop moving logic
        setShowSpaceDetails(true); // Auto-expand info when landing
        
        // Small delay before triggering arrival logic for visual clarity
        setTimeout(() => {
            handleSpaceArrival(gameState.spaces[targetPosition], player);
        }, 300);

    } else {
        // Move one step forward
        const timer = setTimeout(() => {
            setGameState(prev => {
                const updatedPlayers = [...prev.players];
                const currentP = updatedPlayers[prev.currentPlayerIndex];
                
                const nextPos = (currentP.position + 1) % prev.spaces.length;
                
                updatedPlayers[prev.currentPlayerIndex] = { 
                    ...currentP, 
                    position: nextPos 
                };
                
                return { ...prev, players: updatedPlayers };
            });
        }, 250); // Faster step

        return () => clearTimeout(timer);
    }
  }, [targetPosition, gameState.players, gameState.currentPlayerIndex]);


  // --- Actions ---

  const handleRollDice = () => {
    if (gameState.turnPhase !== 'ROLL' || isRolling || targetPosition !== null) return;

    setIsRolling(true);
    
    // Just trigger state, the component handles visual spin
    // Determine result after delay
    setTimeout(() => {
        finalizeMove();
    }, 1000);
  };

  const finalizeMove = () => {
    const roll = Math.floor(Math.random() * 6) + 1;
    setVisualRoll(roll);
    setIsRolling(false);

    const newPosition = (currentPlayer.position + roll) % gameState.spaces.length;
    setTargetPosition(newPosition);

    setGameState(prev => ({
      ...prev,
      diceRoll: roll,
      lastLog: `${currentPlayer.name} rolled a ${roll}!`
    }));
  };

  const handleSpaceArrival = (space: Space, player: Player) => {
    let nextPhase: GameState['turnPhase'] = 'ACT';
    let logAppend = `Landed on ${space.name}.`;

    if (space.type === SpaceType.EVENT) {
      const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      setActiveEvent(event);
      nextPhase = 'EVENT';
      logAppend += " Event triggered!";
    } else if (space.type === SpaceType.DISASTER) {
        logAppend += " DISASTER strikes!";
        applyGlobalTempChange(space.tempImpact || 0.1);
    } else if (space.ownerId && space.ownerId !== player.id) {
        payRent(space, player);
        logAppend += " Rent paid.";
    }

    setGameState(prev => ({
        ...prev,
        turnPhase: nextPhase,
        lastLog: `${player.name} ${logAppend}`
    }));
  };

  const applyGlobalTempChange = (delta: number) => {
    setGameState(prev => {
        const newTemp = Math.max(0, Math.min(4.0, prev.globalTemperature + delta));
        
        // Check Game Over Loss
        if (newTemp >= 4.0) {
            return { ...prev, globalTemperature: newTemp, turnPhase: 'GAME_OVER', lastLog: 'Global Temperature reached +4°C. ECOSYSTEM COLLAPSE. Everyone loses.' };
        }
        
        return {
            ...prev,
            globalTemperature: newTemp
        };
    });
  };

  const payRent = (space: Space, payer: Player) => {
      if (!space.rent || !space.ownerId) return;
      const ownerIndex = gameState.players.findIndex(p => p.id === space.ownerId);
      const rentAmount = space.rent;

      if (payer.resources.Finance >= rentAmount) {
          const newPlayers = [...gameState.players];
          newPlayers[gameState.currentPlayerIndex].resources.Finance -= rentAmount;
          newPlayers[ownerIndex].resources.Finance += rentAmount;
          
          setGameState(prev => ({
              ...prev,
              players: newPlayers,
              lastLog: `${payer.name} paid ${rentAmount} Finance to ${newPlayers[ownerIndex].name}.`
          }));
      } else {
          logMessage(`${payer.name} couldn't afford rent!`);
      }
  };

  const handleBuySpace = () => {
    if (gameState.turnPhase !== 'ACT') return;
    if (!currentSpace.cost) return;
    if (currentSpace.ownerId) return;

    if (currentPlayer.resources.Finance >= currentSpace.cost) {
        const newPlayers = [...gameState.players];
        newPlayers[gameState.currentPlayerIndex].resources.Finance -= currentSpace.cost;
        newPlayers[gameState.currentPlayerIndex].score += 10; 

        const newSpaces = [...gameState.spaces];
        newSpaces[currentPlayer.position] = { ...currentSpace, ownerId: currentPlayer.id };

        setGameState(prev => ({
            ...prev,
            players: newPlayers,
            spaces: newSpaces,
            lastLog: `${currentPlayer.name} purchased ${currentSpace.name}!`
        }));
        
        if (currentSpace.type === SpaceType.PROJECT && currentSpace.tempImpact) {
            applyGlobalTempChange(currentSpace.tempImpact);
            logMessage(`New Project reduces temp by ${Math.abs(currentSpace.tempImpact)}°C`);
        }
    } else {
        logMessage("Not enough Finance!");
    }
  };

  const handleEventResolve = () => {
      if (!activeEvent) return;
      
      applyGlobalTempChange(activeEvent.tempChange);
      
      if (activeEvent.resourceChange) {
          const newPlayers = [...gameState.players];
          const type = activeEvent.resourceChange.type;
          newPlayers[gameState.currentPlayerIndex].resources[type] += activeEvent.resourceChange.amount;
          setGameState(prev => ({ ...prev, players: newPlayers }));
      }

      logMessage(`Event: ${activeEvent.title} resolved.`);
      setActiveEvent(null);
      setGameState(prev => ({ ...prev, turnPhase: 'ACT' })); 
  };

  const handleEndTurn = () => {
    const nextIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    let tempIncrease = 0;
    if (nextIndex === 0) {
        tempIncrease = 0.05; 
    }

    setGameState(prev => {
        const nextTemp = Math.min(4.0, prev.globalTemperature + tempIncrease);
         if (nextTemp >= 4.0) {
            return { ...prev, globalTemperature: nextTemp, turnPhase: 'GAME_OVER', lastLog: 'Global Temperature reached +4°C. GAME OVER.' };
        }
        return {
            ...prev,
            currentPlayerIndex: nextIndex,
            turnPhase: 'ROLL',
            diceRoll: null,
            globalTemperature: nextTemp,
            lastLog: nextIndex === 0 ? `New Round! Temp rose by ${tempIncrease.toFixed(2)}°C. ${prev.players[0].name}'s turn.` : `${prev.players[nextIndex].name}'s turn.`
        };
    });
    setVisualRoll(1); 
  };

  // --- UI Components ---

  const ResourceBadge = ({ icon: Icon, value, color, label }: any) => (
    <div className="flex flex-col items-center justify-center bg-black/30 rounded-lg p-2 min-w-[70px] backdrop-blur-sm border border-white/5">
        <Icon size={16} className={`${color} mb-1`} />
        <span className="text-white font-mono font-bold text-lg leading-none">{value}</span>
        <span className="text-[9px] uppercase text-stone-400 mt-1">{label}</span>
    </div>
  );

  return (
    <div className="relative h-screen w-full bg-eco-dark flex flex-col overflow-hidden">
      
      {/* --- Top HUD --- */}
      <header className="z-30 w-full glass-panel border-b border-white/10 px-6 py-2 shrink-0 flex justify-between items-center shadow-2xl">
        <div className="flex items-center gap-4">
             <div className="bg-eco-green p-2 rounded-lg shadow-lg shadow-eco-green/20">
                <Globe className="text-white w-6 h-6" />
             </div>
             <div>
                <h1 className="font-display font-bold text-white text-lg tracking-wide leading-none">ECO HEROES</h1>
                <div className="flex items-center gap-2 mt-1">
                   <span className="text-xs text-eco-green font-mono uppercase">Day {Math.floor(gameState.globalTemperature * 10)}</span>
                   <span className="text-[10px] text-stone-400">|</span>
                   <span className="text-xs text-stone-400">{gameState.lastLog.substring(0, 40)}...</span>
                </div>
             </div>
        </div>

        {/* Center Temp Gauge */}
        <div className="hidden md:flex flex-col items-center w-1/3">
             <div className="w-full flex justify-between text-[10px] font-mono text-stone-400 mb-1 px-1">
                 <span>SAFE</span>
                 <span>CRITICAL</span>
             </div>
             <div className="w-full h-3 bg-stone-800 rounded-full overflow-hidden border border-stone-600 relative">
                 <div 
                   className={`h-full transition-all duration-1000 ease-out ${gameState.globalTemperature > 3 ? 'bg-eco-red animate-pulse' : 'bg-gradient-to-r from-eco-green via-eco-yellow to-orange-500'}`}
                   style={{ width: `${(gameState.globalTemperature / 4) * 100}%` }}
                 />
                 <div className="absolute top-0 bottom-0 w-[1px] bg-white/30 left-[50%]"></div>
                 <div className="absolute top-0 bottom-0 w-[1px] bg-white/30 left-[75%]"></div>
             </div>
             <div className="mt-1 font-mono font-bold text-eco-yellow text-sm">
                 +{gameState.globalTemperature.toFixed(2)}°C
             </div>
        </div>

        {/* Active Player Resources */}
        <div className="flex gap-2">
            <ResourceBadge icon={Coins} value={currentPlayer.resources.Finance} color="text-eco-yellow" label="Funds" />
            <ResourceBadge icon={Zap} value={currentPlayer.resources.Energy} color="text-eco-blue" label="Energy" />
            <ResourceBadge icon={Box} value={currentPlayer.resources.Materials} color="text-orange-400" label="Mats" />
        </div>
      </header>


      {/* --- Main Viewport (Board) --- */}
      <main className="flex-grow min-h-0 relative flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-eco-surface to-eco-dark overflow-hidden py-4">
         {/* Background Elements */}
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
         <div className="absolute top-20 left-20 w-64 h-64 bg-eco-green/10 rounded-full blur-[100px] pointer-events-none"></div>
         <div className="absolute bottom-20 right-20 w-96 h-96 bg-eco-blue/10 rounded-full blur-[100px] pointer-events-none"></div>
         
         {/* The 3D Board */}
         <div className="w-full h-full flex items-center justify-center">
            <GameBoard 
                spaces={gameState.spaces} 
                players={gameState.players} 
                activePlayerId={currentPlayer.id} 
                diceValue={visualRoll}
                isRolling={isRolling}
                globalTemp={gameState.globalTemperature}
            />
         </div>

         {/* Right Drawer: Player List */}
         <div className={`absolute top-4 right-4 w-64 glass-panel rounded-xl transition-transform duration-300 z-50 ${showPlayerList ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'}`}>
             <button 
                onClick={() => setShowPlayerList(!showPlayerList)}
                className="absolute left-[-40px] top-4 bg-eco-surface p-2 rounded-l-lg border-l border-t border-b border-white/10 text-stone-400 hover:text-white"
             >
                <User size={20} />
             </button>
             <div className="p-4">
                 <h3 className="font-display text-sm uppercase tracking-widest text-stone-400 mb-3">Players</h3>
                 <div className="space-y-3">
                     {gameState.players.map(p => (
                         <div key={p.id} className={`flex items-center gap-3 p-2 rounded-lg ${p.id === currentPlayer.id ? 'bg-white/10 border border-white/20' : 'opacity-60'}`}>
                             <div className={`w-8 h-8 rounded-full flex items-center justify-center ${p.color} text-white shadow-lg`}>
                                 <User size={14} />
                             </div>
                             <div>
                                 <div className="font-bold text-sm text-white">{p.name}</div>
                                 <div className="text-[10px] text-stone-400">{p.character}</div>
                             </div>
                             <div className="ml-auto text-xs font-mono text-eco-green">
                                 {p.score}pts
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
         </div>

         {/* Left Drawer: Current Location Info */}
         <div className={`absolute top-4 left-4 w-72 glass-panel rounded-xl transition-transform duration-300 z-50 ${showSpaceDetails ? 'translate-x-0' : 'translate-x-[calc(-100%-16px)]'}`}>
             <button 
                onClick={() => setShowSpaceDetails(!showSpaceDetails)}
                className="absolute right-[-40px] top-4 bg-eco-surface p-2 rounded-r-lg border-r border-t border-b border-white/10 text-stone-400 hover:text-white"
             >
                <Info size={20} />
             </button>
             
             <div className="p-5">
                 <div className="flex justify-between items-start mb-2">
                     <h2 className="font-display font-bold text-xl text-white leading-none">{currentSpace.name}</h2>
                     <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold ${currentSpace.ownerId ? 'bg-eco-green text-eco-dark' : 'bg-stone-700 text-stone-400'}`}>
                        {currentSpace.type}
                     </span>
                 </div>
                 <p className="text-xs text-stone-300 leading-relaxed mb-4 border-l-2 border-eco-green pl-3">
                     {currentSpace.description}
                 </p>
                 
                 <div className="grid grid-cols-2 gap-3">
                     {currentSpace.cost && (
                         <div className="bg-black/20 p-2 rounded">
                             <div className="text-[9px] uppercase text-stone-500">Acquire Cost</div>
                             <div className="text-eco-yellow font-mono font-bold">${currentSpace.cost}</div>
                         </div>
                     )}
                     {currentSpace.rent && (
                         <div className="bg-black/20 p-2 rounded">
                             <div className="text-[9px] uppercase text-stone-500">Yield / Rent</div>
                             <div className="text-eco-blue font-mono font-bold">${currentSpace.rent}</div>
                         </div>
                     )}
                     {currentSpace.tempImpact && (
                         <div className="bg-black/20 p-2 rounded col-span-2">
                             <div className="text-[9px] uppercase text-stone-500">Climate Impact</div>
                             <div className={`font-mono font-bold flex items-center gap-1 ${currentSpace.tempImpact < 0 ? 'text-eco-green' : 'text-eco-red'}`}>
                                 {currentSpace.tempImpact > 0 ? <AlertTriangle size={12}/> : <Leaf size={12}/>}
                                 {currentSpace.tempImpact > 0 ? '+' : ''}{currentSpace.tempImpact}°C
                             </div>
                         </div>
                     )}
                 </div>
             </div>
         </div>
      </main>


      {/* --- Bottom Command Deck --- */}
      <footer className="z-30 w-full glass-panel border-t border-white/10 px-4 py-3 shrink-0 flex justify-center items-center gap-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          {gameState.turnPhase === 'GAME_OVER' ? (
              <div className="text-center">
                  <h2 className="text-3xl font-display font-bold text-eco-red mb-2">ECOSYSTEM COLLAPSE</h2>
                  <p className="text-stone-400">Humanity failed to keep warming below 4°C.</p>
                  <button onClick={() => window.location.reload()} className="mt-4 px-6 py-2 bg-white text-black font-bold rounded hover:bg-stone-200">Restart Simulation</button>
              </div>
          ) : (
              <>
                  {/* Action: Roll */}
                  <button 
                    onClick={handleRollDice}
                    disabled={gameState.turnPhase !== 'ROLL' || isRolling || targetPosition !== null}
                    className={`
                        h-14 px-8 rounded-2xl font-display font-bold text-lg tracking-wider transition-all duration-200 flex items-center gap-3 shadow-xl
                        ${gameState.turnPhase === 'ROLL' && targetPosition === null && !isRolling
                            ? 'bg-eco-yellow text-eco-dark hover:scale-105 hover:bg-yellow-300 shadow-eco-yellow/20' 
                            : 'bg-stone-800 text-stone-600 cursor-not-allowed border border-white/5'}
                    `}
                  >
                      <Dices size={24} className={isRolling ? 'animate-spin' : ''} />
                      {isRolling ? 'ROLLING...' : 'ROLL DICE'}
                  </button>

                  {/* Divider */}
                  <div className="w-[1px] h-12 bg-white/10 mx-2"></div>

                  {/* Contextual Action (Buy/Pass) */}
                  <div className="flex flex-col md:flex-row gap-3">
                      <button 
                        onClick={handleBuySpace}
                        disabled={gameState.turnPhase !== 'ACT' || !!currentSpace.ownerId || !currentSpace.cost || currentPlayer.resources.Finance < currentSpace.cost || targetPosition !== null}
                        className={`
                            h-14 px-6 rounded-2xl font-bold transition-all duration-200 flex flex-col items-center justify-center min-w-[140px] border
                            ${gameState.turnPhase === 'ACT' && !currentSpace.ownerId && currentSpace.cost && currentPlayer.resources.Finance >= currentSpace.cost && targetPosition === null
                                ? 'bg-eco-green border-eco-green text-white hover:bg-emerald-500 hover:-translate-y-1 shadow-lg shadow-eco-green/20' 
                                : 'bg-stone-800/50 border-white/5 text-stone-500 cursor-not-allowed'}
                        `}
                      >
                         <span className="text-xs uppercase tracking-wider">Acquire</span>
                         {currentSpace.cost ? <span className="font-mono text-xs opacity-80">${currentSpace.cost}</span> : <span className="text-xs opacity-50">--</span>}
                      </button>

                      <button 
                        onClick={handleEndTurn}
                        disabled={gameState.turnPhase !== 'ACT' && gameState.turnPhase !== 'EVENT'} // Allow ending turn if simple event? No, logic handles event resolve first.
                        className={`
                            h-14 px-6 rounded-2xl font-bold transition-all duration-200 flex items-center gap-2 border
                            ${gameState.turnPhase === 'ACT' && targetPosition === null
                                ? 'bg-stone-700 border-stone-500 text-white hover:bg-stone-600' 
                                : 'bg-stone-900/50 border-white/5 text-stone-600 cursor-not-allowed'}
                        `}
                      >
                         <span className="uppercase text-xs">End Turn</span>
                         <ArrowRight size={16} />
                      </button>
                  </div>
              </>
          )}
      </footer>


      {/* --- Event Overlay (Modal) --- */}
      {activeEvent && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
              <div className="relative bg-stone-900 border border-white/10 p-8 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden transform transition-all scale-100">
                  {/* Decorative glow */}
                  <div className={`absolute top-0 left-0 w-full h-2 ${activeEvent.tempChange > 0 ? 'bg-eco-red' : 'bg-eco-green'}`}></div>
                  <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-[60px] opacity-20 ${activeEvent.tempChange > 0 ? 'bg-eco-red' : 'bg-eco-green'}`}></div>

                  <div className="flex justify-between items-start mb-6 relative z-10">
                      <div>
                          <span className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-1 block">Global Event</span>
                          <h3 className="text-3xl font-display font-bold text-white leading-tight">{activeEvent.title}</h3>
                      </div>
                      <div className={`p-3 rounded-xl ${activeEvent.tempChange > 0 ? 'bg-eco-red/20 text-eco-red' : 'bg-eco-green/20 text-eco-green'}`}>
                        <Globe size={32} />
                      </div>
                  </div>

                  <p className="text-stone-300 leading-relaxed mb-8 text-lg font-light relative z-10">
                      {activeEvent.description}
                  </p>

                  <div className="space-y-3 mb-8 relative z-10">
                      <div className={`flex justify-between items-center p-4 rounded-xl border ${activeEvent.tempChange > 0 ? 'bg-eco-red/10 border-eco-red/30 text-eco-red' : 'bg-eco-green/10 border-eco-green/30 text-eco-green'}`}>
                          <span className="font-bold flex items-center gap-2"><Trophy size={18}/> Global Temp Impact</span>
                          <span className="font-mono text-xl font-bold">{activeEvent.tempChange > 0 ? '+' : ''}{activeEvent.tempChange}°C</span>
                      </div>
                      {activeEvent.resourceChange && (
                          <div className="flex justify-between items-center p-4 rounded-xl border bg-eco-blue/10 border-eco-blue/30 text-eco-blue">
                              <span className="font-bold flex items-center gap-2"><Box size={18}/> {activeEvent.resourceChange.type}</span>
                              <span className="font-mono text-xl font-bold">{activeEvent.resourceChange.amount > 0 ? '+' : ''}{activeEvent.resourceChange.amount}</span>
                          </div>
                      )}
                  </div>

                  <button 
                    onClick={handleEventResolve}
                    className="w-full py-4 bg-white text-black rounded-xl font-bold text-lg hover:bg-stone-200 transition-transform hover:scale-[1.02] shadow-xl relative z-10"
                  >
                      Resolve & Continue
                  </button>
              </div>
          </div>
      )}

    </div>
  );
};

export default App;