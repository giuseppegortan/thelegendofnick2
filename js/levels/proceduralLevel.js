import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addCloud } from './scenery.js';
import { Boss, createBossMesh } from '../boss.js';
import { WORLD_SCALE } from '../worldScale.js';

// RNG deterministico (mulberry32): stesso seed -> stesso livello sempre.
function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Genera un livello procedurale seguendo il pattern a tratti (rettilineo +
 * diramazioni bonus + ostacoli speciali) usato dai livelli scritti a mano.
 *
 * theme: { name, skyColor, fogColor, sky: [top, bottom], platformColors: [..],
 *          branchColor, movingColor, enemyModelKeys: [..], decorate(scene, rng) }
 * difficulty: 1..4, scala velocita' nemici/piattaforme e frequenza ostacoli
 * withBoss: se true, livello termina con arena e boss fight
 */
export function buildProceduralLevel(scene, gltfs, theme, seed, difficulty, withBoss) {
  const rng = makeRng(seed);
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(theme.sky[0], theme.sky[1]));
  const cloudZ = [-12, -22, -32, -45, -60, -75, -90];
  for (const z of cloudZ) {
    addCloud(scene, (rng() - 0.5) * 24, 13 + rng() * 10, z, 1.2 + rng() * 0.6);
  }

  if (theme.decorate) theme.decorate(scene, rng);

  const speedMul = 1 + (difficulty - 1) * 0.12;
  const collapseDelay = Math.max(30, 55 - difficulty * 6);

  let x = 0, z = 0, y = 0;
  addPlatform(scene, platforms, x, y, z, 12, 1, 10, pick(rng, theme.platformColors));

  const segmentCount = 6 + difficulty;
  for (let i = 0; i < segmentCount; i++) {
    z -= 4.5 + rng() * 2;
    y += 0.35 + rng() * 0.25;
    x += (rng() - 0.5) * 6;

    const kind = pick(rng, ['plain', 'plain', 'moving', 'collapsing', 'branch']);

    if (kind === 'moving') {
      const axis = pick(rng, ['x', 'y']);
      addMovingPlatform(scene, platforms, x, y, z, 4, 1, 4, {
        axis, range: axis === 'y' ? 1 : 3, speed: (0.018 + rng() * 0.006) * speedMul, color: theme.movingColor,
      });
    } else if (kind === 'collapsing') {
      addCollapsingPlatform(scene, platforms, x, y, z, 3, 1, 3, { delay: collapseDelay });
      z -= 3.5;
      y += 0.3;
      addCollapsingPlatform(scene, platforms, x, y, z, 3, 1, 3, { delay: collapseDelay });
    } else {
      addPlatform(scene, platforms, x, y, z, 6.5, 1, 5.5, pick(rng, theme.platformColors));
    }

    if (kind === 'branch' || rng() < 0.5) {
      const side = rng() < 0.5 ? -1 : 1;
      const bx = x + side * (7 + rng() * 2);
      const by = y + 1.3;
      addPlatform(scene, platforms, bx, y + 0.3, z, 3.5 + rng(), 1, 3.5 + rng(), theme.branchColor);
      addCoin(scene, coins, bx, by, z);
      addCoin(scene, coins, bx + side * 0.6, by, z + 0.6);
      if (rng() < 0.7) {
        addEnemy(scene, enemies, gltfs, pick(rng, theme.enemyModelKeys), bx, y + 0.8, z, {
          patrolRadius: 1.2 + rng() * 0.8, speed: (0.03 + rng() * 0.01) * speedMul,
        });
      }
    }

    addCoin(scene, coins, x, y + 1.4, z);
    if (rng() < 0.6) {
      addEnemy(scene, enemies, gltfs, pick(rng, theme.enemyModelKeys), x, y + 0.9, z, {
        patrolRadius: 1.5 + rng() * 1, speed: (0.028 + rng() * 0.012) * speedMul,
      });
    }
  }

  if (!withBoss) {
    z -= 5;
    y += 0.4;
    addPlatform(scene, platforms, x, y, z, 8, 1, 7, pick(rng, theme.platformColors));
    const goal = addGoal(scene, x, y + 1.5, z, theme.goalColor);
    return {
      platforms, coins, enemies, goal,
      spawn: new THREE.Vector3(0, 1, 3),
    };
  }

  z -= 8;
  y += 0.5;
  const arenaCenter = new THREE.Vector3(x, y, z).multiplyScalar(WORLD_SCALE);
  addPlatform(scene, platforms, x, y, z, 18, 1, 18, pick(rng, theme.platformColors));
  addPlatform(scene, platforms, x + 9, y, z, 0.5, 3, 18);
  addPlatform(scene, platforms, x - 9, y, z, 0.5, 3, 18);
  addPlatform(scene, platforms, x, y, z - 9, 18, 3, 0.5);

  const bossMesh = createBossMesh();
  bossMesh.position.set(x * WORLD_SCALE, (y + 0.7) * WORLD_SCALE, (z - 5) * WORLD_SCALE);
  scene.add(bossMesh);
  const boss = new Boss(scene, bossMesh, arenaCenter);
  console.log('[boss debug]', { bossPos: bossMesh.position, arenaCenter, x, y, z });

  const goal = addGoal(scene, x, y + 1.5, z - 5, theme.goalColor);
  goal.visible = false;

  return {
    platforms, coins, enemies, goal, boss,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
