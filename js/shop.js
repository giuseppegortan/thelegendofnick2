import * as THREE from 'three';

export const SKINS = [
  { id: 'default', label: 'Originale', color: 0xffffff, price: 0 },
  { id: 'crimson', label: 'Rosso Cremisi', color: 0xff4444, price: 15 },
  { id: 'azure', label: 'Blu Zaffiro', color: 0x4488ff, price: 15 },
  { id: 'gold', label: 'Oro Regale', color: 0xffcc33, price: 30 },
  { id: 'shadow', label: 'Ombra Viola', color: 0x8844cc, price: 30 },
  { id: 'emerald', label: 'Smeraldo', color: 0x33cc77, price: 25 },
];

export function applySkin(playerMesh, skin) {
  const model = playerMesh.userData.model;
  if (!model) return;
  model.traverse((child) => {
    if (child.isMesh && child.material) {
      if (!child.userData.baseMaterial) {
        child.userData.baseMaterial = child.material;
      }
      if (skin.id === 'default') {
        child.material = child.userData.baseMaterial;
      } else {
        const tinted = child.userData.baseMaterial.clone();
        tinted.color = new THREE.Color(skin.color);
        child.material = tinted;
      }
    }
  });
}
