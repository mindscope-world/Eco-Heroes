
export enum ResourceType {
  ENERGY = 'Energy',
  MATERIALS = 'Materials',
  FINANCE = 'Finance',
}

export enum SpaceType {
  START = 'START',
  REGION = 'REGION', // Buyable property
  EVENT = 'EVENT',   // Chance card
  PROJECT = 'PROJECT', // Build zone
  DISASTER = 'DISASTER' // Bad things happen
}

export interface Space {
  id: number;
  name: string;
  description?: string; // Added description
  type: SpaceType;
  cost?: number; // Cost to buy region or build project
  rent?: number; // Sustainability yield
  resourceReward?: { type: ResourceType; amount: number };
  ownerId?: number | null; // null if unowned
  tempImpact?: number; // Immediate effect on temp when landing/acting
  color?: string; // Tailwind color class for visual grouping
}

export type PlayerToken = 'car' | 'leaf' | 'ship' | 'bike';

export interface Player {
  id: number;
  name: string;
  character: string; // e.g., "Engineer", "Activist"
  color: string;
  token: PlayerToken;
  position: number;
  resources: {
    [key in ResourceType]: number;
  };
  score: number; // Eco Influence Score
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  globalTemperature: number;
  spaces: Space[];
  turnPhase: 'ROLL' | 'ACT' | 'EVENT' | 'GAME_OVER';
  diceRoll: number | null;
  lastLog: string;
  winnerId: number | null;
}

export interface EventCard {
  title: string;
  description: string;
  tempChange: number;
  resourceChange?: { type: ResourceType; amount: number };
}
