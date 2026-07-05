const DEADZONE = 0.25;

export class TouchControls {
  constructor(input, getShopState) {
    this.input = input;
    this.getShopState = getShopState; // () => { inShop: bool, skins, onSkinTap(index) }

    this.root = document.createElement('div');
    this.root.style.cssText = `
      position: fixed; inset: 0; z-index: 20; touch-action: none;
    `;
    document.body.appendChild(this.root);

    this._buildJoystick();
    this._buildLookArea();
    this._buildButtons();
  }

  _buildJoystick() {
    const base = document.createElement('div');
    base.style.cssText = `
      position: absolute; left: 24px; bottom: 24px; width: 120px; height: 120px;
      border-radius: 50%; background: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.35);
      touch-action: none;
    `;
    const stick = document.createElement('div');
    stick.style.cssText = `
      position: absolute; left: 35px; top: 35px; width: 50px; height: 50px;
      border-radius: 50%; background: rgba(255,255,255,0.55);
      touch-action: none;
    `;
    base.appendChild(stick);
    this.root.appendChild(base);

    let touchId = null;
    let originX = 0, originY = 0;
    const radius = 45;

    const resetKeys = () => {
      this.input.setVirtualKey('KeyW', false);
      this.input.setVirtualKey('KeyS', false);
      this.input.setVirtualKey('KeyA', false);
      this.input.setVirtualKey('KeyD', false);
    };

    const handleMove = (dx, dy) => {
      const len = Math.hypot(dx, dy);
      const clampedLen = Math.min(len, radius);
      const nx = len > 0 ? (dx / len) * clampedLen : 0;
      const ny = len > 0 ? (dy / len) * clampedLen : 0;
      stick.style.left = 35 + nx + 'px';
      stick.style.top = 35 + ny + 'px';

      const normX = nx / radius;
      const normY = ny / radius;
      resetKeys();
      if (normY < -DEADZONE) this.input.setVirtualKey('KeyW', true);
      if (normY > DEADZONE) this.input.setVirtualKey('KeyS', true);
      if (normX < -DEADZONE) this.input.setVirtualKey('KeyA', true);
      if (normX > DEADZONE) this.input.setVirtualKey('KeyD', true);
    };

    base.addEventListener('touchstart', e => {
      const t = e.changedTouches[0];
      touchId = t.identifier;
      const rect = base.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
      handleMove(t.clientX - originX, t.clientY - originY);
      e.preventDefault();
    }, { passive: false });

    base.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          handleMove(t.clientX - originX, t.clientY - originY);
        }
      }
      e.preventDefault();
    }, { passive: false });

    const end = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          touchId = null;
          stick.style.left = '35px';
          stick.style.top = '35px';
          resetKeys();
        }
      }
    };
    base.addEventListener('touchend', end);
    base.addEventListener('touchcancel', end);
  }

  _buildLookArea() {
    const area = document.createElement('div');
    area.style.cssText = `
      position: absolute; right: 0; top: 0; width: 55%; height: 70%;
      touch-action: none;
    `;
    this.root.appendChild(area);

    let touchId = null;
    let lastX = 0, lastY = 0;

    area.addEventListener('touchstart', e => {
      const t = e.changedTouches[0];
      touchId = t.identifier;
      lastX = t.clientX;
      lastY = t.clientY;
    }, { passive: true });

    area.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) {
          const dx = t.clientX - lastX;
          const dy = t.clientY - lastY;
          lastX = t.clientX;
          lastY = t.clientY;
          this.input.addLookDelta(dx * 3, dy * 3);
        }
      }
      e.preventDefault();
    }, { passive: false });

    const end = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId) touchId = null;
      }
    };
    area.addEventListener('touchend', end);
    area.addEventListener('touchcancel', end);
  }

  _buildButtons() {
    const wrap = document.createElement('div');
    wrap.style.cssText = `
      position: absolute; right: 20px; bottom: 20px; width: 170px; height: 170px;
      touch-action: none;
    `;
    this.root.appendChild(wrap);

    const makeButton = (label, style) => {
      const btn = document.createElement('div');
      btn.textContent = label;
      btn.style.cssText = `
        position: absolute; width: 64px; height: 64px; border-radius: 50%;
        background: rgba(255,255,255,0.25); border: 2px solid rgba(255,255,255,0.45);
        display: flex; align-items: center; justify-content: center;
        font-family: sans-serif; font-weight: bold; color: #fff; font-size: 12px;
        touch-action: none; user-select: none;
        ${style}
      `;
      wrap.appendChild(btn);
      return btn;
    };

    const jumpBtn = makeButton('JUMP', 'right: 0; bottom: 55px;');
    const cappyBtn = makeButton('CAPPY', 'right: 60px; bottom: 100px;');
    const webBtn = makeButton('WEB', 'right: 60px; bottom: 10px;');
    const swingBtn = makeButton('SWING', 'right: 115px; bottom: 115px;');
    const interactBtn = makeButton('E', 'right: 115px; bottom: 55px;');

    this._bindButton(jumpBtn, 'Space');
    this._bindButton(webBtn, 'KeyU');

    swingBtn.addEventListener('touchstart', e => {
      e.preventDefault();
      this.input.virtualRightClick = true;
    }, { passive: false });
    const releaseSwing = e => {
      e.preventDefault();
      this.input.virtualRightClick = false;
    };
    swingBtn.addEventListener('touchend', releaseSwing, { passive: false });
    swingBtn.addEventListener('touchcancel', releaseSwing, { passive: false });

    cappyBtn.addEventListener('touchstart', e => {
      e.preventDefault();
      this.input.triggerVirtualClick();
    }, { passive: false });

    interactBtn.addEventListener('touchstart', e => {
      e.preventDefault();
      const shop = this.getShopState();
      if (shop && shop.inShop) {
        this.input.setVirtualKey('KeyQ', true);
      } else {
        this.input.setVirtualKey('KeyE', true);
      }
    }, { passive: false });
    interactBtn.addEventListener('touchend', e => {
      e.preventDefault();
      this.input.setVirtualKey('KeyQ', false);
      this.input.setVirtualKey('KeyE', false);
    }, { passive: false });
  }

  _bindButton(btn, code) {
    btn.addEventListener('touchstart', e => {
      e.preventDefault();
      this.input.setVirtualKey(code, true);
    }, { passive: false });
    const release = e => {
      e.preventDefault();
      this.input.setVirtualKey(code, false);
    };
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
  }
}
