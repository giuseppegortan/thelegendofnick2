



import * as THREE from 'three';
import { Input } from './input.js';
import { isMobile } from './deviceDetect.js';
import { TouchControls } from './touchControls.js';
import { createPlayerMesh, PlayerController } from './player.js';
import { OrbitFollowCamera } from './camera.js';
import { createHatMesh, Cappy } from './cappy.js';
import { WebShooter } from './webshooter.js';
import { SwingRope } from './swing.js';
import { distanceXZ, updateDynamicPlatforms, resolvePlayerVsPlatforms } from './physics.js';
import { HUD } from './hud.js';
import { preloadAllModels } from './assets.js';
import { animateScenery } from './levels/scenery.js';
import { getPossessionStats } from './possession.js';
import { WORLD_SCALE } from './worldScale.js';
import { SKINS, applySkin } from './shop.js';

import * as hub from './levels/hub.js';
import * as level1 from './levels/level1_prato.js';
import * as level2 from './levels/level2_deserto.js';
import * as level3 from './levels/level3_ghiaccio.js';
import * as level4 from './levels/level4_vulcano.js';
import * as level5 from './levels/level5_torre.js';
import * as level6 from './levels/level6_newyork.js';

const LEVELS = [level1, level2, level3, level4, level5, level6];

const loadingScreen = document.createElement('div');
loadingScreen.style.cssText = `
  position: fixed; inset: 0; background: #10131c; color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-family: sans-serif; font-size: 20px; z-index: 100;
`;
loadingScreen.textContent = 'Caricamento modelli...';
document.body.appendChild(loadingScreen);

