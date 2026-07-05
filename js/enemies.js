import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { distanceXZ } from './physics.js';

const MODEL_HEIGHT = 1.1;

export function createEnemyMesh(gltf) {
  const group = new THREE.Group();
  const model = cloneSkeleton(gltf.scene);
  model.scale.setScalar(MODEL_HEIGHT);
  group.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const clips = {};
  for (const clip of gltf.animations) {
    clips[clip.name] = mixer.clipAction(clip);
  }
  group.userData.mixer = mixer;
  group.userData.clips = clips;
  group.userData.halfExtents = new THREE.Vector3(0.4, 0.45, 0.4);
  return group;
}

export class Enemy {
  constructor(mesh, opts = {}) {
    this.mesh = mesh;
    this.alive = true;
    this.center = mesh.position.clone();
    this.patrolRadius = opts.patrolRadius ?? 3;
    this.speed = opts.speed ?? 0.03;
    this.angle = Math.random() * Math.PI * 2;
    this.stompable = opts.stompable ?? true;
    this.hurtsOnTouch = opts.hurtsOnTouch ?? true;
    this.modelKey = opts.modelKey ?? null;
    this.possessed = false;
    this.mixer = mesh.userData.mixer;
    this.clips = mesh.userData.clips;
    if (this.clips.walk) this.clips.walk.play();
    else if (this.clips.idle) this.clips.idle.play();
  }

  update(dt) {
    if (!this.alive) return;
    if (this.possessed) {
      if (this.mixer) this.mixer.update(dt);
      return;
    }
    this.angle += this.speed;
    this.mesh.position.x = this.center.x + Math.cos(this.angle) * this.patrolRadius;
    this.mesh.position.z = this.center.z + Math.sin(this.angle) * this.patrolRadius;
    this.mesh.rotation.y = -this.angle + Math.PI / 2;
    if (this.mixer) this.mixer.update(dt);
  }

  kill(scene) {
    this.alive = false;
    scene.remove(this.mesh);
  }

  checkStomp(player) {
    if (!this.alive) return false;
    const dist = distanceXZ(player.mesh.position, this.mesh.position);
    if (dist < 0.8 && player.mesh.position.y - this.mesh.position.y > 0.3 && player.velocity.y < 0) {
      return true;
    }
    return false;
  }

  checkTouch(player) {
    if (!this.alive || !this.hurtsOnTouch) return false;
    const dist = distanceXZ(player.mesh.position, this.mesh.position);
    return dist < 0.75 && Math.abs(player.mesh.position.y - this.mesh.position.y) < 0.8;
  }
}
