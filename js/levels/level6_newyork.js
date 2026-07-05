import * as THREE from 'three';
import { addPlatform, addMovingPlatform, addCollapsingPlatform, addCoin, addEnemy, addGoal } from './levelUtils.js';
import { makeGradientSky, addCloud, addSkyscraper, addStreetLamp, addBillboard, addTaxi } from './scenery.js';

export const name = 'New York City';
export const skyColor = 0x7a8fa8;
export const fogColor = 0x9aa8ba;

export function build(scene, gltfs) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x5c728c, 0xc9d3dc));
  addCloud(scene, -12, 22, -12, 1.5);
  addCloud(scene, 10, 24, -22, 1.4);
  addCloud(scene, -6, 26, -40, 1.6);
  addCloud(scene, 8, 20, -60, 1.3);
  addCloud(scene, -10, 24, -78, 1.5);

  // Skyline di sfondo (decorativa, non calpestabile)
  addSkyscraper(scene, -16, 0, 3, 5, 14, 5, 0x4a5a6a);
  addSkyscraper(scene, 16, 0, -5, 6, 20, 6, 0x3c4a58);
  addSkyscraper(scene, -14, 0, -20, 5, 17, 5, 0x556575);
  addSkyscraper(scene, 15, 0, -35, 5, 22, 5, 0x445260);
  addSkyscraper(scene, -16, 0, -55, 6, 16, 6, 0x4a5a6a);
  addSkyscraper(scene, 14, 0, -70, 5, 19, 5, 0x3c4a58);
  addSkyscraper(scene, -13, 0, -88, 6, 15, 6, 0x556575);

  addBillboard(scene, -6, 3.5, 5.9, 'PIZZA', 0xff3355);
  addBillboard(scene, 5, 4, -10.9, 'TAXI', 0xffee33);
  addTaxi(scene, -3, 0.3, 6, Math.PI / 8);
  addStreetLamp(scene, 5, 0.4, 4);
  addStreetLamp(scene, -5, 0.4, 4);

  // Piattaforma iniziale: tetto di partenza (largo palazzo basso)
  addPlatform(scene, platforms, 0, 0, 0, 14, 1, 12, 0x666f78);

  addPlatform(scene, platforms, 0, 0.4, -7.5, 7, 1, 5.5, 0x5a6470);
  addPlatform(scene, platforms, 1.5, 0.8, -13, 7, 1, 5.5, 0x5a6470);

  // Diramazione destra: terrazza bonus con insegna
  addPlatform(scene, platforms, 8, 1, -11, 4, 1, 4, 0x6b4a3a);
  addBillboard(scene, 8, 3.2, -13, 'CAFE', 0x33ccff);
  addCoin(scene, coins, 8, 2.4, -11);
  addCoin(scene, coins, 9, 2.4, -11);
  addCoin(scene, coins, 7, 2.4, -11);
  addEnemy(scene, enemies, gltfs, 'oobi', 8, 1.5, -11, { patrolRadius: 1.4, speed: 0.03 });

  addPlatform(scene, platforms, 0, 1.2, -18.5, 7, 1, 5.5, 0x5a6470);

  // Diramazione sinistra
  addPlatform(scene, platforms, -8, 1.4, -18.5, 4.5, 1, 4.5, 0x6b4a3a);
  addCoin(scene, coins, -8, 2.8, -18.5);
  addCoin(scene, coins, -9, 2.8, -19.5);
  addCoin(scene, coins, -7, 2.8, -19.5);
  addCoin(scene, coins, -8, 2.8, -17.5);

  // Tratto: gru/piattaforma mobile tra grattacieli
  addPlatform(scene, platforms, 0, 1.6, -24, 6, 1, 5, 0x5a6470);
  addMovingPlatform(scene, platforms, 4.5, 1.8, -28, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.02, color: 0x777f88 });
  addPlatform(scene, platforms, 9, 2, -28, 5, 1, 5, 0x5a6470);

  // Tratto: cornicioni instabili
  addCollapsingPlatform(scene, platforms, 6.5, 2.4, -32.5, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, 3.5, 2.7, -36, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, 0.5, 3, -39.5, 3, 1, 3, { delay: 60 });
  addPlatform(scene, platforms, 0, 3.3, -44, 7, 1, 6, 0x5a6470);

  // Diramazione: elisuperficie con bottino
  addPlatform(scene, platforms, 6, 3.6, -44, 3.5, 1, 3.5, 0x6b4a3a);
  addCoin(scene, coins, 6, 5, -44);
  addCoin(scene, coins, 6, 5, -43);
  addEnemy(scene, enemies, gltfs, 'oobi', 6, 4.1, -44, { patrolRadius: 1.3, speed: 0.03 });

  addMovingPlatform(scene, platforms, 0, 3.8, -49, 4, 1, 4, { axis: 'y', range: 1, speed: 0.018, color: 0x777f88 });
  addPlatform(scene, platforms, 0, 4.5, -54, 7, 1, 6, 0x5a6470);

  addPlatform(scene, platforms, 2, 4.9, -58.5, 6, 1, 5, 0x5a6470);
  addPlatform(scene, platforms, -7, 5, -58.5, 4, 1, 4, 0x6b4a3a);
  addBillboard(scene, -7, 7.2, -60.5, 'BROADWAY', 0xffee33);
  addCoin(scene, coins, -7, 6.4, -58.5);
  addCoin(scene, coins, -8, 6.4, -59.5);
  addCoin(scene, coins, -6, 6.4, -59.5);

  addPlatform(scene, platforms, 0, 5.3, -63, 6, 1, 5, 0x5a6470);
  addPlatform(scene, platforms, 0, 5.7, -67.5, 7, 1, 6, 0x5a6470);

  addMovingPlatform(scene, platforms, 4.5, 6, -72, 3.5, 1, 3.5, { axis: 'x', range: 3, speed: 0.022, color: 0x777f88 });
  addCollapsingPlatform(scene, platforms, 0, 6.3, -76.5, 3, 1, 3, { delay: 60 });
  addCollapsingPlatform(scene, platforms, -3, 6.6, -80.5, 3, 1, 3, { delay: 60 });

  // Tetto finale: rooftop panoramico con vista sullo skyline
  addPlatform(scene, platforms, -1, 7, -85, 8, 1, 7, 0x666f78);
  addPlatform(scene, platforms, -1, 7, -91, 9, 1, 7, 0x444c56);
  addBillboard(scene, -1, 9.3, -94, 'N Y C', 0xff3355);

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

  const goal = addGoal(scene, -1, 8.5, -91, 0xffcc00);

  return {
    platforms, coins, enemies, goal,
    spawn: new THREE.Vector3(0, 1, 3),
  };
}
