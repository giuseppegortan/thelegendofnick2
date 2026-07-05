import * as THREE from 'three';
import { cylinder, sphere } from './utils.js';

const THROW_SPEED = 0.55;
const MAX_DISTANCE = 14;
const RETURN_SPEED = 0.7;

export function createHatMesh() {
  const group = new THREE.Group();

  const brim = cylinder(0.42, 0.42, 0.05, 0x2255cc);
  brim.scale.set(1, 1, 0.75);
  group.add(brim);

  const dome = sphere(0.28, 0x2255cc);
  dome.scale.y = 0.6;
  dome.position.y = 0.1;
  group.add(dome);

  const visor = cylinder(0.18, 0.18, 0.04, 0x1a3f99);
  visor.scale.set(1.6, 1, 0.9);
  visor.position.set(0, 0.02, 0.3);
  group.add(visor);

  group.visible = false;
  return group;
}

export class Cappy {
  constructor(scene, hatMesh) {
    this.scene = scene;
    this.mesh = hatMesh;
    this.active = false;
    this.returning = false;
    this.velocity = new THREE.Vector3();
    this.origin = new THREE.Vector3();
    this.spinTime = 0;
  }

  throw_(fromPos, direction) {
    if (this.active) return;
    this.active = true;
    this.returning = false;
    this.mesh.visible = true;
    this.mesh.position.copy(fromPos).add(new THREE.Vector3(0, 0.5, 0));
    this.origin.copy(this.mesh.position);
    this.velocity.copy(direction).normalize().multiplyScalar(THROW_SPEED);
  }

  update(playerPos, enemies, onHitEnemy) {
    if (!this.active) return;

    this.spinTime += 0.4;
    this.mesh.rotation.y = this.spinTime;

    if (!this.returning) {
      this.mesh.position.add(this.velocity);
      if (this.mesh.position.distanceTo(this.origin) > MAX_DISTANCE) {
        this.returning = true;
      }
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const dx = this.mesh.position.x - enemy.mesh.position.x;
        const dz = this.mesh.position.z - enemy.mesh.position.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        const verticalDist = Math.abs(this.mesh.position.y - enemy.mesh.position.y);
        if (horizontalDist < 0.9 && verticalDist < 1.1) {
          onHitEnemy(enemy);
          this.returning = true;
        }
      }
    } else {
      const toPlayer = new THREE.Vector3().subVectors(
        playerPos.clone().add(new THREE.Vector3(0, 1.4, 0)),
        this.mesh.position
      );
      const dist = toPlayer.length();
      if (dist < 0.6) {
        this.active = false;
        this.mesh.visible = false;
        return;
      }
      toPlayer.normalize().multiplyScalar(RETURN_SPEED);
      this.mesh.position.add(toPlayer);
    }
  }
}
