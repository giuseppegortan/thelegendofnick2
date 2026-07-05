import * as THREE from 'three';

export function box(w, h, d, color, opts = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, ...opts });
  return new THREE.Mesh(geo, mat);
}

export function sphere(r, color, opts = {}) {
  const geo = new THREE.SphereGeometry(r, 16, 16);
  const mat = new THREE.MeshStandardMaterial({ color, ...opts });
  return new THREE.Mesh(geo, mat);
}

export function cylinder(rt, rb, h, color, opts = {}) {
  const geo = new THREE.CylinderGeometry(rt, rb, h, 12);
  const mat = new THREE.MeshStandardMaterial({ color, ...opts });
  return new THREE.Mesh(geo, mat);
}

export function cone(r, h, color, opts = {}) {
  const geo = new THREE.ConeGeometry(r, h, 12);
  const mat = new THREE.MeshStandardMaterial({ color, ...opts });
  return new THREE.Mesh(geo, mat);
}

export function aabbIntersect(minA, maxA, minB, maxB) {
  return (
    minA.x <= maxB.x && maxA.x >= minB.x &&
    minA.y <= maxB.y && maxA.y >= minB.y &&
    minA.z <= maxB.z && maxA.z >= minB.z
  );
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
