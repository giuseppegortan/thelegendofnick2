export class Input {
  constructor(domElement) {
    this.keys = {};
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.pointerLocked = false;
    this.leftClick = false;
    this.leftClickDown = false;
    this.dom = domElement;

    document.addEventListener('keydown', e => {
      this.keys[e.code] = true;
    });
    document.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    this.dom.addEventListener('click', () => {
      if (!this.pointerLocked) this.dom.requestPointerLock();
    });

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
    });
    document.addEventListener('mouseup', e => {
      if (e.button === 0) this.leftClick = false;
    });
  }

  consumeMouseDelta() {
    const d = { x: this.mouseDX, y: this.mouseDY };
    this.mouseDX = 0;
    this.mouseDY = 0;
    return d;
  }

  consumeClick() {
    const c = this.leftClickDown;
    this.leftClickDown = false;
    return c;
  }

  key(code) {
    return !!this.keys[code];
  }

  keyPressedOnce(code) {
    if (this.keys[code] && !this._prevKeys?.[code]) {
      return true;
    }
    return false;
  }

  update() {
    this._prevKeys = { ...this.keys };
  }
}
