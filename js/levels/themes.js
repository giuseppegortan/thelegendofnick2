import { addTree, addRock, addPalmTree, addPine, addSkyscraper, addStreetLamp, addTaxi, addLavaPlane } from './scenery.js';

// Parametri riusati dai 6 livelli scritti a mano, per generare i 4 livelli
// procedurali aggiuntivi di ciascun tema con lo stesso stile visivo.
export const THEMES = [
  {
    key: 'prato',
    sky: [0x4aa8e0, 0xdff3ff],
    platformColors: [0x3cb043, 0x8B5A2B, 0x5a9c40],
    branchColor: 0x5a9c40,
    movingColor: 0x996644,
    goalColor: 0xff0000,
    enemyModelKeys: ['oobi'],
    decorate(scene, rng) {
      for (let i = 0; i < 4; i++) {
        addTree(scene, (rng() - 0.5) * 16, 0.5, (rng() - 0.5) * 10, 0.9 + rng() * 0.4);
      }
      addRock(scene, 3.5, 0.4, 5.5, 1);
    },
  },
  {
    key: 'deserto',
    sky: [0xffb347, 0xfff2d0],
    platformColors: [0xE4C88A, 0xd8b56a, 0xc9a15a],
    branchColor: 0xb8944a,
    movingColor: 0xb08040,
    goalColor: 0xffcc33,
    enemyModelKeys: ['oodi', 'ooli'],
    decorate(scene, rng) {
      addPalmTree(scene, -5, 0.5, 4, 1);
      addPalmTree(scene, 5.5, 0.5, 3, 0.9);
      addRock(scene, 4, 0.4, -4, 1.2, 0xc9a15a);
    },
  },
  {
    key: 'ghiaccio',
    sky: [0x8fd0f0, 0xf0fbff],
    platformColors: [0xdfefff, 0xb8e2ff, 0x7fb8dd],
    branchColor: 0x7fb8dd,
    movingColor: 0x9cc9e8,
    goalColor: 0x00aaff,
    enemyModelKeys: ['oopi', 'ooli'],
    decorate(scene, rng) {
      addPine(scene, -5.5, 0.5, 4, 1.1);
      addPine(scene, 5.5, 0.5, 3, 0.9);
      addRock(scene, 4.5, 0.4, -4.5, 1, 0xcfe8f7);
    },
  },
  {
    key: 'vulcano',
    sky: [0x1a0505, 0x7a2410],
    platformColors: [0x442222, 0x663322, 0x552a1a],
    branchColor: 0x552a1a,
    movingColor: 0x804020,
    goalColor: 0xff6600,
    enemyModelKeys: ['oozi', 'ooli'],
    decorate(scene, rng) {
      addLavaPlane(scene, 0, -3, -45, 180);
      addRock(scene, -3, 0.4, 2, 1.3, 0x442222);
    },
  },
  {
    key: 'torre',
    sky: [0x0d0518, 0x3a1a55],
    platformColors: [0x554466, 0x665577, 0x4a3d5c],
    branchColor: 0x4a3d5c,
    movingColor: 0x7a6699,
    goalColor: 0xffff00,
    enemyModelKeys: ['oozi', 'oopi'],
    decorate() {},
  },
  {
    key: 'newyork',
    sky: [0x5c728c, 0xc9d3dc],
    platformColors: [0x666f78, 0x5a6470, 0x444c56],
    branchColor: 0x6b4a3a,
    movingColor: 0x777f88,
    goalColor: 0xffcc00,
    enemyModelKeys: ['oobi'],
    decorate(scene, rng) {
      addSkyscraper(scene, -16, 0, -10 - rng() * 20, 5, 14 + rng() * 8, 5, 0x4a5a6a);
      addSkyscraper(scene, 16, 0, -25 - rng() * 30, 6, 16 + rng() * 8, 6, 0x3c4a58);
      addStreetLamp(scene, 5, 0.4, 4);
      addTaxi(scene, -3, 0.3, 6, Math.PI / 8);
    },
  },
];
