import * as THREE from 'three';
import { WORLD_SCALE } from './worldScale.js';

export const GRAVITY = -0.028 * WORLD_SCALE;
export const TERMINAL_VELOCITY = -0.9 * WORLD_SCALE;

export function getAABB(mesh, halfExtents) {
  const min = new THREE.Vector3(
    mesh.position.x - halfExtents.x,
    mesh.position.y - halfExtents.y,
    mesh.position.z - halfExtents.z
  );
  const max = new THREE.Vector3(
    mesh.position.x + halfExtents.x,
    mesh.position.y + halfExtents.y,
    mesh.position.z + halfExtents.z
  );
  return { min, max };
}

export function platformAABB(platform) {
  const he = platform.userData.halfExtents;
  const min = new THREE.Vector3(
    platform.position.x - he.x,
    platform.position.y - he.y,
    platform.position.z - he.z
  );
  const max = new THREE.Vector3(
    platform.position.x + he.x,
    platform.position.y + he.y,
    platform.position.z + he.z
  );
  return { min, max };
}

export function resolvePlayerVsPlatforms(player, platforms, velocity) {
  const pHalf = player.userData.halfExtents;
  let onGround = false;
  let onWall = null;
  let standingOn = null;

  for (const plat of platforms) {
    if (plat.userData.collapsed) continue;

    const pMin = new THREE.Vector3(
      player.position.x - pHalf.x,
      player.position.y - pHalf.y,
      player.position.z - pHalf.z
    );
    const pMax = new THREE.Vector3(
      player.position.x + pHalf.x,
      player.position.y + pHalf.y,
      player.position.z + pHalf.z
    );
    const { min: bMin, max: bMax } = platformAABB(plat);

    const overlapX = Math.min(pMax.x, bMax.x) - Math.max(pMin.x, bMin.x);
    const overlapY = Math.min(pMax.y, bMax.y) - Math.max(pMin.y, bMin.y);
    const overlapZ = Math.min(pMax.z, bMax.z) - Math.max(pMin.z, bMin.z);

    if (overlapX > 0 && overlapY > 0 && overlapZ > 0) {
      if (overlapY <= overlapX && overlapY <= overlapZ) {
        if (player.position.y > plat.position.y) {
          player.position.y += overlapY;
          onGround = true;
          standingOn = plat;
          if (velocity) velocity.y = 0;
        } else {
          player.position.y -= overlapY;
          if (velocity) velocity.y = 0;
        }
      } else if (overlapX <= overlapZ) {
        if (player.position.x > plat.position.x) {
          player.position.x += overlapX;
        } else {
          player.position.x -= overlapX;
        }
        onWall = { x: plat.position.x < player.position.x ? -1 : 1, z: 0 };
      } else {
        if (player.position.z > plat.position.z) {
          player.position.z += overlapZ;
        } else {
          player.position.z -= overlapZ;
        }
        onWall = { x: 0, z: plat.position.z < player.position.z ? -1 : 1 };
      }
    }
  }

  if (standingOn) {
    if (standingOn.userData.deltaPos) {
      player.position.x += standingOn.userData.deltaPos.x;
      player.position.z += standingOn.userData.deltaPos.z;
    }
    if (standingOn.userData.collapsible && standingOn.userData.collapseTimer === undefined) {
      standingOn.userData.collapseTimer = standingOn.userData.collapseDelay ?? 45;
    }
  }

  return { onGround, onWall, standingOn };
}

export function updateDynamicPlatforms(platforms, dt) {
  for (const plat of platforms) {
    plat.userData.deltaPos = null;

    if (plat.userData.moving) {
      const m = plat.userData.moving;
      m.t += dt * m.speed;
      const prev = plat.position.clone();
      const offset = Math.sin(m.t) * m.range;
      plat.position[m.axis] = m.origin[m.axis] + offset;
      plat.userData.deltaPos = new THREE.Vector3().subVectors(plat.position, prev);
    }

    if (plat.userData.collapsible && plat.userData.collapseTimer !== undefined && !plat.userData.collapsed) {
      plat.userData.collapseTimer -= 1;
      if (plat.userData.collapseTimer <= 20 && plat.userData.collapseTimer > 0) {
        plat.visible = Math.floor(plat.userData.collapseTimer / 4) % 2 === 0;
      }
      if (plat.userData.collapseTimer <= 0) {
        plat.userData.collapsed = true;
        plat.visible = false;
      }
    }
  }
}

export function distanceXZ(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}
