import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();

export function loadModel(path) {
  if (cache.has(path)) return cache.get(path);
  const promise = new Promise((resolve, reject) => {
    loader.load(path, resolve, undefined, reject);
  });
  cache.set(path, promise);
  return promise;
}

export const MODEL_PATHS = {
  player: './assets/models/mini/character-male-a.glb',
  enemyMaleB: './assets/models/mini/character-male-b.glb',
  enemyFemaleA: './assets/models/mini/character-female-a.glb',
  oobi: './assets/models/platformer/character-oobi.glb',
  oodi: './assets/models/platformer/character-oodi.glb',
  ooli: './assets/models/platformer/character-ooli.glb',
  oopi: './assets/models/platformer/character-oopi.glb',
  oozi: './assets/models/platformer/character-oozi.glb',
};

export async function preloadAllModels() {
  const entries = Object.entries(MODEL_PATHS);
  const results = await Promise.all(entries.map(([, path]) => loadModel(path)));
  const gltfs = {};
  entries.forEach(([key], i) => { gltfs[key] = results[i]; });
  return gltfs;
}
