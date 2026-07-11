import * as THREE from 'three';
import { GRAVITY, TERMINAL_VELOCITY, resolvePlayerVsPlatforms } from './physics.js';
import { WORLD_SCALE } from './worldScale.js';
import { ABILITY_INFO } from './shop.js';

const MOVE_SPEED = 0.13 * WORLD_SCALE;
const JUMP_VELOCITY = 0.34 * WORLD_SCALE;
const DOUBLE_JUMP_VELOCITY = 0.4 * WORLD_SCALE;
const ROLL_SPEED = 0.28 * WORLD_SCALE;
const ROLL_DURATION = 22;
const WALL_JUMP_VELOCITY = 0.32 * WORLD_SCALE;
const WALL_SLIDE_SPEED = -0.08 * WORLD_SCALE;
const GROUND_POUND_SPEED = -0.7 * WORLD_SCALE;
const MODEL_HEIGHT = 1.5;

export function createPlayerMesh(gltf) {
  const group = new THREE.Group();
  const model = gltf.scene;
  model.scale.setScalar(MODEL_HEIGHT);
  const halfHeight = MODEL_HEIGHT / 2;
  model.position.y = -halfHeight;
  group.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const clips = {};
  for (const clip of gltf.animations) {
    clips[clip.name] = mixer.clipAction(clip);
  }

  group.userData.model = model;
  group.userData.mixer = mixer;
  group.userData.clips = clips;
  group.userData.halfExtents = new THREE.Vector3(0.35, halfHeight, 0.35);
  group.userData.velocity = new THREE.Vector3();
  return group;
}

const ANIM_FOR_STATE = {
  idle: 'idle',
  run: 'sprint',
  air: 'jump',
  fall: 'fall',
  roll: 'jump',
  wallslide: 'fall',
  pound: 'fall',
};

export class PlayerController {
  constructor(mesh) {
    this.originalMesh = mesh;
    this.mesh = mesh;
    this.velocity = mesh.userData.velocity;
    this.mixer = mesh.userData.mixer;
    this.clips = mesh.userData.clips;
    this.currentClipName = null;
    this.onGround = false;
    this.jumpsUsed = 0;
    this.maxJumps = 2;
    this.moveSpeed = MOVE_SPEED;
    this.jumpVelocity = JUMP_VELOCITY;
    this.isRolling = false;
    this.rollTimer = 0;
    this.isGroundPounding = false;
    this.wallSlideSide = null;
    this.facingAngle = 0;
    this.moveDir = new THREE.Vector3();
    this.lives = 3;
    this.coins = 0;
    this.invulnTimer = 0;
    this.animTime = 0;
    this.state = 'idle';
    this.hatThrown = false;
    this.spawnPoint = mesh.position.clone();
    this.possessing = null;

    this.ability = null;
    this.abilityCooldown = 0;
    this.speedBoostTimer = 0;
    this.glideTimer = 0;
    this.camouflageTimer = 0;
  }

  setAbility(ability) {
    this.ability = ability;
    this.maxJumps = ability === 'triple-jump' ? 3 : 2;
  }

  possess(enemy, stats) {
    this.possessing = enemy;
    this.mesh = enemy.mesh;
    this.velocity = new THREE.Vector3();
    if (!this.mesh.userData.halfExtents) {
      this.mesh.userData.halfExtents = new THREE.Vector3(0.4, 0.45, 0.4);
    }
    // il modello nemico ha l'origine ai piedi, ma la fisica tratta mesh.position
    // come centro dell'AABB: sposto la posizione in alto di halfExtents.y e il
    // modello interno in basso della stessa quantita', cosi' i piedi restano fermi.
    const halfY = this.mesh.userData.halfExtents.y;
    this.mesh.position.y += halfY;
    for (const child of this.mesh.children) {
      child.position.y -= halfY;
    }
    this.mixer = enemy.mixer;
    this.clips = enemy.clips;
    this.currentClipName = null;
    this.moveSpeed = stats.moveSpeed;
    this.jumpVelocity = stats.jumpVelocity;
    this.maxJumps = stats.maxJumps;
    this.jumpsUsed = 0;
    this.onGround = true;
    this.originalMesh.visible = false;
  }

