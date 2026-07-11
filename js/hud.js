export class HUD {
  constructor() {
    this.root = document.createElement('div');
    this.root.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      pointer-events: none; font-family: 'Trebuchet MS', sans-serif; color: white;
      text-shadow: 2px 2px 3px rgba(0,0,0,0.8); z-index: 10;
    `;
    document.body.appendChild(this.root);

    this.topBar = document.createElement('div');
    this.topBar.style.cssText = `
      position: absolute; top: 16px; left: 16px; right: 16px;
      display: flex; justify-content: space-between; font-size: 22px; font-weight: bold;
    `;
    this.root.appendChild(this.topBar);

    this.livesEl = document.createElement('div');
    this.coinsEl = document.createElement('div');
    this.levelEl = document.createElement('div');
    this.bossHpEl = document.createElement('div');
    this.bossHpEl.style.cssText = `
      position: absolute; top: 16px; left: 50%; transform: translateX(-50%);
      font-size: 20px; font-weight: bold; color: #ff5555; display: none;
    `;
    this.topBar.appendChild(this.livesEl);
    this.topBar.appendChild(this.levelEl);
    this.topBar.appendChild(this.coinsEl);
    this.root.appendChild(this.bossHpEl);

    this.message = document.createElement('div');
    this.message.style.cssText = `
      position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%);
      font-size: 48px; font-weight: bold; text-align: center; display: none;
    `;
    this.root.appendChild(this.message);

    this.possessedLabel = document.createElement('div');
    this.possessedLabel.style.cssText = `
      position: absolute; bottom: 60px; left: 16px; font-size: 16px; font-weight: bold;
      color: #ffdd55; display: none;
    `;
    this.root.appendChild(this.possessedLabel);

    this.abilityLabel = document.createElement('div');
    this.abilityLabel.style.cssText = `
      position: absolute; bottom: 90px; right: 16px; font-size: 15px; font-weight: bold;
      color: #7fd8ff; display: none; text-align: right;
    `;
    this.root.appendChild(this.abilityLabel);

    this.hint = document.createElement('div');
    this.hint.style.cssText = `
      position: absolute; bottom: 16px; left: 16px; font-size: 14px; opacity: 0.85;
      line-height: 1.5;
    `;
    this.hint.innerHTML = 'WASD muovi &middot; mouse guarda &middot; Spazio salta (doppio in aria) &middot; Shift capriola &middot; C ground pound &middot; Click lancia cappello &middot; U ragnatela &middot; F abilita\' tuta';
    this.root.appendChild(this.hint);

    this.interactPrompt = document.createElement('div');
    this.interactPrompt.style.cssText = `
      position: absolute; bottom: 90px; left: 50%; transform: translateX(-50%);
      font-size: 16px; font-weight: bold; display: none;
      background: rgba(20,20,30,0.6); padding: 6px 14px; border-radius: 8px;
    `;
    this.root.appendChild(this.interactPrompt);

    this.shopPanel = document.createElement('div');
    this.shopPanel.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: rgba(18,20,28,0.95); border: 2px solid #ffcc33; border-radius: 14px;
      padding: 24px 28px; min-width: 340px; pointer-events: none; display: none;
    `;
    document.body.appendChild(this.shopPanel);
  }

  showInteractPrompt(text) {
    this.interactPrompt.textContent = text;
    this.interactPrompt.style.display = 'block';
  }

  setMobileLayout() {
    this.interactPrompt.style.bottom = '210px';
    this.interactPrompt.style.left = '20px';
    this.interactPrompt.style.right = 'auto';
    this.interactPrompt.style.transform = 'none';
  }

  hideInteractPrompt() {
    this.interactPrompt.style.display = 'none';
  }

  showShop(skins, selectedIndex, coins, ownedIds, onSkinTap = null) {
    this.shopPanel.style.display = 'block';
    this.shopPanel.style.pointerEvents = onSkinTap ? 'auto' : 'none';
    const rows = skins.map((skin, i) => {
      const owned = ownedIds.has(skin.id);
      const selected = i === selectedIndex;
      const hex = '#' + skin.color.toString(16).padStart(6, '0');
      const priceLabel = owned ? 'Posseduta' : `${skin.price} monete`;
      return `
        <div data-skin-index="${i}" style="display:flex; align-items:center; gap:10px; padding:6px 8px; border-radius:8px;
          background:${selected ? 'rgba(255,204,51,0.18)' : 'transparent'}; ${onSkinTap ? 'pointer-events:auto; cursor:pointer;' : ''}">
          <div style="width:18px;height:18px;border-radius:50%;background:${hex};border:1px solid #fff8;"></div>
          <div style="flex:1;">${skin.label}</div>
          <div style="opacity:0.8; font-size:13px;">${priceLabel}</div>
        </div>
      `;
    }).join('');
    const hint = onSkinTap
      ? `Monete: ${coins} &middot; Tocca uno skin per comprare/indossare &middot; bottone E per uscire`
      : `Monete: ${coins} &middot; Frecce Su/Giu per scegliere &middot; Invio per comprare/indossare &middot; Q per uscire`;
    this.shopPanel.innerHTML = `
      <div style="font-size:20px; font-weight:bold; margin-bottom:4px; color:#ffcc33;">Negozio di Cappy</div>
      <div style="font-size:13px; opacity:0.75; margin-bottom:14px;">${hint}</div>
      ${rows}
    `;
    if (onSkinTap) {
      for (const row of this.shopPanel.querySelectorAll('[data-skin-index]')) {
        row.addEventListener('touchstart', e => {
          e.preventDefault();
          onSkinTap(Number(row.dataset.skinIndex));
        }, { passive: false });
      }
    }
  }

  hideShop() {
    this.shopPanel.style.display = 'none';
  }

  update({ lives, coins, levelName, levelIndex, totalLevels, boss, possessedLabel, ability }) {
    this.livesEl.textContent = `❤ x${Math.max(0, lives)}`;
    this.coinsEl.textContent = `● ${coins}`;
    this.levelEl.textContent = levelIndex === 0 ? levelName : `${levelIndex}/${totalLevels} — ${levelName}`;

    if (boss) {
      this.bossHpEl.style.display = 'block';
      const pips = '★'.repeat(boss.hp) + '☆'.repeat(Math.max(0, 3 - boss.hp));
      this.bossHpEl.textContent = `BOSS — Fase ${boss.phase}/${boss.maxPhase}  ${pips}`;
    } else {
      this.bossHpEl.style.display = 'none';
    }

    if (possessedLabel) {
      this.possessedLabel.style.display = 'block';
      this.possessedLabel.textContent = `Possesso: ${possessedLabel} (E per uscire)`;
    } else {
      this.possessedLabel.style.display = 'none';
    }

    if (ability) {
      this.abilityLabel.style.display = 'block';
      const status = ability.cooldown > 0 ? `ricarica ${Math.ceil(ability.cooldown)}s` : 'pronta [F]';
      this.abilityLabel.textContent = `${ability.label} — ${status}`;
    } else {
      this.abilityLabel.style.display = 'none';
    }
  }

  showMessage(text, duration = 2000) {
    this.message.textContent = text;
    this.message.style.display = 'block';
    clearTimeout(this._msgTimeout);
    if (duration > 0) {
      this._msgTimeout = setTimeout(() => {
        this.message.style.display = 'none';
      }, duration);
    }
  }

  hideMessage() {
    this.message.style.display = 'none';
  }

  hideHint() {
    this.hint.style.display = 'none';
  }
}
