import * as THREE from 'three';

const RED_MASK = 0xc41425;

export const SKINS = [
  { id: 'default', label: 'Originale', color: 0xffffff, price: 0 },
  { id: 'crimson', label: 'Rosso Cremisi', color: 0xff4444, price: 15 },
  { id: 'azure', label: 'Blu Zaffiro', color: 0x4488ff, price: 15 },
  { id: 'gold', label: 'Oro Regale', color: 0xffcc33, price: 30 },
  { id: 'shadow', label: 'Ombra Viola', color: 0x8844cc, price: 30 },
  { id: 'emerald', label: 'Smeraldo', color: 0x33cc77, price: 25 },
  { id: 'classic-suit', label: 'Tuta Classica', color: 0xc41425, secondaryColor: 0x0e2f8f, headColor: RED_MASK, price: 40, ability: 'web-zip' },
  { id: 'advanced-suit', label: 'Advanced Suit', color: 0xb01827, secondaryColor: 0x1c1c1c, headColor: RED_MASK, price: 45, ability: 'impact-web' },
  { id: 'advanced-suit-2', label: 'Advanced Suit 2', color: 0xd6142c, secondaryColor: 0x2a2a2a, headColor: RED_MASK, price: 45, ability: 'triple-jump' },
  { id: 'black-symbiote', label: 'Tuta Simbionte Nera', color: 0x0a0a12, secondaryColor: 0x1a1a24, price: 50, ability: 'symbiote-dash' },
  { id: 'anti-ock', label: 'Anti-Ock Suit', color: 0xf2f2f2, secondaryColor: 0x1a1a1a, price: 45, ability: 'shield' },
  { id: 'miles-morales', label: 'Miles Morales', color: 0xc8102e, secondaryColor: 0x101010, headColor: RED_MASK, price: 40, ability: 'camouflage' },
  { id: 'bodega-cat', label: 'Bodega Cat Suit', color: 0xb87333, secondaryColor: 0x3d2b1f, headColor: RED_MASK, price: 20, ability: 'coin-magnet' },
  { id: 'spider-verse', label: 'Spider-Verse', color: 0x1e3fae, secondaryColor: 0xc8102e, headColor: RED_MASK, price: 35, ability: 'web-wings' },
  { id: 'peter-b-parker', label: 'Peter B. Parker', color: 0x4a2e6f, secondaryColor: 0x2e2e2e, headColor: RED_MASK, price: 35, ability: 'double-web' },
  { id: 'scarlet-spider', label: 'Scarlet Spider', color: 0x9e1b32, secondaryColor: 0xe0e0e0, headColor: RED_MASK, price: 25, ability: 'speed-boost' },
];

export const ABILITY_INFO = {
  'web-zip': { label: 'Web Zip', desc: 'Scatto rapido in avanti', cooldown: 6 },
  'impact-web': { label: 'Impact Web', desc: 'Onda d\'urto che respinge i nemici vicini', cooldown: 8 },
  'triple-jump': { label: 'Triplo Salto', desc: 'Un salto in aria in piu\' (passiva)', cooldown: 0 },
  'symbiote-dash': { label: 'Symbiote Dash', desc: 'Scatto con invulnerabilita\' breve', cooldown: 8 },
  'shield': { label: 'Scudo', desc: 'Invulnerabilita\' temporanea', cooldown: 12 },
  'camouflage': { label: 'Camouflage', desc: 'I nemici non ti vedono per un po\'', cooldown: 10 },
  'coin-magnet': { label: 'Calamita Monete', desc: 'Attira le monete vicine', cooldown: 7 },
  'web-wings': { label: 'Web Wings', desc: 'Caduta rallentata per planare', cooldown: 9 },
  'double-web': { label: 'Doppio Raggio', desc: 'Il web-shooter spara due colpi', cooldown: 6 },
  'speed-boost': { label: 'Scatto Velocita\'', desc: 'Velocita\' di movimento aumentata', cooldown: 7 },
};