async function init() {
  const gltfs = await preloadAllModels();
  loadingScreen.remove();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const mobile = isMobile();
  const input = new Input(renderer.domElement, { enablePointerLock: !mobile });
  const hud = new HUD();
  if (mobile) {
    hud.hideHint();
    hud.setMobileLayout();
  }
  const orbitCam = new OrbitFollowCamera(camera);
  const clock = new THREE.Clock();

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.1);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(8, 15, 8);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const playerMesh = createPlayerMesh(gltfs.player);
  scene.add(playerMesh);
  const player = new PlayerController(playerMesh);

  const hatMesh = createHatMesh();
  scene.add(hatMesh);
  const cappy = new Cappy(scene, hatMesh);
  const webShooter = new WebShooter(scene);
  const swingRope = new SwingRope(scene);

  const unlockedLevels = new Set([0, 5]); // 5 = New York City, sempre sbloccato come bonus
  const completedLevels = new Set();
  const ownedSkinIds = new Set(['default']);
  let currentSkinId = 'default';

  let currentLevelIndex = -1; // -1 = hub
  let levelData = null;
  let gameState = 'playing';
  let inShop = false;
  let shopSelection = 0;

  function clearLevel() {
    if (!levelData) return;
    for (const p of levelData.platforms) scene.remove(p);
    for (const c of levelData.coins) scene.remove(c);
    for (const e of levelData.enemies) scene.remove(e.mesh);
    if (levelData.goal) scene.remove(levelData.goal);
    if (levelData.boss) scene.remove(levelData.boss.mesh);

    const decor = [];
    scene.traverse((obj) => {
      if (obj.userData.isLevelDecor) decor.push(obj);
    });
    for (const obj of decor) scene.remove(obj);
  }

  function loadHub() {
    clearLevel();
    currentLevelIndex = -1;
    levelData = hub.build(scene, gltfs, unlockedLevels);
    scene.background = new THREE.Color(hub.skyColor);
    scene.fog = new THREE.Fog(hub.fogColor, 15 * WORLD_SCALE, 90 * WORLD_SCALE);

    player.mesh.position.copy(levelData.spawn);
    player.spawnPoint = levelData.spawn.clone();
    player.velocity.set(0, 0, 0);
    cappy.active = false;
    cappy.mesh.visible = false;

    hud.showMessage('Base Odyssey', 1800);
    gameState = 'playing';
  }

  function loadLevel(index) {
    clearLevel();
    currentLevelIndex = index;
    const mod = LEVELS[index];
    levelData = mod.build(scene, gltfs);
    scene.background = new THREE.Color(mod.skyColor);
    scene.fog = new THREE.Fog(mod.fogColor, 15 * WORLD_SCALE, 70 * WORLD_SCALE);

    player.mesh.position.copy(levelData.spawn);
    player.spawnPoint = levelData.spawn.clone();
    player.velocity.set(0, 0, 0);
    cappy.active = false;
    cappy.mesh.visible = false;

    hud.showMessage(mod.name, 2200);
    gameState = 'playing';
  }

  loadHub();

  if (mobile) {
    new TouchControls(input, () => ({ inShop }));
  }

  function respawnCheck() {
    if (player.lives <= 0) {
      player.lives = 3;
      hud.showMessage('GAME OVER — torni alla base', 2200);
      loadHub();
    }
  }

  function throwHat() {
    if (input.consumeClick() && !cappy.active && !player.possessing) {
      const dir = new THREE.Vector3(Math.sin(player.facingAngle), 0, Math.cos(player.facingAngle));
      const feetPos = player.mesh.position.clone();
      feetPos.y -= player.mesh.userData.halfExtents.y;
      cappy.throw_(feetPos, dir);
    }
  }

  function getSwingTargets() {
    const targets = [...levelData.platforms];
    scene.traverse((obj) => {
      if (obj.userData.isLevelDecor && obj.isMesh) targets.push(obj);
    });
    return targets;
  }

  function handleSwing(dt) {
    if (player.possessing) {
      if (swingRope.active) swingRope.detach();
      return false;
    }

    if (input.isRightClick()) {
      if (!swingRope.active) {
        swingRope.tryAttach(player.mesh.position, orbitCam.yaw, getSwingTargets());
      }
    } else if (swingRope.active) {
      swingRope.detach();
    }

    if (!swingRope.active) return false;

    const forward = new THREE.Vector3(-Math.sin(orbitCam.yaw), 0, -Math.cos(orbitCam.yaw));
    const right = new THREE.Vector3(Math.cos(orbitCam.yaw), 0, -Math.sin(orbitCam.yaw));
    swingRope.update(player.mesh, player.velocity, input, forward, right);

    const { onGround } = resolvePlayerVsPlatforms(player.mesh, levelData.platforms, player.velocity);
    if (onGround) {
      player.onGround = true;
      player.jumpsUsed = 0;
      swingRope.detach();
    }

    if (input.keyPressedOnce('Space')) {
      swingRope.detach();
      player.velocity.y = Math.max(player.velocity.y, 0.28 * WORLD_SCALE);
      player.jumpsUsed = 1;
    }

    player.mixer?.update(dt);
    return true;
  }

  function shootWeb() {
    if (input.keyPressedOnce('KeyU') && !player.possessing) {
      const dir = new THREE.Vector3(Math.sin(player.facingAngle), 0, Math.cos(player.facingAngle));
      const feetPos = player.mesh.position.clone();
      feetPos.y -= player.mesh.userData.halfExtents.y;
      webShooter.shoot(feetPos, dir);
    }
  }

  function handleCoinsAndEnemies(dt) {
    const coins = levelData.coins;
    for (let i = coins.length - 1; i >= 0; i--) {
      if (player.mesh.position.distanceTo(coins[i].position) < 1) {
        scene.remove(coins[i]);
        coins.splice(i, 1);
        player.coins++;
      } else {
        coins[i].rotation.y += 0.08;
      }
    }

    for (const enemy of levelData.enemies) {
      if (enemy === player.possessing) continue;
      enemy.update(dt);
      if (!enemy.alive) continue;

      if (enemy.stompable && enemy.checkStomp(player)) {
        enemy.kill(scene);
        player.velocity.y = 0.28;
        continue;
      }

      const bodyDist = distanceXZ(player.mesh.position, enemy.mesh.position);
      const minDist = 0.7;
      if (bodyDist < minDist && Math.abs(player.mesh.position.y - enemy.mesh.position.y) < 0.8) {
        const away = new THREE.Vector3().subVectors(player.mesh.position, enemy.mesh.position);
        away.y = 0;
        if (away.lengthSq() < 0.0001) away.set(1, 0, 0);
        away.normalize();
        const push = minDist - bodyDist;
        player.mesh.position.x += away.x * push;
        player.mesh.position.z += away.z * push;
      }

      if (enemy.checkTouch(player)) {
        if (player.takeDamage()) {
          const away = new THREE.Vector3().subVectors(player.mesh.position, enemy.mesh.position);
          away.y = 0;
          if (away.lengthSq() < 0.0001) away.set(1, 0, 0);
          away.normalize();
          player.mesh.position.x += away.x * 1.5;
          player.mesh.position.z += away.z * 1.5;
        }
      }
    }

    if (!player.possessing) {
      cappy.update(player.mesh.position, levelData.enemies, (enemy) => {
        if (!enemy.modelKey) {
          enemy.kill(scene);
          return;
        }
        const stats = getPossessionStats(enemy.modelKey);
        enemy.possessed = true;
        player.possess(enemy, stats);
        hud.showMessage(`Possiedi: ${stats.label} — premi E per uscire`, 2200);
      });
    }

    webShooter.update(levelData.enemies, (enemy) => {
      enemy.kill(scene);
    });
  }

  function handlePossessionExit() {
    if (player.possessing && input.keyPressedOnce('KeyE')) {
      const enemy = player.possessing;
      const exitPos = enemy.mesh.position.clone();
      enemy.possessed = false;
      enemy.angle = Math.atan2(exitPos.z - enemy.center.z, exitPos.x - enemy.center.x);
      player.unpossess();
      player.mesh.position.copy(exitPos);
      player.mesh.position.y += 0.1;
    }
  }

  function handleGoalAndBoss() {
    if (levelData.boss) {
      const boss = levelData.boss;
      if (boss.alive) {
        boss.update(player, scene);
        if (boss.state === 'exposed' && cappy.active) {
          if (distanceXZ(cappy.mesh.position, boss.mesh.position) < 1.3) {
            boss.hit();
          }
        }
        if (boss.state === 'exposed' && !cappy.active) {
          if (distanceXZ(player.mesh.position, boss.mesh.position) < 1.5 &&
              player.mesh.position.y - boss.mesh.position.y > 0.5 && player.velocity.y < 0) {
            boss.hit();
            player.velocity.y = 0.3;
          }
        }
      } else if (boss.defeated && !levelData.goal.visible) {
        levelData.goal.visible = true;
        hud.showMessage('Boss sconfitto! Vai al portale', 2500);
      }
    }

    if (levelData.goal && levelData.goal.visible !== false &&
        player.mesh.position.distanceTo(levelData.goal.position) < 1.6) {
      unlockedLevels.add(currentLevelIndex + 1);
      completedLevels.add(currentLevelIndex);
      const mainStoryComplete = [0, 1, 2, 3, 4].every((i) => completedLevels.has(i));
      if (mainStoryComplete) {
        gameState = 'won';
        hud.showMessage('COMPLIMENTI! Hai completato l\'avventura', 0);
      } else {
        hud.showMessage('Livello completato! Torni alla base', 2000);
        loadHub();
      }
    }
  }

  function buySkin(index) {
    const skin = SKINS[index];
    if (ownedSkinIds.has(skin.id)) {
      currentSkinId = skin.id;
      applySkin(player.originalMesh, skin);
      hud.showMessage(`Indossi: ${skin.label}`, 1500);
    } else if (player.coins >= skin.price) {
      player.coins -= skin.price;
      ownedSkinIds.add(skin.id);
      currentSkinId = skin.id;
      applySkin(player.originalMesh, skin);
      hud.showMessage(`Acquistata: ${skin.label}`, 1800);
    } else {
      hud.showMessage('Monete insufficienti', 1200);
    }
  }

  function handleHubInteractions() {
    if (currentLevelIndex !== -1) return;

    let nearestPortal = null;
    let nearestPortalDist = 2.4;
    for (const portal of levelData.portals) {
      const d = distanceXZ(player.mesh.position, portal.position);
      if (d < nearestPortalDist) {
        nearestPortalDist = d;
        nearestPortal = portal;
      }
    }

    const vendorDist = distanceXZ(player.mesh.position, levelData.vendorPosition);
    const nearVendor = vendorDist < 2.6;

    if (inShop) {
      hud.showShop(SKINS, shopSelection, player.coins, ownedSkinIds, mobile ? buySkin : null);
      if (input.keyPressedOnce('ArrowUp')) {
        shopSelection = (shopSelection - 1 + SKINS.length) % SKINS.length;
      }
      if (input.keyPressedOnce('ArrowDown')) {
        shopSelection = (shopSelection + 1) % SKINS.length;
      }
      if (input.keyPressedOnce('Enter')) {
        buySkin(shopSelection);
      }
      if (input.keyPressedOnce('KeyQ')) {
        inShop = false;
        hud.hideShop();
      }
      return;
    }

    if (nearVendor) {
      hud.showInteractPrompt('Premi E per aprire il negozio');
      if (input.keyPressedOnce('KeyE')) {
        inShop = true;
        shopSelection = 0;
      }
      return;
    }
    hud.hideInteractPrompt();

    if (nearestPortal) {
      if (nearestPortal.unlocked) {
        hud.showInteractPrompt('Premi E per entrare');
        if (input.keyPressedOnce('KeyE')) {
          loadLevel(nearestPortal.levelIndex);
        }
      } else {
        hud.showInteractPrompt('Portale bloccato');
      }
    }
  }

  function resetGame() {
    player.lives = 3;
    player.coins = 0;
    unlockedLevels.clear();
    unlockedLevels.add(0);
    unlockedLevels.add(5); // New York City, sempre sbloccato come bonus
    completedLevels.clear();
    loadHub();
  }

  function update(dt) {
    if (gameState === 'gameover' || gameState === 'won') {
      if (input.keyPressedOnce('KeyR')) {
        resetGame();
      }
      input.update();
      return;
    }

    updateDynamicPlatforms(levelData.platforms, dt * 60);

    if (!inShop) {
      const swinging = handleSwing(dt);
      if (!swinging) {
        player.update(input, orbitCam.yaw, levelData.platforms, dt);
      }
      handlePossessionExit();
      throwHat();
      shootWeb();
      handleCoinsAndEnemies(dt);
      handleGoalAndBoss();
      respawnCheck();
    }
    handleHubInteractions();
    animateScenery(scene, clock.elapsedTime);

    orbitCam.update(input, player.mesh.position);

    hud.update({
      lives: player.lives,
      coins: player.coins,
      levelName: currentLevelIndex === -1 ? hub.name : LEVELS[currentLevelIndex].name,
      levelIndex: currentLevelIndex === -1 ? 0 : currentLevelIndex + 1,
      totalLevels: LEVELS.length,
      boss: levelData.boss && levelData.boss.alive ? levelData.boss : null,
      possessedLabel: player.possessing ? getPossessionStats(player.possessing.modelKey).label : null,
    });

    input.update();
  }

  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.1);
    update(dt);
    renderer.render(scene, camera);
  }

  loop();
}

init();
