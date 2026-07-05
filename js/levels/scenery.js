import * as THREE from 'three';
import { box, sphere, cylinder, cone } from '../utils.js';
import { WORLD_SCALE } from '../worldScale.js';

export function makeGradientSky(topColor, bottomColor) {
  const geo = new THREE.SphereGeometry(200, 32, 16);
  const uniforms = {
    topColor: { value: new THREE.Color(topColor) },
    bottomColor: { value: new THREE.Color(bottomColor) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(h * 0.5 + 0.5, 0.0)), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.isLevelDecor = true;
  return mesh;
}

export function addCloud(scene, x, y, z, scale = 1) {
  const group = new THREE.Group();
  const mat = { color: 0xffffff, transparent: true, opacity: 0.9 };
  for (let i = 0; i < 4; i++) {
    const puff = sphere(0.8 + Math.random() * 0.5, 0xffffff, mat);
    puff.position.set((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 1);
    group.add(puff);
  }
  group.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  group.scale.setScalar(scale);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addTree(scene, x, y, z, scale = 1) {
  const group = new THREE.Group();
  const trunk = cylinder(0.2, 0.28, 1.4, 0x6b4423);
  trunk.position.y = 0.7;
  group.add(trunk);
  const foliageColors = [0x2d7a2d, 0x349634, 0x3cae3c];
  for (let i = 0; i < 3; i++) {
    const c = cone(0.9 - i * 0.18, 1.1, foliageColors[i % foliageColors.length]);
    c.position.y = 1.5 + i * 0.7;
    group.add(c);
  }
  group.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  group.scale.setScalar(scale);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addPalmTree(scene, x, y, z, scale = 1) {
  const group = new THREE.Group();
  const trunk = cylinder(0.15, 0.22, 2.4, 0xa8894a);
  trunk.position.y = 1.2;
  trunk.rotation.z = 0.12;
  group.add(trunk);
  for (let i = 0; i < 6; i++) {
    const frond = box(1.4, 0.08, 0.35, 0x4a9c3d);
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(0.1, 2.5, 0);
    frond.rotation.y = angle;
    frond.rotation.z = -0.35;
    frond.position.x += Math.cos(angle) * 0.5;
    frond.position.z += Math.sin(angle) * 0.5;
    group.add(frond);
  }
  group.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  group.scale.setScalar(scale);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addRock(scene, x, y, z, scale = 1, color = 0x777777) {
  const rock = sphere(0.6, color);
  rock.scale.set(1 + Math.random() * 0.4, 0.7 + Math.random() * 0.3, 1 + Math.random() * 0.4);
  rock.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  rock.rotation.y = Math.random() * Math.PI;
  rock.scale.multiplyScalar(scale);
  rock.userData.isLevelDecor = true;
  scene.add(rock);
  return rock;
}

export function addPine(scene, x, y, z, scale = 1) {
  const group = new THREE.Group();
  const trunk = cylinder(0.15, 0.2, 0.8, 0x5a4632);
  trunk.position.y = 0.4;
  group.add(trunk);
  for (let i = 0; i < 4; i++) {
    const c = cone(0.7 - i * 0.13, 0.9, 0xdfefff);
    c.position.y = 1.1 + i * 0.55;
    group.add(c);
  }
  group.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  group.scale.setScalar(scale);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addSkyscraper(scene, x, y, z, w, h, d, color = 0x556677) {
  const s = WORLD_SCALE;
  const group = new THREE.Group();
  const body = box(w, h, d, color, { roughness: 0.6, metalness: 0.2 });
  body.position.y = h / 2;
  group.add(body);

  const winColor = 0xfff2b0;
  const rows = Math.max(2, Math.floor(h / 1.6));
  const colsX = Math.max(2, Math.floor(w / 1.1));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < colsX; c++) {
      if (Math.random() < 0.35) continue;
      const win = box(0.5, 0.7, 0.05, winColor, { emissive: winColor, emissiveIntensity: 0.5 });
      win.position.set(
        -w / 2 + (c + 0.5) * (w / colsX),
        0.9 + r * (h / rows),
        d / 2 + 0.03
      );
      group.add(win);
    }
  }

  const roofBlock = box(w * 0.35, 0.6, d * 0.35, 0x444444);
  roofBlock.position.y = h + 0.3;
  group.add(roofBlock);

  group.position.set(x * s, y, z * s);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addStreetLamp(scene, x, y, z) {
  const s = WORLD_SCALE;
  const group = new THREE.Group();
  const pole = cylinder(0.06, 0.08, 2.6, 0x222222);
  pole.position.y = 1.3;
  group.add(pole);
  const lamp = sphere(0.18, 0xffee99, { emissive: 0xffee99, emissiveIntensity: 0.7 });
  lamp.position.y = 2.65;
  group.add(lamp);
  group.position.set(x * s, y, z * s);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addBillboard(scene, x, y, z, text, color = 0xff3355) {
  const s = WORLD_SCALE;
  const group = new THREE.Group();
  const panel = box(3, 1.6, 0.1, 0x111111);
  group.add(panel);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, 256, 128);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 64);
  const texture = new THREE.CanvasTexture(canvas);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.4),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  face.position.z = 0.06;
  group.add(face);

  group.position.set(x * s, y, z * s);
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addTaxi(scene, x, y, z, rotationY = 0) {
  const s = WORLD_SCALE;
  const group = new THREE.Group();
  const body = box(1.8, 0.6, 0.9, 0xffcc00);
  body.position.y = 0.4;
  group.add(body);
  const cabin = box(1.1, 0.45, 0.85, 0xffcc00);
  cabin.position.set(-0.1, 0.85, 0);
  group.add(cabin);
  for (const dx of [-0.6, 0.6]) {
    for (const dz of [-0.4, 0.4]) {
      const wheel = cylinder(0.22, 0.22, 0.18, 0x222222);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(dx, 0.22, dz);
      group.add(wheel);
    }
  }
  group.position.set(x * s, y, z * s);
  group.rotation.y = rotationY;
  group.userData.isLevelDecor = true;
  scene.add(group);
  return group;
}

export function addWaterPlane(scene, x, y, z, size = 60, color = 0x2266aa) {
  const scaledSize = size * WORLD_SCALE;
  const geo = new THREE.PlaneGeometry(scaledSize, scaledSize, 24, 24);
  const mat = new THREE.MeshStandardMaterial({
    color, transparent: true, opacity: 0.85, roughness: 0.15, metalness: 0.3,
  });
  const water = new THREE.Mesh(geo, mat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  water.userData.isWater = true;
  water.userData.baseY = y;
  water.userData.isLevelDecor = true;
  scene.add(water);
  return water;
}

export function addLavaPlane(scene, x, y, z, size = 60) {
  const scaledSize = size * WORLD_SCALE;
  const geo = new THREE.PlaneGeometry(scaledSize, scaledSize, 24, 24);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xff4500, emissive: 0xff2200, emissiveIntensity: 0.6, roughness: 0.4,
  });
  const lava = new THREE.Mesh(geo, mat);
  lava.rotation.x = -Math.PI / 2;
  lava.position.set(x * WORLD_SCALE, y, z * WORLD_SCALE);
  lava.userData.isLava = true;
  lava.userData.baseY = y;
  lava.userData.isLevelDecor = true;
  scene.add(lava);
  return lava;
}

export function animateScenery(scene, time) {
  scene.traverse((obj) => {
    if (obj.userData.isWater) {
      obj.position.y = obj.userData.baseY + Math.sin(time * 0.6) * 0.08;
    } else if (obj.userData.isLava) {
      obj.material.emissiveIntensity = 0.5 + Math.sin(time * 1.5) * 0.15;
    }
  });
}