  unpossess() {
    const enemy = this.possessing;
    if (enemy) {
      const halfY = enemy.mesh.userData.halfExtents.y;
      enemy.mesh.position.y -= halfY;
      for (const child of enemy.mesh.children) {
        child.position.y += halfY;
      }
    }
    this.possessing = null;
    this.mesh = this.originalMesh;
    this.velocity = this.mesh.userData.velocity;
    this.mixer = this.mesh.userData.mixer;
    this.clips = this.mesh.userData.clips;
    this.currentClipName = null;
    this.moveSpeed = MOVE_SPEED;
    this.jumpVelocity = JUMP_VELOCITY;
    this.maxJumps = 2;
    this.jumpsUsed = 0;
    this.originalMesh.visible = true;
  }

  respawn() {
    if (this.possessing) {
      const enemy = this.possessing;
      enemy.possessed = false;
      this.unpossess();
      enemy.center.copy(enemy.mesh.position);
    }
    this.mesh.position.copy(this.spawnPoint);
    this.velocity.set(0, 0, 0);
    this.invulnTimer = 60;
  }

  takeDamage() {
    if (this.invulnTimer > 0 || this.camouflageTimer > 0) return false;
    this.lives -= 1;
    this.invulnTimer = 150;
    this.velocity.y = 0.3;
    return true;
  }

