import { WORLD_SCALE } from './worldScale.js';

const BASE_STATS = {
  oobi: { moveSpeed: 0.13, jumpVelocity: 0.34, maxJumps: 2, label: 'Oobi' },
  oodi: { moveSpeed: 0.17, jumpVelocity: 0.3, maxJumps: 1, label: 'Oodi (veloce)' },
  ooli: { moveSpeed: 0.1, jumpVelocity: 0.34, maxJumps: 2, lavaImmune: true, label: 'Ooli (resiste alla lava)' },
  oopi: { moveSpeed: 0.12, jumpVelocity: 0.46, maxJumps: 1, label: 'Oopi (salto alto)' },
  oozi: { moveSpeed: 0.12, jumpVelocity: 0.34, maxJumps: 3, label: 'Oozi (triplo salto)' },
};

function scale(stats) {
  return { ...stats, moveSpeed: stats.moveSpeed * WORLD_SCALE, jumpVelocity: stats.jumpVelocity * WORLD_SCALE };
}

export const POSSESSION_STATS = Object.fromEntries(
  Object.entries(BASE_STATS).map(([key, stats]) => [key, scale(stats)])
);

export function getPossessionStats(modelKey) {
  return POSSESSION_STATS[modelKey] ?? scale({ moveSpeed: 0.13, jumpVelocity: 0.34, maxJumps: 2, label: 'Nemico' });
}
