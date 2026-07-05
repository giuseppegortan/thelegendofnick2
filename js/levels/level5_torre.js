import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { Boss, createBossMesh } from '../boss.js';
import { makeGradientSky, addCloud } from './scenery.js';
import { WORLD_SCALE } from '../worldScale.js';

export const name = 'Torre Finale';
export const skyColor = 0x1a0a2a;
export const fogColor = 0x150822;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x0d0518, 0x3a1a55));
  addCloud(scene, -10, 20, -25, 1.5);
  addCloud(scene, 12, 22, -35, 1.8);
  addCloud(scene, -6, 24, -55, 1.4);
  addCloud(scene, 10, 24, -80, 1.6);
  const moonLight = new THREE.PointLight(0xaaccff, 1.2, 90);
  moonLight.position.set(0, 25, -45);
  scene.add(moonLight);

  addPlatform(scene, platforms, 0, 0, 0, 12, 1, 10, 0x554466);

  addPlatform(scene, platforms, 0, 0.4, -7, 6, 1, 5, 0x665577);

  // Diramazione destra: balcone della torre
  addPlatform(scene, platforms, 8, 0.8, -7.5, 3.5, 1, 3.5, 0x4a3d5c);
  addCoin(scene, coins, 8, 2.2, -7.5);
  addCoin(scene, coins, 9, 2.2, -6.5);
  addEnemy(scene, enemies, gltfs, 'oozi', 8, 1.3, -7.5, { patrolRadius: 1.3, speed: 0.035 });

  addPlatform(scene, platforms, 1.5, 0.8, -12, 6, 1, 5, 0x665577);
  addPlatform(scene, platforms, 1.5, 1.2, -17, 6, 1, 5, 0x665577);

  // Diramazione sinistra
  addPlatform(scene, platforms, -7.5, 1.5, -16.5, 3.5, 1, 3.5, 0x4a3d5c);
  addCoin(scene, coins, -7.5, 2.9, -16.5);
  addCoin(scene, coins, -8.5, 2.9, -17.5);

  addMovingPlatform(scene, platforms, -1, 1.6, -21.5, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.02, color: 0x7a6699 });
  addPlatform(scene, platforms, -2, 2, -26, 5.5, 1, 5, 0x665577);

  addCollapsingPlatform(scene, platforms, 1, 2.4, -30, 3, 1, 3, { delay: 50 });
  addCollapsingPlatform(scene, platforms, -1, 2.7, -33.5, 3, 1, 3, { delay: 50 });
  addPlatform(scene, platforms, 0, 3, -38, 6, 1, 6, 0x665577);

  // Diramazione: terrazza sospesa
  addPlatform(scene, platforms, 8, 3.3, -38, 3.5, 1, 3.5, 0x4a3d5c);
  addCoin(scene, coins, 8, 4.7, -38);
  addEnemy(scene, enemies, gltfs, 'oopi', 8, 3.8, -38, { patrolRadius: 1.3, speed: 0.035 });

  addMovingPlatform(scene, platforms, 0, 3.5, -42.5, 3, 1, 3, { axis: 'y', range: 1, speed: 0.018, color: 0x7a6699 });
  addPlatform(scene, platforms, 0, 4, -47, 6.5, 1, 6, 0x665577);

  addPlatform(scene, platforms, -1.5, 4.4, -51, 5.5, 1, 5, 0x665577);
  addPlatform(scene, platforms, -1.5, 4.8, -55, 5.5, 1, 5, 0x554466);

  // Diramazione: bastione finale prima della vetta
  addPlatform(scene, platforms, -8, 5.1, -55, 3.5, 1, 3.5, 0x4a3d5c);
  addCoin(scene, coins, -8, 6.5, -55);
  addCoin(scene, coins, -9, 6.5, -56);

  addPlatform(scene, platforms, 0, 5.2, -59, 6, 1, 5, 0x554466);

  addMovingPlatform(scene, platforms, 3, 5.5, -63, 3, 1, 3, { axis: 'x', range: 2.2, speed: 0.022, color: 0x7a6699 });
  addCollapsingPlatform(scene, platforms, 0, 5.8, -67, 3, 1, 3, { delay: 50 });
  addCollapsingPlatform(scene, platforms, -2.5, 6.1, -70.5, 3, 1, 3, { delay: 50 });
  addPlatform(scene, platforms, -1, 6.5, -75, 7, 1, 7, 0x665577);

  const arenaCenter = new THREE.Vector3(-1, 6.5, -88).multiplyScalar(WORLD_SCALE);
  addPlatform(scene, platforms, -1, 6.5, -88, 18, 1, 18, 0x443355);
  addPlatform(scene, platforms, 8, 6.5, -88, 0.5, 3, 18);
  addPlatform(scene, platforms, -10, 6.5, -88, 0.5, 3, 18);
  addPlatform(scene, platforms, -1, 6.5, -97, 18, 3, 0.5);

  addCoin(scene, coins, 0, 1.9, -7);
  addCoin(scene, coins, 1.5, 2.3, -12);
  addCoin(scene, coins, 1.5, 2.7, -17);
  addCoin(scene, coins, -2, 3.1, -26);
  addCoin(scene, coins, 0, 4.4, -38);
  addCoin(scene, coins, 0, 5.5, -47);
  addCoin(scene, coins, -1.5, 6.3, -55);
  addCoin(scene, coins, 0, 6.7, -59);

  addEnemy(scene, enemies, gltfs, 'oozi', 0, 0.9, -7, { patrolRadius: 1.8, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'oopi', 1.5, 1.7, -17, { patrolRadius: 1.8, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'oozi', -2, 2.5, -26, { patrolRadius: 2, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'oopi', 0, 4.5, -38, { patrolRadius: 2.2, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'oozi', -1.5, 5.3, -55, { patrolRadius: 1.8, speed: 0.035 });

  const bossMesh = createBossMesh();
  bossMesh.position.set(-1 * WORLD_SCALE, 7.2 * WORLD_SCALE, -93 * WORLD_SCALE);
  scene.add(bossMesh);
  const boss = new Boss(scene, bossMesh, arenaCenter);

  const goal = addGoal(scene, -1, 8, -88, 0xffff00);
  goal.visible = false;

  return {
    platforms, coins, enemies, goal,
    boss,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
