window.addEventListener('load', function () {
  const canvas = document.getElementById('canvas1');
  const ctx = canvas.getContext('2d');
  const spriteImg = document.getElementById('mandrake');

  // Responsive canvas: set internal pixel size based on CSS size and devicePixelRatio
  function resizeCanvas() {
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(cssWidth * ratio));
    canvas.height = Math.max(1, Math.floor(cssHeight * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (mandrake) mandrake.resize(cssWidth, cssHeight);
  }
  window.addEventListener('resize', resizeCanvas);

  class Mandrake {
    constructor(canvasWidth, canvasHeight) {
      this.canvasWidth = canvasWidth;
      this.canvasHeight = canvasHeight;
      this.image = spriteImg;
      this.spriteWidth = 256;   // frame width in sprite sheet
      this.spriteHeight = 256;  // frame height in sprite sheet
      this.width = this.spriteWidth;
      this.height = this.spriteHeight;
      this.scale = 2;
      this.x = this.canvasWidth / 2 - (this.width * this.scale) / 2;
      this.y = this.canvasHeight / 2 - (this.height * this.scale) / 2;
      this.minFrame = 0;
      this.maxFrame = 355;
      this.frame = 0;
      this.frameX = 0;
      this.frameY = 0;

      this.fps = 12;
      this.frameDuration = 1000 / this.fps;
      this.lastTime = 0;
    }

    resize(canvasWidth, canvasHeight) {
      this.canvasWidth = canvasWidth;
      this.canvasHeight = canvasHeight;
      // scale sprite down on small screens so it fits nicely
      const baseWidth = 480;
      const scaleFactor = Math.max(0.7, canvasWidth / baseWidth);
      this.scale = 2 * scaleFactor;
      this.x = this.canvasWidth / 2 - (this.width * this.scale) / 2;
      this.y = this.canvasHeight / 2 - (this.height * this.scale) / 2;
    }

    draw(context) {
      // guard: ensure image loaded
      if (!this.image || !this.image.complete) return;
      context.drawImage(
        this.image,
        this.frameX * this.spriteWidth,
        this.frameY * this.spriteHeight,
        this.spriteWidth,
        this.spriteHeight,
        this.x,
        this.y,
        this.width * this.scale,
        this.height * this.scale
      );
    }

    update(time) {
      if (!this.lastTime) this.lastTime = time;
      const delta = time - this.lastTime;
      if (delta >= this.frameDuration) {
        this.frame = this.frame < this.maxFrame ? this.frame + 1 : this.minFrame;
        this.frameX = this.frame % 18; // 18 frames per row in this sheet
        this.frameY = Math.floor(this.frame / 18);
        this.lastTime = time;
      }
    }

    setAnimation(newMin, newMax) {
      this.minFrame = newMin;
      this.maxFrame = newMax;
      this.frame = this.minFrame;
      this.frameX = this.frame % 18;
      this.frameY = Math.floor(this.frame / 18);
    }
  }

  // create mandrake with initial CSS size (will be updated on resize)
  const mandrake = new Mandrake(480, 450);

  // animation loop
  function animate(time) {
    // clear using CSS pixel dimensions
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    mandrake.update(time);
    mandrake.draw(ctx);
    requestAnimationFrame(animate);
  }

  // wire up controls
  document.getElementById('all').addEventListener('change', () => mandrake.setAnimation(0, 355));
  document.getElementById('grow').addEventListener('change', () => mandrake.setAnimation(0, 75));
  document.getElementById('wink').addEventListener('change', () => mandrake.setAnimation(76, 112));
  document.getElementById('float').addEventListener('change', () => mandrake.setAnimation(113, 262));
  document.getElementById('hide').addEventListener('change', () => mandrake.setAnimation(263, 355));

  // initial setup: wait for image to load, then resize and start animation
  function start() {
    resizeCanvas();
    if (spriteImg.complete) {
      requestAnimationFrame(animate);
    } else {
      spriteImg.onload = () => requestAnimationFrame(animate);
    }
  }

  // small delay to ensure CSS applied, then start
  requestAnimationFrame(start);
});
