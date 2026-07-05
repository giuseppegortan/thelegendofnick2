import * as THREE from 'three';
import { WORLD_SCALE } from './worldScale.js';
import { GRAVITY } from './physics.js';

const MAX_ROPE_LENGTH = 14 * WORLD_SCALE;
const MIN_ROPE_LENGTH = 3 * WORLD_SCALE;
const SEARCH_RADIUS = 22 * WORLD_SCALE;
const SWING_ACCEL = 0.02 * WORLD_SCALE;
const REEL_SPEED = 0.16 * WORLD_SCALE;
const ROPE_DAMPING = 0.995;

const raycaster = new THREE.Raycaster();
const tmpDir = new THREE.Vector3();

function findAnchor(playerPos, cameraYaw, targets) {
  raycaster.far = SEARCH_RADIUS;
  const candidates = [];

  const forward = new THREE.Vector3(-Math.sin(cameraYaw), 0.35, -Math.cos(cameraYaw)).normalize();
  const dirs = [forward];
  for (const spread of [0.3, -0.3, 0.55, -0.55]) {
    dirs.push(new THREE.Vector3(
      -Math.sin(cameraYaw + spread), 0.35, -Math.cos(cameraYaw + spread)
    ).normalize());
  }

  for (const dir of dirs) {
    raycaster.set(playerPos, dir);
    const hits = raycaster.intersectObjects(targets, true);
    for (const hit of hits) {
      if (hit.distance >= MIN_ROPE_LENGTH && hit.distance <= MAX_ROPE_LENGTH) {
        candidates.push(hit);
      }
    }
  }

  if (!candidates.length) return null;
  candidates.sort((a, b) => a.distance - b.distance);
  return candidates[0].point.clone();
}

export class SwingRope {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.anchor = null;
    this.length = 0;
    this.line = null;
  }

  tryAttach(playerPos, cameraYaw, targets) {
    const anchor = findAnchor(playerPos, cameraYaw, targets);
    if (!anchor) return false;
    this.anchor = anchor;
    this.length = playerPos.distanceTo(anchor);
    this.active = true;

    const geometry = new THREE.BufferGeometry().setFromPoints([playerPos.clone(), anchor.clone()]);
    const material = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    this.line = new THREE.Line(geometry, material);
    this.scene.add(this.line);
    return true;
  }

  detach() {
    if (this.line) {
      this.scene.remove(this.line);
      this.line = null;
    }
    this.active = false;
    this.anchor = null;
  }

  update(mesh, velocity, input, cameraForward, cameraRight) {
    if (!this.active) return;

    if (input.key('KeyW') || input.key('ArrowUp')) {
      this.length = Math.max(MIN_ROPE_LENGTH, this.length - REEL_SPEED);
    }
    if (input.key('KeyS') || input.key('ArrowDown')) {
      this.length = Math.min(MAX_ROPE_LENGTH, this.length + REEL_SPEED);
    }

    velocity.y += GRAVITY;

    let moveX = 0, moveZ = 0;
    if (input.key('KeyA') || input.key('ArrowLeft')) { moveX -= cameraRight.x; moveZ -= cameraRight.z; }
    if (input.key('KeyD') || input.key('ArrowRight')) { moveX += cameraRight.x; moveZ += cameraRight.z; }
    velocity.x += moveX * SWING_ACCEL;
    velocity.z += moveZ * SWING_ACCEL;

    mesh.position.x += velocity.x;
    mesh.position.y += velocity.y;
    mesh.position.z += velocity.z;

    tmpDir.subVectors(mesh.position, this.anchor);
    const dist = tmpDir.length();
    if (dist > this.length) {
      tmpDir.normalize();
      mesh.position.copy(this.anchor).addScaledVector(tmpDir, this.length);

      const radial = velocity.dot(tmpDir);
      velocity.addScaledVector(tmpDir, -radial);
      velocity.multiplyScalar(ROPE_DAMPING);
    }

    if (this.line) {
      const positions = this.line.geometry.attributes.position;
      positions.setXYZ(0, mesh.position.x, mesh.position.y, mesh.position.z);
      positions.setXYZ(1, this.anchor.x, this.anchor.y, this.anchor.z);
      positions.needsUpdate = true;
    }
  }
}