function luminance(hex) {
  const r = ((hex >> 16) & 0xff) / 255;
  const g = ((hex >> 8) & 0xff) / 255;
  const b = (hex & 0xff) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Bounding box reali di assets/models/mini/character-male-a.glb (spazio locale del gltf.scene):
// body-mesh: x [-0.384, 0.384], y [0, 0.368], z [-0.163 (dietro), 0.107 (davanti)]
// head-mesh: x [-0.227, 0.227], y [0.343, 0.671], z [-0.172 (dietro), 0.168 (davanti)]
const CHEST_POS = { x: 0, y: 0.28, z: 0.11 };
const CHEST_SIZE = 0.22;
const EYES_POS = { x: 0, y: 0.5, z: 0.175 };
const EYES_SIZE = 0.28;

const webPatternCache = new Map();
function getWebPatternTexture(baseColorHex) {
  const isDark = luminance(baseColorHex) < 0.45;
  const lineColor = isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.8)';
  const lineColorFaint = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.4)';
  const seamColor = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.28)';
  const shadeColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.12)';
  const highlightColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.08)';
  const cacheKey = isDark ? 'dark' : 'light';
  if (webPatternCache.has(cacheKey)) return webPatternCache.get(cacheKey);

  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.75;

  // rumore per rendere le linee organiche invece che geometriche perfette
  const jitter = (seed) => (Math.sin(seed * 12.9898) * 43758.5453) % 1;

  // pannelli/cuciture tipo tuta tecnica: griglia irregolare di riquadri
  const panelCols = 6;
  const panelRows = 6;
  const panelW = size / panelCols;
  const panelH = size / panelRows;
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 10]);
  for (let row = 0; row <= panelRows; row++) {
    ctx.beginPath();
    const y = row * panelH + (jitter(row * 7) - 0.5) * panelH * 0.15;
    ctx.moveTo(0, y);
    for (let col = 1; col <= panelCols; col++) {
      const x = col * panelW;
      const yy = row * panelH + (jitter(row * 7 + col) - 0.5) * panelH * 0.15;
      ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  for (let col = 0; col <= panelCols; col++) {
    ctx.beginPath();
    const x = col * panelW + (jitter(col * 13) - 0.5) * panelW * 0.15;
    ctx.moveTo(x, 0);
    for (let row = 1; row <= panelRows; row++) {
      const y = row * panelH;
      const xx = col * panelW + (jitter(col * 13 + row) - 0.5) * panelW * 0.15;
      ctx.lineTo(xx, y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // leggera ombreggiatura per pannello: da' senso di volume/cuciture in rilievo
  for (let row = 0; row < panelRows; row++) {
    for (let col = 0; col < panelCols; col++) {
      const shade = jitter(row * 5 + col * 17);
      ctx.fillStyle = shade > 0.5 ? highlightColor : shadeColor;
      ctx.fillRect(col * panelW + 4, row * panelH + 4, panelW - 8, panelH - 8);
    }
  }

  // linee radiali fitte con leggero jitter (ragnatela) — piu' spesse/contrastate per essere visibili a distanza
  const radialCount = 24;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 5;
  for (let i = 0; i < radialCount; i++) {
    const angle = (i / radialCount) * Math.PI * 2;
    const wobble = jitter(i) * 0.015;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle + wobble) * maxR, cy + Math.sin(angle + wobble) * maxR);
    ctx.stroke();
  }

  // anelli concentrici, leggermente irregolari (non cerchi perfetti)
  const ringCount = 10;
  for (let r = 1; r <= ringCount; r++) {
    const baseRadius = (r / ringCount) * maxR;
    ctx.beginPath();
    for (let i = 0; i <= radialCount; i++) {
      const angle = (i / radialCount) * Math.PI * 2;
      const radius = baseRadius * (1 + (jitter(r * 31 + i) - 0.5) * 0.04);
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // micro-crepe secondarie tra i nodi per densita' extra, stile web-shooter
  ctx.strokeStyle = lineColorFaint;
  ctx.lineWidth = 2;
  for (let r = 0; r < ringCount - 1; r++) {
    const r1 = (r / ringCount) * maxR;
    const r2 = ((r + 1) / ringCount) * maxR;
    for (let i = 0; i < radialCount; i += 2) {
      const angle = (i / radialCount) * Math.PI * 2;
      const nextAngle = ((i + 1) / radialCount) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.lineTo(cx + Math.cos(nextAngle) * r2, cy + Math.sin(nextAngle) * r2);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  texture.anisotropy = 4;
  webPatternCache.set(cacheKey, texture);
  return texture;
}

const spiderLogoCache = new Map();
function getSpiderLogoTexture(baseColorHex) {
  const isDark = luminance(baseColorHex) < 0.45;
  const logoColor = isDark ? '#f5f5f5' : '#080808';
  const cacheKey = isDark ? 'dark' : 'light';
  if (spiderLogoCache.has(cacheKey)) return spiderLogoCache.get(cacheKey);

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = logoColor;
  ctx.strokeStyle = logoColor;

  // corpo del ragno (ovale centrale)
  ctx.beginPath();
  ctx.ellipse(cx, cy, size * 0.11, size * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();

  // testa
  ctx.beginPath();
  ctx.ellipse(cx, cy - size * 0.18, size * 0.07, size * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4 zampe per lato, stile logo ragno stilizzato
  ctx.lineWidth = size * 0.035;
  ctx.lineCap = 'round';
  const legAngles = [-55, -25, 15, 50];
  for (const sign of [-1, 1]) {
    for (const baseAngle of legAngles) {
      const angle = (baseAngle * sign * Math.PI) / 180 - Math.PI / 2;
      const originY = cy - size * 0.02;
      const midX = cx + Math.cos(angle) * size * 0.26;
      const midY = originY + Math.sin(angle) * size * 0.26;
      const endX = cx + Math.cos(angle) * size * 0.47;
      const endY = originY + Math.sin(angle) * size * 0.45;
      ctx.beginPath();
      ctx.moveTo(cx, originY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  spiderLogoCache.set(cacheKey, texture);
  return texture;
}

let eyesTexture = null;
function getSpiderEyesTexture() {
  if (eyesTexture) return eyesTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const cy = size / 2;

  // due occhi bianchi a goccia, stile maschera Spiderman, con bordo nero sottile
  const eyeOffsetX = size * 0.24;
  const eyeW = size * 0.19;
  const eyeH = size * 0.24;
  for (const sign of [-1, 1]) {
    const ex = size / 2 + sign * eyeOffsetX;
    ctx.save();
    ctx.translate(ex, cy);
    ctx.rotate(sign * 0.15);
    ctx.beginPath();
    ctx.moveTo(0, -eyeH * 0.55);
    ctx.quadraticCurveTo(eyeW * 0.65, -eyeH * 0.35, eyeW * 0.55, eyeH * 0.1);
    ctx.quadraticCurveTo(eyeW * 0.4, eyeH * 0.55, 0, eyeH * 0.55);
    ctx.quadraticCurveTo(-eyeW * 0.4, eyeH * 0.55, -eyeW * 0.55, eyeH * 0.1);
    ctx.quadraticCurveTo(-eyeW * 0.65, -eyeH * 0.35, 0, -eyeH * 0.55);
    ctx.closePath();
    ctx.fillStyle = '#f2f2f2';
    ctx.fill();
    ctx.lineWidth = size * 0.02;
    ctx.strokeStyle = '#0a0a0a';
    ctx.stroke();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  eyesTexture = texture;
  return texture;
}

function attachChestLogo(model, baseColorHex) {
  let logo = model.userData.chestLogo;
  if (!logo) {
    const geometry = new THREE.PlaneGeometry(CHEST_SIZE, CHEST_SIZE);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    logo = new THREE.Mesh(geometry, material);
    logo.renderOrder = 1;
    logo.position.set(CHEST_POS.x, CHEST_POS.y, CHEST_POS.z);
    model.add(logo);
    model.userData.chestLogo = logo;
  }
  logo.material.map = getSpiderLogoTexture(baseColorHex);
  logo.material.needsUpdate = true;
  logo.visible = true;
}

function attachEyes(model) {
  let eyes = model.userData.spiderEyes;
  if (!eyes) {
    const geometry = new THREE.PlaneGeometry(EYES_SIZE, EYES_SIZE * 0.6);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      map: getSpiderEyesTexture(),
    });
    eyes = new THREE.Mesh(geometry, material);
    eyes.renderOrder = 1;
    eyes.position.set(EYES_POS.x, EYES_POS.y, EYES_POS.z);
    model.add(eyes);
    model.userData.spiderEyes = eyes;
  }
  eyes.visible = true;
}

export function applySkin(playerMesh, skin) {
  const model = playerMesh.userData.model;
  if (!model) return;
  const isSuit = skin.secondaryColor !== undefined;
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      if (!child.userData.baseMaterial) {
        child.userData.baseMaterial = child.material;
      }
      if (skin.id === 'default') {
        child.material = child.userData.baseMaterial;
      } else {
        const tinted = child.userData.baseMaterial.clone();
        const isHead = child.name === 'head-mesh';
        const headColor = skin.headColor !== undefined ? skin.headColor : skin.secondaryColor;
        const useColor = (isHead && headColor !== undefined) ? headColor : skin.color;
        tinted.color = new THREE.Color(useColor);
        if (isSuit && !isHead) {
          tinted.map = getWebPatternTexture(skin.color);
          if ('metalness' in tinted) tinted.metalness = 0.55;
          if ('roughness' in tinted) tinted.roughness = 0.35;
          tinted.needsUpdate = true;
        }
        child.material = tinted;
      }
    }
  });

  if (isSuit) {
    attachChestLogo(model, skin.color);
    attachEyes(model);
  } else {
    if (model.userData.chestLogo) model.userData.chestLogo.visible = false;
    if (model.userData.spiderEyes) model.userData.spiderEyes.visible = false;
  }
}