  // Attiva l'abilita' della tuta indossata (se disponibile) e ritorna il suo
  // id per permettere a main.js di mostrare feedback (messaggio/effetto) e,
  // per impact-web/coin-magnet/double-web, applicare l'effetto che richiede
  // accesso a nemici/monete/scena. Ritorna null se non c'e' nulla da attivare.
  activateAbility() {
    if (!this.ability || this.abilityCooldown > 0 || this.possessing) return null;
    const info = ABILITY_INFO[this.ability];
    this.abilityCooldown = info ? info.cooldown * 60 : 360;

    switch (this.ability) {
      case 'web-zip': {
        const dir = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));
        this.mesh.position.x += dir.x * 3.5;
        this.mesh.position.z += dir.z * 3.5;
        break;
      }
      case 'triple-jump':
        break; // passiva, gia' gestita in maxJumps
      case 'symbiote-dash': {
        const dir = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));
        this.mesh.position.x += dir.x * 3;
        this.mesh.position.z += dir.z * 3;
        this.invulnTimer = Math.max(this.invulnTimer, 45);
        break;
      }
      case 'shield':
        this.invulnTimer = Math.max(this.invulnTimer, 120);
        break;
      case 'camouflage':
        this.camouflageTimer = 120;
        break;
      case 'web-wings':
        this.glideTimer = 90;
        break;
      case 'speed-boost':
        this.speedBoostTimer = 180;
        break;
      default:
        break; // impact-web, coin-magnet, double-web gestite in main.js
    }
    return this.ability;
  }

  playAnim(name) {
    if (!this.clips[name] || this.currentClipName === name) return;
    const next = this.clips[name];
    const prev = this.currentClipName ? this.clips[this.currentClipName] : null;
    next.reset().fadeIn(0.15).play();
    if (prev) prev.fadeOut(0.15);
    this.currentClipName = name;
  }

  update(input, cameraYaw, platforms, dt) {
    if (this.invulnTimer > 0) this.invulnTimer--;
    if (this.abilityCooldown > 0) this.abilityCooldown--;
    if (this.speedBoostTimer > 0) this.speedBoostTimer--;
    if (this.glideTimer > 0) this.glideTimer--;
    if (this.camouflageTimer > 0) this.camouflageTimer--;

    const forward = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

    let moveX = 0, moveZ = 0;
    if (input.key('KeyW') || input.key('ArrowUp')) { moveX += forward.x; moveZ += forward.z; }
    if (input.key('KeyS') || input.key('ArrowDown')) { moveX -= forward.x; moveZ -= forward.z; }
    if (input.key('KeyA') || input.key('ArrowLeft')) { moveX -= right.x; moveZ -= right.z; }
    if (input.key('KeyD') || input.key('ArrowRight')) { moveX += right.x; moveZ += right.z; }

    const moveLen = Math.sqrt(moveX * moveX + moveZ * moveZ);
    const isMoving = moveLen > 0.01;
    if (isMoving) {
      moveX /= moveLen;
      moveZ /= moveLen;
      this.facingAngle = Math.atan2(moveX, moveZ);
    }

    if (!this.isGroundPounding) {
      let speed = this.isRolling ? ROLL_SPEED : this.moveSpeed;
      if (this.speedBoostTimer > 0) speed *= 1.6;
      if (this.isRolling || isMoving) {
        this.mesh.position.x += moveX * speed;
        this.mesh.position.z += moveZ * speed;
      }
    }

    if (this.isRolling) {
      this.rollTimer--;
      if (this.rollTimer <= 0) this.isRolling = false;
    }

    const jumpPressed = input.keyPressedOnce('Space');
    const rollPressed = input.keyPressedOnce('ShiftLeft') || input.keyPressedOnce('ShiftRight');
    const poundPressed = input.keyPressedOnce('KeyC');

    if (poundPressed && !this.onGround && !this.isGroundPounding) {
      this.isGroundPounding = true;
      this.velocity.y = GROUND_POUND_SPEED;
    }

    if (this.wallSlideSide && jumpPressed) {
      this.velocity.y = WALL_JUMP_VELOCITY;
      this.mesh.position.x += this.wallSlideSide.x * 0.6;
      this.mesh.position.z += this.wallSlideSide.z * 0.6;
      this.jumpsUsed = 1;
      this.wallSlideSide = null;
    } else if (jumpPressed && this.onGround) {
      this.velocity.y = this.jumpVelocity;
      this.onGround = false;
      this.jumpsUsed = 1;
    } else if (jumpPressed && !this.onGround && this.jumpsUsed < this.maxJumps && !this.isGroundPounding) {
      this.velocity.y = DOUBLE_JUMP_VELOCITY;
      this.jumpsUsed++;
    }

    if (rollPressed && this.onGround && !this.isRolling) {
      this.isRolling = true;
      this.rollTimer = ROLL_DURATION;
      if (!isMoving) {
        moveX = Math.sin(this.facingAngle);
        moveZ = Math.cos(this.facingAngle);
      }
    }

    if (this.wallSlideSide && this.velocity.y < WALL_SLIDE_SPEED) {
      this.velocity.y = WALL_SLIDE_SPEED;
    } else if (this.glideTimer > 0 && this.velocity.y < 0) {
      this.velocity.y += GRAVITY * 0.25;
      if (this.velocity.y < TERMINAL_VELOCITY * 0.3) this.velocity.y = TERMINAL_VELOCITY * 0.3;
    } else {
      this.velocity.y += GRAVITY;
      if (this.velocity.y < TERMINAL_VELOCITY) this.velocity.y = TERMINAL_VELOCITY;
    }

    this.mesh.position.y += this.velocity.y;

    const { onGround, onWall } = resolvePlayerVsPlatforms(this.mesh, platforms, this.velocity);
    this.onGround = onGround;
    this.wallSlideSide = (!onGround && onWall) ? onWall : null;

    if (onGround) {
      this.jumpsUsed = 0;
      if (this.isGroundPounding) {
        this.isGroundPounding = false;
        this.groundPoundImpact = true;
      }
    } else {
      this.groundPoundImpact = false;
    }

    this.mesh.rotation.y = this.facingAngle;

    this.animTime += 0.15;

    let animState = this.isGroundPounding ? 'pound'
      : this.isRolling ? 'roll'
      : this.wallSlideSide ? 'wallslide'
      : !onGround ? (this.velocity.y > 0 ? 'air' : 'fall')
      : isMoving ? 'run' : 'idle';

    this.playAnim(ANIM_FOR_STATE[animState] || 'idle');
    if (this.mixer) this.mixer.update(dt);

    if (this.mesh.position.y < -20) {
      this.takeDamage();
      this.respawn();
    }

    this.state = animState;
  }
}
