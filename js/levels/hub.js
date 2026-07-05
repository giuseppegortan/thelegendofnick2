import * as THREE from 'three';
import { addPlatform, addCoin } from './levelUtils.js';
import { makeGradientSky, addCloud, addTree, addRock } from './scenery.js';
import { box, cylinder, cone, sphere } from '../utils.js';
import { WORLD_SCALE } from '../worldScale.js';

export const name = 'Odyssey - Base';
export const skyColor = 0x8fd0f0;
export const fogColor = 0xdff3ff;

const PORTAL_COLORS = [0x3cb043, 0xE4C88A, 0x00aaff, 0xff6600, 0xffcc33, 0x8899aa];
const PORTAL_LABELS = ['Prato Verde', 'Deserto Dorato', 'Vetta Ghiacciata', 'Cratere di Fuoco', 'Torre Finale', 'New York City'];

function buildPortal(color) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.18, 12, 24),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 })
  );
  group.add(ring);
  const base = cylinder(1.2, 1.2, 0.15, 0x555566);
  base.position.y = -1.1;
  group.add(base);
  return group;
}

function buildLockedPortal() {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.18, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x444444, emissive: 0x000000 })
  );
  group.add(ring);
  const base = cylinder(1.2, 1.2, 0.15, 0x333333);
  base.position.y = -1.1;
  group.add(base);
  const lock = box(0.35, 0.4, 0.15, 0x222222);
  lock.position.y = -1.1;
  group.add(lock);
  return group;
}

function buildVendorStall() {
  const group = new THREE.Group();
  const counter = box(2.2, 1, 1, 0x8B5A2B);
  counter.position.y = 0.5;
  group.add(counter);
  const roofPost1 = cylinder(0.08, 0.08, 2, 0x6b4423);
  roofPost1.position.set(-1, 1.5, -0.4);
  group.add(roofPost1);
  const roofPost2 = cylinder(0.08, 0.08, 2, 0x6b4423);
  roofPost2.position.set(1, 1.5, -0.4);
  group.add(roofPost2);
  const roof = box(2.6, 0.15, 1.4, 0xcc4444);
  roof.position.set(0, 2.5, -0.4);
  group.add(roof);
  const sign = box(1.2, 0.5, 0.05, 0xffffff);
  sign.position.set(0, 1.6, 0.5);
  group.add(sign);
  return group;
}

const SHIP_SCALE = 0.7;

function buildOdysseyShip() {
  const group = new THREE.Group();

  // Scafo ovale
  const hull = new THREE.Mesh(
    new THREE.CylinderGeometry(9, 7, 1.6, 24),
    new THREE.MeshStandardMaterial({ color: 0xf2f2ec, roughness: 0.5 })
  );
  hull.scale.set(1, 1, 0.62);
  hull.position.y = 0;
  group.add(hull);

  const hullTrim = new THREE.Mesh(
    new THREE.TorusGeometry(8, 0.35, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xdd3333, roughness: 0.4 })
  );
  hullTrim.rotation.x = Math.PI / 2;
  hullTrim.scale.z = 0.62;
  hullTrim.position.y = 0.75;
  group.add(hullTrim);

  // Ponte
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(8.3, 8.3, 0.3, 24),
    new THREE.MeshStandardMaterial({ color: 0x8B5A2B, roughness: 0.7 })
  );
  deck.scale.set(1, 1, 0.62);
  deck.position.y = 0.95;
  group.add(deck);

  // Prua a punta
  const bow = cone(2.2, 4, 0xf2f2ec);
  bow.rotation.x = Math.PI / 2;
  bow.position.set(0, 0.4, 6.3);
  group.add(bow);

  // Cabina di comando centrale
  const cabin = box(2.6, 2.2, 2.6, 0xe8e4d8);
  cabin.position.set(0, 2.2, -3);
  group.add(cabin);
  const cabinRoof = cone(2, 1.4, 0xdd3333);
  cabinRoof.position.set(0, 4, -3);
  group.add(cabinRoof);

  // Mongolfiera/pallone superiore (riferimento iconico Odyssey)
  const balloonPole = cylinder(0.15, 0.15, 3, 0x666666);
  balloonPole.position.set(0, 5.2, -3);
  group.add(balloonPole);
  const balloon = sphere(2.2, 0xffcc33);
  balloon.position.set(0, 7.6, -3);
  group.add(balloon);
  const balloonStripe = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.15, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xdd3333 })
  );
  balloonStripe.rotation.x = Math.PI / 2;
  balloonStripe.position.set(0, 7.6, -3);
  group.add(balloonStripe);

  // Alberi/mastri laterali
  for (const side of [-1, 1]) {
    const mast = cylinder(0.12, 0.16, 3.5, 0x6b4423);
    mast.position.set(side * 5.5, 2.7, 1);
    group.add(mast);
    const flag = box(0.9, 0.6, 0.05, 0xdd3333);
    flag.position.set(side * 5.5 + side * 0.5, 4.2, 1);
    group.add(flag);
  }

  group.scale.setScalar(SHIP_SCALE);
  return group;
}

