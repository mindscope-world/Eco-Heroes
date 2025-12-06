
import { Space, SpaceType, ResourceType, Player, EventCard } from './types';

// A 20-space board for the web demo (perimeter style)
// 0 (Start) -> 1-5 (Top) -> 6-9 (Right) -> 10-14 (Bottom) -> 15-19 (Left)
export const INITIAL_SPACES: Space[] = [
  { 
    id: 0, 
    name: 'Global Summit', 
    description: 'The starting point of international cooperation. Leaders gather here to set annual climate goals.',
    type: SpaceType.START, 
    color: 'bg-white/90 border-white' 
  },
  
  // Top Row
  { 
    id: 1, 
    name: 'Solar Plains', 
    description: 'Vast fields of photovoltaic panels harvesting renewable energy from the sun.',
    type: SpaceType.REGION, 
    cost: 3, 
    rent: 1, 
    color: 'bg-amber-100 border-amber-300' 
  },
  { 
    id: 2, 
    name: 'Carbon Tax', 
    description: 'A policy zone where polluters pay. Can trigger unexpected market shifts.',
    type: SpaceType.EVENT, 
    color: 'bg-sky-100 border-sky-300' 
  },
  { 
    id: 3, 
    name: 'Windy Ridge', 
    description: 'High-altitude turbines capturing strong wind currents to power local grids.',
    type: SpaceType.REGION, 
    cost: 3, 
    rent: 1, 
    color: 'bg-amber-100 border-amber-300' 
  },
  { 
    id: 4, 
    name: 'Eco Tech Hub', 
    description: 'The Silicon Valley of green tech. Innovates battery storage and smart grids.',
    type: SpaceType.PROJECT, 
    cost: 5, 
    tempImpact: -0.2, 
    color: 'bg-purple-100 border-purple-300' 
  },
  { 
    id: 5, 
    name: 'River Delta', 
    description: 'A critical wetland ecosystem that acts as a natural water filter.',
    type: SpaceType.REGION, 
    cost: 4, 
    rent: 2, 
    color: 'bg-emerald-100 border-emerald-300' 
  },

  // Right Col
  { 
    id: 6, 
    name: 'Heatwave', 
    description: 'An extreme weather event caused by rising temperatures.',
    type: SpaceType.DISASTER, 
    tempImpact: 0.2, 
    color: 'bg-red-100 border-red-300' 
  },
  { 
    id: 7, 
    name: 'Green City', 
    description: 'A metropolis redesigned with vertical gardens and zero-emission transit.',
    type: SpaceType.REGION, 
    cost: 5, 
    rent: 2, 
    color: 'bg-emerald-100 border-emerald-300' 
  },
  { 
    id: 8, 
    name: 'Recycling Plant', 
    description: 'Advanced sorting facility that turns waste into reusable raw materials.',
    type: SpaceType.PROJECT, 
    cost: 4, 
    tempImpact: -0.1, 
    color: 'bg-purple-100 border-purple-300' 
  },
  { 
    id: 9, 
    name: 'Forest Zone', 
    description: 'A protected old-growth forest that serves as a massive carbon sink.',
    type: SpaceType.REGION, 
    cost: 6, 
    rent: 3, 
    color: 'bg-green-100 border-green-300' 
  },

  // Bottom Row
  { 
    id: 10, 
    name: 'Funding', 
    description: 'International Green Climate Fund grants.',
    type: SpaceType.START, 
    resourceReward: { type: ResourceType.FINANCE, amount: 3 }, 
    color: 'bg-white/90 border-white' 
  },
  { 
    id: 11, 
    name: 'Jungle Reserve', 
    description: 'A biodiversity hotspot. Essential for global oxygen production.',
    type: SpaceType.REGION, 
    cost: 6, 
    rent: 3, 
    color: 'bg-green-100 border-green-300' 
  },
  { 
    id: 12, 
    name: 'Policy Shift', 
    description: 'Government regulations are changing. Will it be a subsidy or a ban?',
    type: SpaceType.EVENT, 
    color: 'bg-sky-100 border-sky-300' 
  },
  { 
    id: 13, 
    name: 'Alpine Peaks', 
    description: 'Snow-capped mountains that reflect sunlight and store freshwater.',
    type: SpaceType.REGION, 
    cost: 4, 
    rent: 2, 
    color: 'bg-indigo-100 border-indigo-300' 
  },
  { 
    id: 14, 
    name: 'Geothermal', 
    description: 'Tapping into the Earth\'s crust to generate consistent, clean base-load power.',
    type: SpaceType.PROJECT, 
    cost: 6, 
    tempImpact: -0.2, 
    color: 'bg-purple-100 border-purple-300' 
  },

  // Left Col
  { 
    id: 15, 
    name: 'Glacier Bay', 
    description: 'A fragile polar ecosystem. Its melting contributes to sea-level rise.',
    type: SpaceType.REGION, 
    cost: 4, 
    rent: 2, 
    color: 'bg-indigo-100 border-indigo-300' 
  },
  { 
    id: 16, 
    name: 'Oil Spill', 
    description: 'Environmental catastrophe. Destroys local wildlife.',
    type: SpaceType.DISASTER, 
    tempImpact: 0.3, 
    color: 'bg-red-100 border-red-300' 
  },
  { 
    id: 17, 
    name: 'Desert Solar', 
    description: 'Using unoccupied arid land for massive concentrated solar power plants.',
    type: SpaceType.REGION, 
    cost: 3, 
    rent: 1, 
    color: 'bg-amber-100 border-amber-300' 
  },
  { 
    id: 18, 
    name: 'Research Lab', 
    description: 'Dedicated to studying climate patterns and developing carbon capture.',
    type: SpaceType.PROJECT, 
    cost: 4, 
    tempImpact: -0.1, 
    color: 'bg-purple-100 border-purple-300' 
  },
  { 
    id: 19, 
    name: 'Local Grants', 
    description: 'Community-led initiatives provide raw materials.',
    type: SpaceType.START, 
    resourceReward: { type: ResourceType.MATERIALS, amount: 2 }, 
    color: 'bg-white/90 border-white' 
  },
];

