import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addCloud, addPalmTree, addRock } from './scenery.js';

export const name = 'Deserto Dorato';
export const skyColor = 0xffdca0;
export const fogColor = 0xffe6b8;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0xffb347, 0xfff2d0));
  addCloud(scene, -14, 13, -15, 1.3);
  addCloud(scene, 10, 15, -25, 1.6);
  addCloud(scene, -6, 16, -40, 1.4);
  addCloud(scene, 8, 14, -55, 1.2);
  addCloud(scene, -10, 16, -70, 1.5);
  addCloud(scene, 6, 14, -85, 1.3);

  addPalmTree(scene, -5, 0.5, 4, 1);
  addPalmTree(scene, 5.5, 0.5, 3, 0.9);
  addRock(scene, 4, 0.4, -4, 1.2, 0xc9a15a);
  addRock(scene, -4.5, 0.4, -4, 0.9, 0xc9a15a);

  addPlatform(scene, platforms, 0, 0, 0, 14, 1, 12, 0xE4C88A);

  addPlatform(scene, platforms, 0, 0.4, -7.5, 7, 1, 5.5, 0xd8b56a);

  // Diramazione destra: oasi bonus
  addPlatform(scene, platforms, 8, 0.8, -8, 4.5, 1, 4.5, 0xb8944a);
  addCoin(scene, coins, 8, 2.2, -8);
  addCoin(scene, coins, 9, 2.2, -7);
  addCoin(scene, coins, 7, 2.2, -9);
  addEnemy(scene, enemies, gltfs, 'oodi', 8, 1.3, -8, { patrolRadius: 1.5, speed: 0.03 });

  addPlatform(scene, platforms, 1.5, 0.8, -13, 7, 1, 5.5, 0xd8b56a);
  addPlatform(scene, platforms, 1.5, 1.2, -18.5, 7, 1, 5.5, 0xc9a15a);

  // Diramazione sinistra
  addPlatform(scene, platforms, -8, 1.5, -18, 4.5, 1, 4.5, 0xb8944a);
  addCoin(scene, coins, -8, 2.9, -18);
  addCoin(scene, coins, -9, 2.9, -19);
  addCoin(scene, coins, -7, 2.9, -17);

  addMovingPlatform(scene, platforms, -1, 1.6, -23, 4, 1, 4, { axis: 'x', range: 3, speed: 0.02, color: 0xb08040 });
  addPlatform(scene, platforms, -4, 1.9, -28, 6, 1, 5.5, 0xd8b56a);

  addCollapsingPlatform(scene, platforms, -1, 2.3, -32, 3, 1, 3, { delay: 55 });
  addCollapsingPlatform(scene, platforms, 2, 2.6, -35.5, 3, 1, 3, { delay: 55 });
  addPlatform(scene, platforms, 3, 2.9, -40, 6, 1, 6, 0xd8b56a);

  // Diramazione: torre laterale con bottino
  addPlatform(scene, platforms, 9, 3.2, -40, 3.5, 1, 3.5, 0xb8944a);
  addCoin(scene, coins, 9, 4.6, -40);
  addCoin(scene, coins, 9, 4.6, -39);
  addEnemy(scene, enemies, gltfs, 'ooli', 9, 3.7, -40, { patrolRadius: 1.3, speed: 0.035, stompable: false });

  addMovingPlatform(scene, platforms, 2, 3.4, -44.5, 3.5, 1, 3.5, { axis: 'y', range: 1, speed: 0.018, color: 0xb08040 });
  addPlatform(scene, platforms, 0, 4, -49, 6.5, 1, 6, 0xd8b56a);

  addPlatform(scene, platforms, -1.5, 4.4, -53, 5.5, 1, 5, 0xd8b56a);
  addPlatform(scene, platforms, -1.5, 4.8, -57, 5.5, 1, 5, 0xE4C88A);

  // Diramazione: oasi finale
  addPlatform(scene, platforms, -8, 5.1, -57, 4, 1, 4, 0xb8944a);
  addCoin(scene, coins, -8, 6.5, -57);
  addCoin(scene, coins, -9, 6.5, -58);
  addCoin(scene, coins, -7, 6.5, -56);

  addPlatform(scene, platforms, 0, 5.2, -61, 6, 1, 5, 0xE4C88A);

  addMovingPlatform(scene, platforms, 4, 5.5, -65, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.022, color: 0xb08040 });
  addCollapsingPlatform(scene, platforms, 0, 5.8, -69, 3, 1, 3, { delay: 55 });
  addCollapsingPlatform(scene, platforms, -3, 6.1, -72.5, 3, 1, 3, { delay: 55 });
  addPlatform(scene, platforms, -1, 6.5, -77, 7, 1, 7, 0xd8b56a);
  addPlatform(scene, platforms, -1, 6.5, -83, 9, 1, 7, 0xE4C88A);

  addCoin(scene, coins, 0, 1.9, -7.5);
  addCoin(scene, coins, 1.5, 2.3, -13);
  addCoin(scene, coins, 1.5, 2.7, -18.5);
  addCoin(scene, coins, -1, 3.1, -23);
  addCoin(scene, coins, 3, 3.9, -40);
  addCoin(scene, coins, 0, 5.5, -49);
  addCoin(scene, coins, -1.5, 6.3, -57);
  addCoin(scene, coins, 0, 6.7, -61);
  addCoin(scene, coins, -1, 8, -77);
  addCoin(scene, coins, -2, 8, -83);
  addCoin(scene, coins, 0, 8, -83);

  addEnemy(scene, enemies, gltfs, 'oodi', 0, 0.9, -7.5, { patrolRadius: 2, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'ooli', 1.5, 1.7, -18.5, { patrolRadius: 1.8, speed: 0.035, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oodi', -4, 2.4, -28, { patrolRadius: 2, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'ooli', 3, 3.4, -40, { patrolRadius: 2, speed: 0.035, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oodi', 0, 4.5, -49, { patrolRadius: 2.2, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'ooli', -1.5, 5.3, -57, { patrolRadius: 1.8, speed: 0.035, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oodi', -1, 7, -77, { patrolRadius: 2.5, speed: 0.03 });

  const goal = addGoal(scene, -1, 8, -83);

  return {
    platforms, coins, enemies, goal,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
