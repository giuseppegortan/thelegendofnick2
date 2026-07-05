import * as THREE from 'three';
import { box, sphere } from '../utils.js';
import { createEnemyMesh, Enemy } from '../enemies.js';
import { WORLD_SCALE } from '../worldScale.js';

export function addPlatform(scene, platforms, x, y, z, w, h, d, color = 0x8B5A2B) {
  const s = WORLD_SCALE;
  const p = box(w * s, h, d * s, color);
  p.position.set(x * s, y * s, z * s);
  p.userData.halfExtents = new THREE.Vector3((w * s) / 2, h / 2, (d * s) / 2);
  scene.add(p);
  platforms.push(p);
  return p;
}

export function addMovingPlatform(scene, platforms, x, y, z, w, h, d, opts = {}) {
  const s = WORLD_SCALE;
  const p = addPlatform(scene, platforms, x, y, z, w, h, d, opts.color ?? 0x996644);
  p.userData.moving = {
    axis: opts.axis ?? 'x',
    range: (opts.range ?? 3) * s,
    speed: opts.speed ?? 0.02,
    t: Math.random() * Math.PI * 2,
    origin: p.position.clone(),
  };
  return p;
}

export function addCollapsingPlatform(scene, platforms, x, y, z, w, h, d, opts = {}) {
  const p = addPlatform(scene, platforms, x, y, z, w, h, d, opts.color ?? 0xaa6644);
  p.userData.collapsible = true;
  p.userData.collapseDelay = opts.delay ?? 45;
  return p;
}

export function addCoin(scene, coins, x, y, z) {
  const s = WORLD_SCALE;
  const c = sphere(0.3, 0xffd700, { emissive: 0x664400, emissiveIntensity: 0.3 });
  c.position.set(x * s, y * s, z * s);
  c.userData.spin = Math.random() * Math.PI;
  scene.add(c);
  coins.push(c);
  return c;
}

export function addEnemy(scene, enemies, gltfs, modelKey, x, y, z, opts = {}) {
  const s = WORLD_SCALE;
  const mesh = createEnemyMesh(gltfs[modelKey]);
  mesh.position.set(x * s, y * s, z * s);
  scene.add(mesh);
  const scaledOpts = { ...opts, modelKey };
  if (opts.patrolRadius !== undefined) scaledOpts.patrolRadius = opts.patrolRadius * s;
  const enemy = new Enemy(mesh, scaledOpts);
  enemies.push(enemy);
  return enemy;
}

export function addGoal(scene, x, y, z, color = 0xff0000) {
  const s = WORLD_SCALE;
  const goal = box(1, 2.4, 1, color, { emissive: color, emissiveIntensity: 0.4 });
  goal.position.set(x * s, y * s, z * s);
  scene.add(goal);
  return goal;
}