export const INITIAL_PLAYERS: Player[] = [
  {
    id: 1,
    name: 'Player 1',
    character: 'The Engineer',
    color: 'bg-eco-blue',
    token: 'car',
    position: 0,
    resources: { [ResourceType.ENERGY]: 2, [ResourceType.FINANCE]: 10, [ResourceType.MATERIALS]: 2 },
    score: 0,
  },
  {
    id: 2,
    name: 'Player 2',
    character: 'The Activist',
    color: 'bg-eco-green',
    token: 'leaf',
    position: 0,
    resources: { [ResourceType.ENERGY]: 2, [ResourceType.FINANCE]: 10, [ResourceType.MATERIALS]: 2 },
    score: 0,
  },
];

export const EVENTS: EventCard[] = [
  { title: 'New Regulations', description: 'Strict emissions laws enforced globally.', tempChange: -0.1, resourceChange: { type: ResourceType.FINANCE, amount: -2 } },
  { title: 'Lobbying Effort', description: 'Fossil fuel subsidies extended due to corporate pressure.', tempChange: 0.2, resourceChange: { type: ResourceType.FINANCE, amount: 3 } },
  { title: 'Global Treaty', description: 'Nations sign a binding agreement to cut methane.', tempChange: -0.2 },
  { title: 'Tech Breakthrough', description: 'Fusion energy prototype proves successful!', tempChange: -0.2, resourceChange: { type: ResourceType.ENERGY, amount: 2 } },
  { title: 'Carbon Capture', description: 'New direct air capture plant comes online.', tempChange: -0.15, resourceChange: { type: ResourceType.MATERIALS, amount: -1 } },
  { title: 'Viral Campaign', description: 'Youth climate protests raise global awareness.', tempChange: -0.05, resourceChange: { type: ResourceType.FINANCE, amount: 2 } },
  { title: 'Fast Fashion Boom', description: 'Consumption spikes, leading to more textile waste.', tempChange: 0.1, resourceChange: { type: ResourceType.FINANCE, amount: 2 } },
  { title: 'Meat Free Monday', description: 'Global reduction in meat consumption lowers methane.', tempChange: -0.1 },
  { title: 'Permafrost Thaw', description: 'Methane releases accelerate due to warming tundra.', tempChange: 0.25 },
  { title: 'Ocean Acidification', description: 'Coral reefs are dying, reducing marine biodiversity.', tempChange: 0.1 },
  { title: 'Reforestation Drive', description: 'Billion tree campaign succeeds in capturing carbon.', tempChange: -0.15, resourceChange: { type: ResourceType.MATERIALS, amount: 2 } },
  { title: 'Wildfires', description: 'Dry season causes massive fires, releasing stored CO2.', tempChange: 0.2, resourceChange: { type: ResourceType.MATERIALS, amount: -2 } },
];
