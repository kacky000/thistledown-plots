// Crops, seasons, weather and layout: every number the garden runs on.

export const W = 1280;
export const H = 720;

export const SEASON_DAYS = 28;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const SEASON_GOALS = [600, 1500, 2200];
export const FAIR_DAYS = [14, 28];

// days: growth days to ripen; regrow: days to ripen again after picking.
export const CROPS = {
  radish:     { name: 'Radish',     days: 3,  seed: 4,  sell: 10,  seasons: [0, 2],    regrow: 0, leaf: '#5fae4c', fruit: '#e0405a' },
  lettuce:    { name: 'Lettuce',    days: 5,  seed: 6,  sell: 17,  seasons: [0, 2],    regrow: 0, leaf: '#8fd462', fruit: '#b8ec7a' },
  carrot:     { name: 'Carrot',     days: 6,  seed: 8,  sell: 23,  seasons: [0, 1, 2], regrow: 0, leaf: '#4e9b3a', fruit: '#f08a24' },
  strawberry: { name: 'Strawberry', days: 8,  seed: 20, sell: 14,  seasons: [0, 1],    regrow: 3, leaf: '#3f8f45', fruit: '#e8323f' },
  bean:       { name: 'Runner bean', days: 7, seed: 10, sell: 9,   seasons: [1],       regrow: 2, leaf: '#4f9c3c', fruit: '#7cc24a' },
  sunflower:  { name: 'Sunflower',  days: 9,  seed: 12, sell: 42,  seasons: [1],       regrow: 0, leaf: '#5a9b34', fruit: '#ffcc2e' },
  pumpkin:    { name: 'Pumpkin',    days: 13, seed: 25, sell: 125, seasons: [1, 2],    regrow: 0, leaf: '#3d8a3b', fruit: '#f0782a' },
};
export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'strawberry', 'bean', 'sunflower', 'pumpkin'];

export const WEATHER = {
  sun:    { name: 'Sunny',  dry: 0.45, chance: 0.42 },
  cloud:  { name: 'Cloudy', dry: 0.25, chance: 0.28 },
  rain:   { name: 'Rain',   dry: 0,    chance: 0.2 },
  heat:   { name: 'Heat',   dry: 0.7,  chance: 0.1 },
};

export const CAN_SIZE = 12;
export const START_MONEY = 60;

export const TILE = 74;
export const BEDS = [
  { x: 54, y: 104, cols: 4, rows: 3 },
  { x: 384, y: 104, cols: 4, rows: 3 },
  { x: 54, y: 376, cols: 4, rows: 3 },
  { x: 384, y: 376, cols: 4, rows: 3 },
];
export const WELL = { x: 762, y: 210, r: 46 };
export const COMPOST_BIN = { x: 762, y: 470, w: 92, h: 80 };
export const PANEL = { x: 880, y: 84, w: 384, h: 530 };
export const TOOLBAR_Y = 628;

export const PALETTE = {
  grass0: '#7f9a5a',
  grass1: '#6f8b4d',
  path: '#d9c39a',
  soilDry: '#9a6a44',
  soilWet: '#5a3a26',
  bedEdge: '#c89a62',
  cream: '#fbf3e1',
  ink: '#2d2418',
  inkSoft: '#6b5a45',
  accent: '#d95f3b',
  water: '#4aa3e0',
  gold: '#e8a92c',
  panel: '#f3e6c8',
  panelEdge: '#9b7448',
};
