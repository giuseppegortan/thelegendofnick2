import * as THREE from 'three';
import { cylinder, sphere } from './utils.js';
import { WORLD_SCALE } from './worldScale.js';

const WEB_SPEED = 0.7 * WORLD_SCALE;
const MAX_DISTANCE = 16 * WORLD_SCALE;
const HIT_RADIUS_H = 0.9;
const HIT_RADIUS_V = 1.1;

function createWebMesh() {
  const group = new THREE.Group();
  const core = sphere(0.12, 0xf5f5f0, { emissive: 0xdddddd, emissiveIntensity: 0.3 });
  group.add(core);
  for (let i = 0; i < 3; i++) {
    const strand = cylinder(0.02, 0.02, 0.4, 0xffffff, { transparent: true, opacity: 0.7 });
    strand.rotation.z = (i / 3) * Math.PI;
    group.add(strand);
  }
  return group;
}

export class WebShooter {
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
  }

  shoot(fromPos, direction) {
    const mesh = createWebMesh();
    mesh.position.copy(fromPos).add(new THREE.Vector3(0, 0.9 * WORLD_SCALE, 0));
    this.scene.add(mesh);

    const velocity = direction.clone().normalize().multiplyScalar(WEB_SPEED);
    this.projectiles.push({
      mesh,
      velocity,
      origin: mesh.position.clone(),
      spin: 0,
    });
  }

  update(enemies, onHitEnemy) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.mesh.position.add(proj.velocity);
      proj.spin += 0.5;
      proj.mesh.rotation.x = proj.spin;

      let hit = false;
      for (const enemy of enemies) {
        if (!enemy.alive || enemy.possessed) continue;
        const dx = proj.mesh.position.x - enemy.mesh.position.x;
        const dz = proj.mesh.position.z - enemy.mesh.position.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        const verticalDist = Math.abs(proj.mesh.position.y - enemy.mesh.position.y);
        if (horizontalDist < HIT_RADIUS_H && verticalDist < HIT_RADIUS_V) {
          onHitEnemy(enemy);
          hit = true;
          break;
        }
      }

      if (hit || proj.mesh.position.distanceTo(proj.origin) > MAX_DISTANCE) {
        this.scene.remove(proj.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }
}
