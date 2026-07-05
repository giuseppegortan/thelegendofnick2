import * as THREE from 'three';
import { clamp } from './utils.js';

export class OrbitFollowCamera {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0;
    this.pitch = 0.35;
    this.distance = 7;
    this.minPitch = -0.2;
    this.maxPitch = 1.2;
  }

  update(input, target) {
    const d = input.consumeMouseDelta();
    this.yaw -= d.x * 0.0025;
    this.pitch -= d.y * 0.0025;
    this.pitch = clamp(this.pitch, this.minPitch, this.maxPitch);

    const offset = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch)
    ).multiplyScalar(this.distance);

    const desired = target.clone().add(new THREE.Vector3(0, 1.2, 0)).add(offset);
    this.camera.position.lerp(desired, 0.18);
    this.camera.lookAt(target.clone().add(new THREE.Vector3(0, 1.2, 0)));
  }
}
