import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addRock, addLavaPlane } from './scenery.js';

export const name = 'Cratere di Fuoco';
export const skyColor = 0x3a1010;
export const fogColor = 0x2a0808;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x1a0505, 0x7a2410));
  addLavaPlane(scene, 0, -3, -45, 180);
  addRock(scene, -3, 0.4, 2, 1.3, 0x442222);
  addRock(scene, 3, 0.4, 1, 1, 0x442222);

  const fireLight = new THREE.PointLight(0xff6622, 1.5, 40);
  fireLight.position.set(0, 4, -20);
  scene.add(fireLight);
  const fireLight2 = new THREE.PointLight(0xff6622, 1.3, 40);
  fireLight2.position.set(0, 5, -45);
  scene.add(fireLight2);
  const fireLight3 = new THREE.PointLight(0xff6622, 1.3, 40);
  fireLight3.position.set(0, 7, -75);
  scene.add(fireLight3);

  addPlatform(scene, platforms, 0, 0, 0, 12, 1, 10, 0x442222);

  addPlatform(scene, platforms, 0, 0.4, -7, 6, 1, 5, 0x663322);

  // Diramazione destra: rifugio di roccia
  addPlatform(scene, platforms, 8, 0.8, -7.5, 3.5, 1, 3.5, 0x552a1a);
  addCoin(scene, coins, 8, 2.2, -7.5);
  addCoin(scene, coins, 9, 2.2, -6.5);
  addEnemy(scene, enemies, gltfs, 'oozi', 8, 1.3, -7.5, { patrolRadius: 1.2, speed: 0.04 });

  addPlatform(scene, platforms, 1.5, 0.8, -12, 6, 1, 5, 0x663322);
  addPlatform(scene, platforms, 2.5, 1.2, -17, 6, 1, 5, 0x663322);

  // Diramazione sinistra
  addPlatform(scene, platforms, -7.5, 1.5, -16.5, 3.5, 1, 3.5, 0x552a1a);
  addCoin(scene, coins, -7.5, 2.9, -16.5);
  addCoin(scene, coins, -8.5, 2.9, -17.5);

  addMovingPlatform(scene, platforms, 1, 1.6, -21.5, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.022, color: 0x804020 });
  addPlatform(scene, platforms, -2, 2, -26, 5.5, 1, 5, 0x663322);

  addCollapsingPlatform(scene, platforms, 1, 2.4, -30, 3, 1, 3, { delay: 50 });
  addCollapsingPlatform(scene, platforms, 4, 2.7, -33.5, 3, 1, 3, { delay: 50 });
  addCollapsingPlatform(scene, platforms, 1.5, 3, -37, 3, 1, 3, { delay: 50 });
  addPlatform(scene, platforms, 0, 3.3, -41.5, 6, 1, 6, 0x663322);

  // Diramazione: piattaforma sospesa
  addPlatform(scene, platforms, 8, 3.6, -41.5, 3.5, 1, 3.5, 0x552a1a);
  addCoin(scene, coins, 8, 5, -41.5);
  addEnemy(scene, enemies, gltfs, 'ooli', 8, 4.1, -41.5, { patrolRadius: 1.2, speed: 0.04, stompable: false });

  addMovingPlatform(scene, platforms, 0, 3.8, -46, 3, 1, 3, { axis: 'y', range: 1, speed: 0.02, color: 0x804020 });
  addPlatform(scene, platforms, 0, 4.5, -50.5, 6, 1, 6, 0x663322);

  addPlatform(scene, platforms, 1.5, 4.9, -54.5, 5.5, 1, 5, 0x663322);
  addPlatform(scene, platforms, 0, 5.3, -58.5, 5.5, 1, 5, 0x442222);

  // Diramazione: avamposto finale
  addPlatform(scene, platforms, -8, 5.6, -58.5, 3.5, 1, 3.5, 0x552a1a);
  addCoin(scene, coins, -8, 7, -58.5);
  addCoin(scene, coins, -9, 7, -59.5);

  addPlatform(scene, platforms, 0, 5.7, -62.5, 6, 1, 5, 0x442222);

  addMovingPlatform(scene, platforms, 3, 6, -66.5, 3, 1, 3, { axis: 'x', range: 3, speed: 0.024, color: 0x804020 });
  addCollapsingPlatform(scene, platforms, 0, 6.3, -70.5, 3, 1, 3, { delay: 50 });
  addCollapsingPlatform(scene, platforms, -2.5, 6.6, -74, 3, 1, 3, { delay: 50 });
  addPlatform(scene, platforms, -1, 7, -78, 7, 1, 7, 0x663322);
  addPlatform(scene, platforms, -1, 7, -83, 9, 1, 7, 0x442222);

  addCoin(scene, coins, 0, 1.9, -7);
  addCoin(scene, coins, 1.5, 2.3, -12);
  addCoin(scene, coins, 2.5, 2.7, -17);
  addCoin(scene, coins, -2, 3.1, -26);
  addCoin(scene, coins, 0, 4.8, -41.5);
  addCoin(scene, coins, 1.5, 6.4, -54.5);
  addCoin(scene, coins, 0, 6.8, -58.5);
  addCoin(scene, coins, 0, 7.2, -62.5);
  addCoin(scene, coins, -1, 8.5, -78);
  addCoin(scene, coins, -2, 8.5, -83);
  addCoin(scene, coins, 0, 8.5, -83);

  addEnemy(scene, enemies, gltfs, 'ooli', 0, 0.9, -7, { patrolRadius: 1.8, speed: 0.04, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oozi', 2.5, 1.7, -17, { patrolRadius: 1.8, speed: 0.04 });
  addEnemy(scene, enemies, gltfs, 'ooli', -2, 2.5, -26, { patrolRadius: 2, speed: 0.04, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oozi', 0, 3.8, -41.5, { patrolRadius: 2.2, speed: 0.04 });
  addEnemy(scene, enemies, gltfs, 'ooli', 0, 5.8, -58.5, { patrolRadius: 1.8, speed: 0.04, stompable: false });
  addEnemy(scene, enemies, gltfs, 'oozi', -1, 7.5, -78, { patrolRadius: 2.5, speed: 0.04 });

  const goal = addGoal(scene, 0, 8.5, -83, 0xff6600);

  return {
    platforms, coins, enemies, goal,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
