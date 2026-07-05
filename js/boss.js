import * as THREE from 'three';
import { box, sphere, cylinder, cone } from './utils.js';
import { distanceXZ } from './physics.js';

export function createBossMesh() {
  const group = new THREE.Group();

  const body = sphere(1.1, 0x2d5a2d);
  body.position.y = 1.3;
  group.add(body);

  const shellTop = sphere(0.9, 0x1d7a1d);
  shellTop.scale.y = 0.6;
  shellTop.position.y = 1.6;
  group.add(shellTop);

  const head = sphere(0.55, 0x2d5a2d);
  head.position.set(0, 2.1, 1.0);
  group.add(head);

  const horn1 = cone(0.12, 0.4, 0xffffff);
  horn1.position.set(-0.25, 2.55, 1.0);
  group.add(horn1);
  const horn2 = cone(0.12, 0.4, 0xffffff);
  horn2.position.set(0.25, 2.55, 1.0);
  group.add(horn2);

  const armL = cylinder(0.18, 0.18, 0.9, 0x2d5a2d);
  armL.position.set(-1.1, 1.3, 0.3);
  armL.rotation.z = 0.5;
  group.add(armL);
  const armR = cylinder(0.18, 0.18, 0.9, 0x2d5a2d);
  armR.position.set(1.1, 1.3, 0.3);
  armR.rotation.z = -0.5;
  group.add(armR);

  const legL = cylinder(0.22, 0.22, 0.8, 0x2d5a2d);
  legL.position.set(-0.5, 0.3, 0);
  group.add(legL);
  const legR = cylinder(0.22, 0.22, 0.8, 0x2d5a2d);
  legR.position.set(0.5, 0.3, 0);
  group.add(legR);

  group.userData.halfExtents = new THREE.Vector3(1.1, 1.5, 1.1);
  group.userData.parts = { body, head, armL, armR, legL, legR };
  return group;
}

export function createShockwaveMesh() {
  const geo = new THREE.RingGeometry(0.3, 0.6, 32);
  const mat = new THREE.MeshBasicMaterial({ color: 0xff4444, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  return ring;
}

const PHASE_HP = 3;

export class Boss {
  constructor(scene, mesh, arenaCenter) {
    this.scene = scene;
    this.mesh = mesh;
    this.center = arenaCenter.clone();
    this.hp = PHASE_HP;
    this.phase = 1;
    this.maxPhase = 3;
    this.alive = true;
    this.defeated = false;
    this.state = 'idle';
    this.timer = 0;
    this.jumpCooldown = 120;
    this.velocity = new THREE.Vector3();
    this.stunTimer = 0;
    this.shockwaves = [];
    this.invuln = 0;
  }

  hit() {
    if (this.stunTimer <= 0 || this.invuln > 0) return false;
    this.hp--;
    this.invuln = 60;
    this.stunTimer = 0;
    if (this.hp <= 0) {
      this.phase++;
      this.hp = PHASE_HP;
      if (this.phase > this.maxPhase) {
        this.defeated = true;
        this.alive = false;
        this.scene.remove(this.mesh);
      }
    }
    return true;
  }

  spawnShockwave(scene) {
    const ring = createShockwaveMesh();
    ring.position.copy(this.mesh.position);
    ring.position.y = 0.15;
    ring.visible = true;
    ring.userData.radius = 0.5;
    ring.userData.life = 50;
    scene.add(ring);
    this.shockwaves.push(ring);
  }

  update(player, scene) {
    if (!this.alive) return;
    if (this.invuln > 0) this.invuln--;
    this.timer++;

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const wave = this.shockwaves[i];
      wave.userData.radius += 0.15;
      wave.userData.life--;
      wave.scale.set(wave.userData.radius, wave.userData.radius, 1);
      wave.material.opacity = Math.max(0, wave.userData.life / 50);
      const dist = distanceXZ(player.mesh.position, wave.position);
      if (Math.abs(dist - wave.userData.radius) < 0.6 && wave.userData.life > 40) {
        player.takeDamage();
      }
      if (wave.userData.life <= 0) {
        scene.remove(wave);
        this.shockwaves.splice(i, 1);
      }
    }

    const speedMul = 1 + (this.phase - 1) * 0.4;

    if (this.stunTimer > 0) {
      this.stunTimer--;
      this.mesh.rotation.z = Math.sin(this.timer * 0.5) * 0.1;
      this.mesh.position.y = Math.max(0.2, this.mesh.position.y - 0.05);
      this.state = 'stunned';
      return;
    }

    const toPlayer = new THREE.Vector3().subVectors(player.mesh.position, this.mesh.position);
    toPlayer.y = 0;
    const dist = toPlayer.length();

    this.jumpCooldown -= speedMul;

    if (this.state === 'idle' || this.state === 'chase') {
      this.state = 'chase';
      if (dist > 0.5) {
        toPlayer.normalize();
        this.mesh.position.x += toPlayer.x * 0.05 * speedMul;
        this.mesh.position.z += toPlayer.z * 0.05 * speedMul;
        this.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      }

      if (this.jumpCooldown <= 0) {
        this.state = 'jump';
        this.velocity.set(toPlayer.x * 0.15, 0.35, toPlayer.z * 0.15);
        this.jumpCooldown = 150 - this.phase * 20;
      }
    } else if (this.state === 'jump') {
      this.velocity.y -= 0.02;
      this.mesh.position.add(this.velocity);
      if (this.mesh.position.y <= 0.2) {
        this.mesh.position.y = 0.2;
        this.state = 'slam';
        this.timer = 0;
        this.spawnShockwave(scene);
      }
    } else if (this.state === 'slam') {
      this.mesh.scale.set(1.15, 0.85, 1.15);
      if (this.timer > 25) {
        this.mesh.scale.set(1, 1, 1);
        this.state = 'exposed';
        this.timer = 0;
        this.stunTimer = 90 - this.phase * 15;
      }
    }

    if (distanceXZ(player.mesh.position, this.mesh.position) < 1.3 &&
        Math.abs(player.mesh.position.y - this.mesh.position.y) < 1.5 &&
        this.state !== 'stunned') {
      player.takeDamage();
    }
  }
}
