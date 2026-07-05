import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addCloud, addTree, addRock } from './scenery.js';

export const name = 'Prato Verde';
export const skyColor = 0x87CEEB;
export const fogColor = 0xbfe6f5;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x4aa8e0, 0xdff3ff));
  addCloud(scene, -10, 12, -10, 1.4);
  addCloud(scene, 8, 14, -20, 1.8);
  addCloud(scene, -4, 16, -30, 1.2);
  addCloud(scene, 12, 11, 5, 1.1);
  addCloud(scene, -14, 15, -40, 1.5);
  addCloud(scene, 6, 13, -50, 1.3);
  addCloud(scene, -10, 16, -65, 1.4);
  addCloud(scene, 8, 14, -78, 1.6);

  addTree(scene, -6, 0.5, 4, 1.1);
  addTree(scene, -5, 0.5, -4.5, 0.9);
  addTree(scene, 5.8, 0.5, 2.5, 1.2);
  addTree(scene, 6, 0.5, -4, 1);
  addRock(scene, 3.5, 0.4, 5.5, 1);
  addRock(scene, -3.5, 0.4, 5.5, 0.8);

  // Piattaforma iniziale allargata: piu' spazio per muoversi
  addPlatform(scene, platforms, 0, 0, 0, 14, 1, 12, 0x3cb043);

  // Tratto 1: percorso principale, piattaforme piu' larghe
  addPlatform(scene, platforms, 0, 0.4, -7.5, 7, 1, 5.5, 0x8B5A2B);
  addPlatform(scene, platforms, 1.5, 0.8, -13, 7, 1, 5.5, 0x8B5A2B);

  // Diramazione laterale destra: zona bonus fuori dal percorso principale
  addPlatform(scene, platforms, 8, 1, -11, 4, 1, 4, 0x5a9c40);
  addCoin(scene, coins, 8, 2.4, -11);
  addCoin(scene, coins, 9, 2.4, -11);
  addCoin(scene, coins, 7, 2.4, -11);
  addEnemy(scene, enemies, gltfs, 'oobi', 8, 1.5, -11, { patrolRadius: 1.4, speed: 0.03 });

  addPlatform(scene, platforms, 0, 1.2, -18.5, 7, 1, 5.5, 0x8B5A2B);

  // Diramazione laterale sinistra: seconda zona bonus
  addPlatform(scene, platforms, -8, 1.4, -18.5, 4.5, 1, 4.5, 0x5a9c40);
  addCoin(scene, coins, -8, 2.8, -18.5);
  addCoin(scene, coins, -9, 2.8, -19.5);
  addCoin(scene, coins, -7, 2.8, -19.5);
  addCoin(scene, coins, -8, 2.8, -17.5);

  // Tratto 2: piattaforma mobile orizzontale, area piu' ampia
  addPlatform(scene, platforms, 0, 1.6, -24, 6, 1, 5, 0x8B5A2B);
  addMovingPlatform(scene, platforms, 4.5, 1.8, -28, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.02, color: 0x996644 });
  addPlatform(scene, platforms, 9, 2, -28, 5, 1, 5, 0x8B5A2B);

  // Tratto 3: piattaforme crollanti in fila
  addCollapsingPlatform(scene, platforms, 6.5, 2.4, -32.5, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, 3.5, 2.7, -36, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, 0.5, 3, -39.5, 3, 1, 3, { delay: 60 });
  addPlatform(scene, platforms, 0, 3.3, -44, 7, 1, 6, 0x8B5A2B);

  // Diramazione laterale: piattaforma sospesa con bottino
  addPlatform(scene, platforms, 6, 3.6, -44, 3.5, 1, 3.5, 0x5a9c40);
  addCoin(scene, coins, 6, 5, -44);
  addCoin(scene, coins, 6, 5, -43);
  addEnemy(scene, enemies, gltfs, 'oobi', 6, 4.1, -44, { patrolRadius: 1.3, speed: 0.03 });

  // Tratto 4: piattaforma mobile verticale
  addMovingPlatform(scene, platforms, 0, 3.8, -49, 4, 1, 4, { axis: 'y', range: 1, speed: 0.018, color: 0x996644 });
  addPlatform(scene, platforms, 0, 4.5, -54, 7, 1, 6, 0x8B5A2B);

  // Tratto 5: gradini fissi extra con diramazione
  addPlatform(scene, platforms, 2, 4.9, -58.5, 6, 1, 5, 0x8B5A2B);
  addPlatform(scene, platforms, -7, 5, -58.5, 4, 1, 4, 0x5a9c40);
  addCoin(scene, coins, -7, 6.4, -58.5);
  addCoin(scene, coins, -8, 6.4, -59.5);
  addCoin(scene, coins, -6, 6.4, -59.5);

  addPlatform(scene, platforms, 0, 5.3, -63, 6, 1, 5, 0x8B5A2B);
  addPlatform(scene, platforms, 0, 5.7, -67.5, 7, 1, 6, 0x8B5A2B);

  // Tratto 6: seconda piattaforma mobile + crollanti
  addMovingPlatform(scene, platforms, 4.5, 6, -72, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.022, color: 0x996644 });
  addCollapsingPlatform(scene, platforms, 0, 6.3, -76.5, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, -3, 6.6, -80.5, 3, 1, 3, { delay: 60 });
  addPlatform(scene, platforms, -1, 7, -85, 8, 1, 7, 0x3cb043);
  addPlatform(scene, platforms, -1, 7, -91, 9, 1, 7, 0x3cb043);

  addCoin(scene, coins, 0, 1.9, -7.5);
  addCoin(scene, coins, 1.5, 2.3, -13);
  addCoin(scene, coins, 0, 2.7, -18.5);
  addCoin(scene, coins, 0, 3.1, -24);
  addCoin(scene, coins, 9, 3.5, -28);
  addCoin(scene, coins, 0, 4.8, -44);
  addCoin(scene, coins, 2, 6.4, -58.5);
  addCoin(scene, coins, 0, 6.8, -63);
  addCoin(scene, coins, 0, 7.2, -67.5);
  addCoin(scene, coins, -1, 8.5, -85);
  addCoin(scene, coins, -2, 8.5, -91);
  addCoin(scene, coins, 0, 8.5, -91);

  addEnemy(scene, enemies, gltfs, 'oobi', 0, 0.9, -7.5, { patrolRadius: 2, speed: 0.025 });
  addEnemy(scene, enemies, gltfs, 'oobi', 1.5, 1.3, -13, { patrolRadius: 2, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'oobi', 0, 2.1, -24, { patrolRadius: 1.8, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'oobi', 9, 2.5, -28, { patrolRadius: 1.8, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'oobi', 0, 3.8, -44, { patrolRadius: 2, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'oobi', 0, 5.8, -63, { patrolRadius: 1.8, speed: 0.03 });
  addEnemy(scene, enemies, gltfs, 'oobi', -1, 7.5, -85, { patrolRadius: 2.5, speed: 0.03 });

  const goal = addGoal(scene, 0, 8.5, -91);

  return {
    platforms, coins, enemies, goal,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
