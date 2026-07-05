export class Input {
  constructor(domElement, { enablePointerLock = true } = {}) {
    this.keys = {};
    this.virtualKeys = {};
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.pointerLocked = false;
    this.leftClick = false;
    this.leftClickDown = false;
    this.rightClick = false;
    this.virtualRightClick = false;
    this.dom = domElement;

    document.addEventListener('keydown', e => {
      this.keys[e.code] = true;
    });
    document.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    if (enablePointerLock) {
      this.dom.addEventListener('click', () => {
        if (!this.pointerLocked) this.dom.requestPointerLock();
      });
    }

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.dom;
    });

    document.addEventListener('mousemove', e => {
      if (this.pointerLocked) {
        this.mouseDX += e.movementX;
        this.mouseDY += e.movementY;
      }
    });

    document.addEventListener('mousedown', e => {
      if (e.button === 0) {
        this.leftClick = true;
        this.leftClickDown = true;
      }
      if (e.button === 2) {
        this.rightClick = true;
      }
    });
    document.addEventListener('mouseup', e => {
      if (e.button === 0) this.leftClick = false;
      if (e.button === 2) this.rightClick = false;
    });
    this.dom.addEventListener('contextmenu', e => e.preventDefault());
  }

  isRightClick() {
    return this.rightClick || this.virtualRightClick;
  }

  consumeMouseDelta() {
    const d = { x: this.mouseDX, y: this.mouseDY };
    this.mouseDX = 0;
    this.mouseDY = 0;
    return d;
  }

  addLookDelta(dx, dy) {
    this.mouseDX += dx;
    this.mouseDY += dy;
  }

  consumeClick() {
    const c = this.leftClickDown || this.virtualLeftClickDown;
    this.leftClickDown = false;
    this.virtualLeftClickDown = false;
    return c;
  }

  triggerVirtualClick() {
    this.virtualLeftClickDown = true;
  }

  setVirtualKey(code, pressed) {
    this.virtualKeys[code] = pressed;
  }

  key(code) {
    return !!this.keys[code] || !!this.virtualKeys[code];
  }

  keyPressedOnce(code) {
    const now = this.key(code);
    const prev = !!this._prevKeys?.[code] || !!this._prevVirtualKeys?.[code];
    return now && !prev;
  }

  update() {
    this._prevKeys = { ...this.keys };
    this._prevVirtualKeys = { ...this.virtualKeys };
  }
}