export function build(scene, gltfs, unlockedLevels) {
  const platforms = [];
  const coins = [];
  const enemies = [];

  scene.add(makeGradientSky(0x5aabde, 0xeaf6ff));
  addCloud(scene, -14, 16, -6, 1.6);
  addCloud(scene, 14, 18, -8, 1.5);
  addCloud(scene, -8, 20, -18, 1.4);
  addCloud(scene, 8, 15, 10, 1.3);

  const s = WORLD_SCALE;

  // Nuvola solida sotto la nave (il piazzale su cui si cammina attorno alla nave)
  addPlatform(scene, platforms, 0, -0.6, 0, 30, 1, 26, 0xeaf6ff);

  // Nave Odyssey al centro, il ponte funge da piattaforma calpestabile.
  // Il gruppo nave non e' scalato con WORLD_SCALE (e' un oggetto fisso, non
  // parte del layout esteso dei livelli) ma ha una sua scala propria SHIP_SCALE:
  // tutte le quote/offset locali della nave vanno quindi moltiplicati per
  // SHIP_SCALE per restare coerenti col modello rimpicciolito. La piattaforma
  // di collisione usa la stessa quota Y assoluta del deck visivo, compensando
  // lo scaling automatico di addPlatform passando y/WORLD_SCALE.
  const shipY = 0.5;
  const deckY = shipY + 0.95 * SHIP_SCALE;
  const ship = buildOdysseyShip();
  ship.position.set(0, shipY, -2 * s);
  ship.userData.isLevelDecor = true;
  scene.add(ship);
  addPlatform(scene, platforms, 0, deckY / s, -1, 15.5 * SHIP_SCALE, 0.1, 13 * SHIP_SCALE, 0x8B5A2B);

  addTree(scene, -13, -0.1, 8, 1.1);
  addTree(scene, 13, -0.1, 7, 1);
  addRock(scene, 10, -0.2, 10, 1);
  addRock(scene, -10, -0.2, 10, 0.9);

  // 6 portali disposti su due file sul ponte della nave
  const portalPositions = [
    { x: -6, z: -3.5 },
    { x: -2.2, z: -5 },
    { x: 2.2, z: -5 },
    { x: 6, z: -3.5 },
    { x: -3.5, z: -7.2 },
    { x: 3.5, z: -7.2 },
  ];

  const portals = portalPositions.map((pos, i) => {
    const unlocked = unlockedLevels.has(i);
    const portalGroup = unlocked ? buildPortal(PORTAL_COLORS[i]) : buildLockedPortal();
    const portalY = deckY + 1.25 * SHIP_SCALE;
    const px = pos.x * SHIP_SCALE * s;
    const pz = pos.z * SHIP_SCALE * s;
    portalGroup.position.set(px, portalY, pz);
    portalGroup.scale.setScalar(SHIP_SCALE);
    portalGroup.userData.isLevelDecor = true;
    scene.add(portalGroup);

    const labelSprite = makeTextSprite(unlocked ? PORTAL_LABELS[i] : '???');
    labelSprite.position.set(px, portalY + 1.3 * SHIP_SCALE, pz);
    labelSprite.userData.isLevelDecor = true;
    scene.add(labelSprite);

    return { levelIndex: i, position: new THREE.Vector3(px, portalY, pz), unlocked };
  });

  // Negozio a prua della nave
  const vendor = buildVendorStall();
  const vendorZ = 4.5 * SHIP_SCALE * s;
  vendor.position.set(0, deckY + 0.15 * SHIP_SCALE, vendorZ);
  vendor.scale.setScalar(SHIP_SCALE);
  vendor.userData.isLevelDecor = true;
  scene.add(vendor);
  const vendorLabel = makeTextSprite('Negozio');
  vendorLabel.position.set(0, deckY + 2.65 * SHIP_SCALE, vendorZ);
  vendorLabel.userData.isLevelDecor = true;
  scene.add(vendorLabel);
  const vendorPosition = new THREE.Vector3(0, deckY + 0.15 * SHIP_SCALE, vendorZ);

  addCoin(scene, coins, 3 * SHIP_SCALE, (deckY + 0.75) / s, -2 * SHIP_SCALE);
  addCoin(scene, coins, -3 * SHIP_SCALE, (deckY + 0.75) / s, -2 * SHIP_SCALE);
  addCoin(scene, coins, 0, (deckY + 0.75) / s, 1 * SHIP_SCALE);

  return {
    platforms, coins, enemies,
    goal: null,
    portals,
    vendorPosition,
    spawn: new THREE.Vector3(0, deckY + 0.6, 5.5 * SHIP_SCALE),
  };
}

function makeTextSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(20,20,30,0.55)';
  ctx.roundRect(0, 8, 256, 48, 12);
  ctx.fill();
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 34);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.2, 0.55, 1);
  return sprite;
}
