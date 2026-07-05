import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addCloud, addPine, addRock } from './scenery.js';

export const name = 'Vetta Ghiacciata';
export const skyColor = 0xcdeeff;
export const fogColor = 0xdff6ff;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x8fd0f0, 0xf0fbff));
  addCloud(scene, -12, 14, -12, 1.5);
  addCloud(scene, 10, 16, -22, 1.7);
  addCloud(scene, 0, 18, -30, 1.3);
  addCloud(scene, -8, 20, -45, 1.4);
  addCloud(scene, 10, 17, -60, 1.6);
  addCloud(scene, -6, 20, -75, 1.5);
  addCloud(scene, 8, 18, -90, 1.4);

  addPine(scene, -5.5, 0.5, 4, 1.1);
  addPine(scene, 5.5, 0.5, 3, 0.9);
  addPine(scene, -5.5, 0.5, -4.5, 1);
  addRock(scene, 4.5, 0.4, -4.5, 1, 0xcfe8f7);

  addPlatform(scene, platforms, 0, 0, 0, 14, 1, 12, 0xdfefff);

  addPlatform(scene, platforms, 0, 0.4, -7.5, 6.5, 1, 5.5, 0xb8e2ff);

  // Diramazione destra: rifugio ghiacciato
  addPlatform(scene, platforms, 8, 0.8, -8, 4, 1, 4, 0x7fb8dd);
  addCoin(scene, coins, 8, 2.2, -8);
  addCoin(scene, coins, 9, 2.2, -7);
  addEnemy(scene, enemies, gltfs, 'oopi', 8, 1.3, -8, { patrolRadius: 1.3, speed: 0.03 });

  addPlatform(scene, platforms, 1.5, 0.8, -13, 6.5, 1, 5.5, 0xb8e2ff);
  addPlatform(scene, platforms, 2.5, 1.2, -18, 6.5, 1, 5.5, 0xb8e2ff);

  // Diramazione sinistra
  addPlatform(scene, platforms, -7.5, 1.5, -17.5, 4, 1, 4, 0x7fb8dd);
  addCoin(scene, coins, -7.5, 2.9, -17.5);
  addCoin(scene, coins, -8.5, 2.9, -18.5);
  addCoin(scene, coins, -6.5, 2.9, -16.5);

  addMovingPlatform(scene, platforms, 1, 1.6, -22.5, 4, 1, 4, { axis: 'x', range: 3, speed: 0.02, color: 0x9cc9e8 });
  addPlatform(scene, platforms, -2, 2, -27, 6, 1, 5.5, 0xb8e2ff);

  addCollapsingPlatform(scene, platforms, 1, 2.4, -31, 3, 1, 3, { delay: 55 });
  addCollapsingPlatform(scene, platforms, 4, 2.7, -34.5, 3, 1, 3, { delay: 55 });
  addPlatform(scene, platforms, 2, 3, -39, 6.5, 1, 6, 0xb8e2ff);

  // Diramazione: cima secondaria con bottino
  addPlatform(scene, platforms, 9, 3.3, -39, 3.5, 1, 3.5, 0x7fb8dd);
  addCoin(scene, coins, 9, 4.7, -39);
  addCoin(scene, coins, 9, 4.7, -38);
  addEnemy(scene, enemies, gltfs, 'ooli', 9, 3.8, -39, { patrolRadius: 1.4, speed: 0.03, stompable: false });

  addMovingPlatform(scene, platforms, 1, 3.5, -43.5, 3.5, 1, 3.5, { axis: 'y', range: 1, speed: 0.018, color: 0x9cc9e8 });
  addPlatform(scene, platforms, 0, 4, -48, 6.5, 1, 6, 0xb8e2ff);

  addPlatform(scene, platforms, -1.5, 4.4, -52, 5.5, 1, 5, 0xb8e2ff);
  addPlatform(scene, platforms, -1.5, 4.8, -56, 5.5, 1, 5, 0xdfefff);

  // Diramazione: rifugio finale
  addPlatform(scene, platforms, -8, 5.1, -56, 4, 1, 4, 0x7fb8dd);
  addCoin(scene, coins, -8, 6.5, -56);
  addCoin(scene, coins, -9, 6.5, -57);
  addCoin(scene, coins, -7, 6.5, -55);

  addPlatform(scene, platforms, 0, 5.2, -60, 6, 1, 5, 0xdfefff);

  addMovingPlatform(scene, platforms, 4, 5.5, -64, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.022, color: 0x9cc9e8 });
  addCollapsingPlatform(scene, platforms, 0, 5.8, -68, 3, 1, 3, { delay: 55 });
  addCollapsingPlatform(scene, platforms, -3, 6.1, -71.5, 3, 1, 3, { delay: 55 });
  addPlatform(scene, platforms, -1, 6.5, -76, 7, 1, 7, 0xb8e2ff);
  addPlatform(scene, platforms, -1, 6.5, -82, 9, 1, 7, 0xdfefff);

  addCoin(scene, coins, 0, 1.9, -7.5);
  addCoin(scene, coins, 1.5, 2.3, -13);
  addCoin(scene, coins, 2.5, 2.7, -18);
  addCoin(scene, coins, 1, 3.1, -22.5);
  addCoin(scene, coins, 2, 3.9, -39);
  addCoin(scene, coins, 0, 5.5, -48);
  addCoin(scene, coins, -1.5, 6.3, -56);
  addCoin(scene, coins, 0, 6.7, -60);
  addCoin(scene, coins, -1, 8, -76);
  addCoin(scene, coins, -2, 8, -82);
  addCoin(scene, coins, 0, 8, -82);

  addEnemy(scene, enemies, gltfs, 'oopi', 0, 0.9, -7.5, { patrolRadius: 1.8, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'ooli', 2.5, 1.7, -18, { patrolRadius: 1.8, speed: 0.03, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oopi', -2, 2.5, -27, { patrolRadius: 2, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'ooli', 2, 3.5, -39, { patrolRadius: 1.8, speed: 0.03, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oopi', 0, 4.5, -48, { patrolRadius: 2.2, speed: 0.035 });
  addEnemy(scene, enemies, gltfs, 'ooli', -1.5, 5.3, -56, { patrolRadius: 1.8, speed: 0.03, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oopi', -1, 7, -76, { patrolRadius: 2.5, speed: 0.035 });

  const goal = addGoal(scene, -1, 8, -82, 0x00aaff);

  return {
    platforms, coins, enemies, goal,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
