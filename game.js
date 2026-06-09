// Retro Slug Boxing - 16-Bit Military Arcade Game Logic

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

ctx.imageSmoothingEnabled = false;

// UI Screens
const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const hud = document.getElementById('hud');
const roundVal = document.getElementById('round-val');
const timerVal = document.getElementById('timer-val');
const healthBarP1 = document.getElementById('hud-health-bar-p1');
const healthBarP2 = document.getElementById('hud-health-bar-p2');
const staminaBarP1 = document.getElementById('hud-stamina-bar-p1');
const staminaBarP2 = document.getElementById('hud-stamina-bar-p2');
const p2NameLabel = document.getElementById('p2-name-label');
const finalScore = document.getElementById('final-score');
const gameOverTitle = document.getElementById('game-over-title');
const gameOverSubtitle = document.getElementById('game-over-subtitle');
const finalRounds = document.getElementById('final-rounds');
const pauseTrigger = document.getElementById('pause-trigger');

// Buttons
const btnStartPvE = document.getElementById('btn-start-pve');
const btnStartPvP = document.getElementById('btn-start-pvp');
const btnResume = document.getElementById('btn-resume');
const btnQuit = document.getElementById('btn-quit');
const btnRestart = document.getElementById('btn-restart');
const btnMainMenu = document.getElementById('btn-main-menu');

// Multiplayer UI Elements
const btnCreateRoom = document.getElementById('btn-create-room');
const btnJoinRoom = document.getElementById('btn-join-room');
const inputRoomCode = document.getElementById('input-room-code');
const statusLabel = document.getElementById('multiplayer-status');

// Sound Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch (e) {
      console.warn("AudioContext failed to initialize:", e);
    }
  }

  playBell() {
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(880, now + 0.1); // A5
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, now + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch (e) {
      console.warn(e);
    }
  }

  playWoosh() {
    this.init();
    if (!this.ctx) return;
    try {
      const duration = 0.1;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + duration);
      
      gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn(e);
    }
  }

  playHit() {
    this.init();
    if (!this.ctx) return;
    try {
      const duration = 0.14;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime);
      osc.frequency.setValueAtTime(50, this.ctx.currentTime + 0.04);
      
      gainNode.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      
      const bufferSize = this.ctx.sampleRate * 0.05;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + 0.05);
      
      noise.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
      noise.start();
    } catch (e) {
      console.warn(e);
    }
  }

  playBlock() {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.setValueAtTime(180, this.ctx.currentTime + 0.02);
      
      gainNode.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      console.warn(e);
    }
  }

  playCountTone() {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(330, this.ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {
      console.warn(e);
    }
  }

  playGameOver() {
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.8);
      
      gainNode.gain.setValueAtTime(0.18, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch (e) {
      console.warn(e);
    }
  }
}

const sound = new SoundEngine();

// Resize Handler
let floorY = canvas.height * 0.75;
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  floorY = canvas.height * 0.75;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Game Variables
let gameState = 'START';
let isPvP = false;
let lastModePvP = false;
let roundNumber = 1;
let matchTimer = 60;
let timerIntervalId = null;
let koCountNumber = 0;
let koCounterIntervalId = null;
let koPlayerId = 0;

let p1RoundsWon = 0;
let p2RoundsWon = 0;

// Controls configuration
const keys = {};
const p1Keys = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', hook: 'Space', fire: 'KeyF' };
const p2Keys = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', hook: 'Enter' };
const touchKeys = { left: false, right: false, up: false, down: false, hook: false, fire: false };

// Networking variables
let peer = null;
let conn = null;
let isMultiplayer = false;
let isHostMode = false;
let remoteKeys = {}; // Stores client keys on Host

// Key Listeners
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
    e.preventDefault();
  }
  if (gameState === 'KO_COUNT') {
    if (koPlayerId === 1 && e.code === p1Keys.hook) {
      player1.mashRecovery();
    } else if (koPlayerId === 2 && isPvP && e.code === p2Keys.hook) {
      player2.mashRecovery();
    }
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (gameState === 'PLAYING') {
      pauseGame();
    } else if (gameState === 'PAUSED') {
      resumeGame();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Helper: bind touch button events
function bindTouchButton(elementId, keyName) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const press = (e) => {
    e.preventDefault();
    touchKeys[keyName] = true;
    sound.init(); // mobile sound initialization
  };
  const release = (e) => {
    e.preventDefault();
    touchKeys[keyName] = false;
  };

  el.addEventListener('touchstart', press, { passive: false });
  el.addEventListener('touchend', release, { passive: false });
  
  // Mouse test fallbacks
  el.addEventListener('mousedown', press);
  el.addEventListener('mouseup', release);
  el.addEventListener('mouseleave', release);
}

// Bind HP Virtual Buttons
bindTouchButton('btn-touch-left', 'left');
bindTouchButton('btn-touch-right', 'right');
bindTouchButton('btn-touch-block', 'down');
bindTouchButton('btn-touch-jab', 'up');
bindTouchButton('btn-touch-hook', 'hook');
bindTouchButton('btn-touch-fire', 'fire');

// Auto-display touch overlay on touchscreen devices
function checkTouchScreen() {
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (hasTouch) {
    document.getElementById('touch-controls').style.display = 'flex';
  } else {
    document.getElementById('touch-controls').style.display = 'none';
  }
}

// Helper: draw blocky pixel rectangle
function drawPixelRect(x, y, w, h, color, pixelSize = 4) {
  ctx.fillStyle = color;
  const rx = Math.round(x / pixelSize) * pixelSize;
  const ry = Math.round(y / pixelSize) * pixelSize;
  const rw = Math.round(w / pixelSize) * pixelSize;
  const rh = Math.round(h / pixelSize) * pixelSize;
  ctx.fillRect(rx, ry, rw, rh);
}

// Particle Class
class Particle {
  constructor(x, y, color, type = 'spark', facing = 1) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.type = type; // 'spark', 'dust', 'star', 'flame'
    
    if (this.type === 'flame') {
      this.vx = facing * (8 + Math.random() * 6);
      this.vy = (Math.random() - 0.5) * 3;
      this.size = 10 + Math.random() * 12;
      this.alpha = 1.0;
      this.decay = 0.035 + Math.random() * 0.025;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = 0;
    } else {
      const angle = Math.random() * Math.PI * 2;
      const speed = this.type === 'star' ? (1 + Math.random() * 2) : 
                    this.type === 'dust' ? (0.5 + Math.random() * 1.5) : (2 + Math.random() * 5);
      
      this.vx = this.type === 'dust' ? (Math.random() - 0.5) * 1.5 : Math.cos(angle) * speed;
      this.vy = this.type === 'star' ? -Math.random() * 1.2 - 0.4 : 
                this.type === 'dust' ? -Math.random() * 1.2 - 0.5 : Math.sin(angle) * speed;
      
      this.size = this.type === 'dust' ? (4 + Math.random() * 4) : (3 + Math.random() * 3);
      this.alpha = 1.0;
      this.decay = this.type === 'star' ? 0.015 : this.type === 'dust' ? 0.02 : 0.04;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.1;
    }
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    if (this.type === 'flame') {
      this.vy -= 0.12; // Rise up
      this.vx *= 0.97;
    } else if (this.type === 'spark') {
      this.vy += 0.2;
    } else if (this.type === 'dust') {
      this.vy *= 0.98;
      this.vx *= 0.98;
    } else if (this.type === 'star') {
      this.x += Math.sin(Date.now() * 0.008 + this.rotation) * 0.4;
      this.rotation += this.rotSpeed;
    }
    
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    if (this.type === 'flame') {
      const grad = ctx.createRadialGradient(
        this.x, this.y, 1,
        this.x, this.y, this.size
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.2, '#ffcc00');
      grad.addColorStop(0.5, '#ff4400');
      grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawPixelRect(this.x, this.y, this.size, this.size, this.color, 4);
    }
    ctx.restore();
  }
}

// Boxer Class
class Boxer {
  constructor(id, x, color, keysConfig) {
    this.id = id;
    this.x = x;
    this.color = color;
    this.keys = keysConfig;
    
    this.width = 60;
    this.height = 120;
    this.y = floorY - this.height;
    
    this.vx = 0;
    this.speed = 4.2;
    this.health = 100;
    this.maxHealth = 100;
    this.stamina = 100;
    this.maxStamina = 100;

    this.state = 'idle';
    this.stateTimer = 0;

    this.direction = this.id === 1 ? 1 : -1;
    this.recoveryProgress = 0;
    this.knockdownCount = 0;
  }

  update(opponent) {
    if (this.health <= 0 && this.state !== 'knockedout') {
      this.state = 'knockedout';
      this.stateTimer = 0;
      this.vx = 0;
    }

    if (this.state === 'knockedout') {
      this.y += (floorY - 10 - this.y) * 0.12;
      this.stamina = 0;
      return;
    }

    const staminaRegen = this.state === 'blocking' ? 0.32 : 0.2;
    this.stamina = Math.min(this.maxStamina, this.stamina + staminaRegen);

    if (this.stateTimer > 0) {
      this.stateTimer--;
      if (this.stateTimer <= 0) {
        this.state = 'idle';
      }
    }

    if (this.state !== 'punching-jab' && this.state !== 'punching-hook' && this.state !== 'dizzy') {
      this.direction = this.x < opponent.x ? 1 : -1;

      // Extract control states based on mode
      let leftPressed, rightPressed, upPressed, downPressed, hookPressed;

      if (isMultiplayer && this.id === 2) {
        // Player 2 is the client in multiplayer mode
        leftPressed = remoteKeys.left;
        rightPressed = remoteKeys.right;
        upPressed = remoteKeys.up;
        downPressed = remoteKeys.down;
        hookPressed = remoteKeys.hook;
      } else {
        // Player 1 (Host P1 / Client P2 controlled locally)
        leftPressed = keys[this.keys.left] || (this.id === 1 ? touchKeys.left : false);
        rightPressed = keys[this.keys.right] || (this.id === 1 ? touchKeys.right : false);
        upPressed = keys[this.keys.up] || (this.id === 1 ? touchKeys.up : false);
        downPressed = keys[this.keys.down] || (this.id === 1 ? touchKeys.down : false);
        hookPressed = keys[this.keys.hook] || (this.id === 1 ? touchKeys.hook : false);
      }

      if (downPressed) {
        this.state = 'blocking';
        this.vx = 0;
      } else {
        let dx = 0;
        if (leftPressed) dx -= 1;
        if (rightPressed) dx += 1;

        if (dx !== 0) {
          this.state = 'moving';
          this.vx = dx * this.speed;
          
          if (Math.random() < 0.25) {
            particles.push(new Particle(this.x + (Math.random() - 0.5) * 30, floorY - 5, '#8c7a65', 'dust'));
          }
        } else {
          this.state = 'idle';
          this.vx = 0;
        }

        if (upPressed) {
          this.triggerJab();
        } else if (hookPressed) {
          this.triggerHook();
        }
      }
    }
    // P1 Superpower: Fire shooting
    if (this.id === 1) {
      const firePressed = keys[p1Keys.fire] || touchKeys.fire;
      if (firePressed && this.state !== 'knockedout' && gameState === 'PLAYING') {
        // Slow down movement speed by 50% while firing
        this.vx *= 0.5;

        // Find front glove position relative to player center
        const headOffset = this.state === 'blocking' ? this.height * 0.22 : this.height * 0.14;
        let gloveX = this.x + 20 * this.direction;
        let gloveY = this.y + this.height * 0.34;
        
        if (this.state === 'blocking') {
          gloveX = this.x + 12 * this.direction;
          gloveY = this.y + headOffset - 10;
        } else if (this.state === 'punching-jab') {
          const pct = Math.sin((this.stateTimer / 11) * Math.PI);
          gloveX = this.x + (20 + 52 * pct) * this.direction;
          gloveY = this.y + headOffset + (5 - 8 * pct);
        } else if (this.state === 'punching-hook') {
          const pct = Math.sin((this.stateTimer / 18) * Math.PI);
          gloveX = this.x + (20 + 44 * pct) * this.direction;
          gloveY = this.y + (this.height * 0.38) + (10 - 22 * pct);
        }

        // Spawn fire particles
        particles.push(new Particle(gloveX, gloveY, '#ff5500', 'flame', this.direction));
        if (Math.random() < 0.5) {
          particles.push(new Particle(gloveX, gloveY + (Math.random() - 0.5) * 10, '#ffaa00', 'flame', this.direction));
        }

        // Damage calculation (flame range: 250px)
        const flameRange = 250;
        const dist = Math.abs(this.x - opponent.x);
        const isFacingOpponent = (this.direction === 1 && opponent.x > this.x) || (this.direction === -1 && opponent.x < this.x);
        
        if (isFacingOpponent && dist <= flameRange && opponent.state !== 'knockedout') {
          opponent.damage(0.4, 'fire');
        }
      }
    }

    this.x += this.vx;

    const padding = 65;
    if (this.x < padding) this.x = padding;
    if (this.x > canvas.width - padding) this.x = canvas.width - padding;

    const minDistance = 60;
    const dist = Math.abs(this.x - opponent.x);
    if (dist < minDistance) {
      const mid = (this.x + opponent.x) / 2;
      this.x = mid - (minDistance / 2) * this.direction;
      opponent.x = mid + (minDistance / 2) * this.direction;
    }

    if (this.state === 'dizzy') {
      this.x += Math.sin(Date.now() * 0.02) * 1.5;
      if (Math.random() < 0.12) {
        particles.push(new Particle(this.x, this.y, '#ffd700', 'star'));
      }
    }

    const targetHeight = this.state === 'blocking' ? 90 : 120;
    this.height += (targetHeight - this.height) * 0.15;
    this.y = floorY - this.height;
  }

  triggerJab() {
    if (this.stamina < 12) return;
    this.state = 'punching-jab';
    this.stateTimer = 11;
    this.stamina -= 12;
    this.vx = 0;
    sound.playWoosh();
    checkPunchCollision(this, 10, 'jab');
  }

  triggerHook() {
    if (this.stamina < 25) return;
    this.state = 'punching-hook';
    this.stateTimer = 18;
    this.stamina -= 25;
    this.vx = 0;
    sound.playWoosh();
    checkPunchCollision(this, 22, 'hook');
  }

  damage(amount, punchType) {
    if (this.state === 'knockedout') return;

    if (this.state === 'blocking') {
      this.health -= amount * 0.15;
      sound.playBlock();
      const shieldX = this.x + (this.width / 2) * this.direction;
      for (let i = 0; i < (punchType === 'fire' ? 1 : 5); i++) {
        particles.push(new Particle(shieldX, this.y + 40, '#a8b0a9', 'dust'));
      }
    } else {
      this.health -= amount;

      if (punchType === 'fire') {
        if (Math.random() < 0.15) {
          sound.playHit();
        }
        const hitX = this.x + (this.width / 4) * this.direction;
        const hitY = this.y + 30 + Math.random() * 40;
        particles.push(new Particle(hitX, hitY, '#ff4400', 'spark'));
        particles.push(new Particle(hitX, hitY, '#ffd700', 'spark'));

        if (this.health > 0) {
          this.state = 'dizzy';
          this.stateTimer = 5;
        }
      } else {
        sound.playHit();
        this.vx = -6.5 * this.direction;

        const hitX = this.x + (this.width / 4) * this.direction;
        const hitY = this.y + (punchType === 'jab' ? 30 : 60);
        const sparkColors = ['#ff4400', '#ffd700', '#ff8800'];
        
        for (let i = 0; i < 12; i++) {
          const color = sparkColors[Math.floor(Math.random() * sparkColors.length)];
          particles.push(new Particle(hitX, hitY, color, 'spark'));
        }
        for (let i = 0; i < 6; i++) {
          particles.push(new Particle(hitX, hitY, '#c84444', 'dust'));
        }

        if (this.health > 0) {
          this.state = 'dizzy';
          this.stateTimer = 15;
        }
      }
    }

    if (this.health <= 0) {
      this.health = 0;
      if (this.state !== 'knockedout') {
        this.state = 'knockedout';
        this.stateTimer = 0;
        this.vx = 0;
        triggerKnockdown(this.id);
      }
    }

    updateHUD();
  }

  mashRecovery() {
    if (this.state !== 'knockedout' || gameState !== 'KO_COUNT') return;
    
    if (isMultiplayer && !isHostMode) {
      // Send mash signal to host
      conn.send({ type: 'mash' });
    } else {
      this.recoveryProgress += 11;
      if (this.recoveryProgress >= 100) {
        this.standUp();
      }
    }
  }

  standUp() {
    this.state = 'idle';
    this.stateTimer = 0;
    this.health = 35;
    this.stamina = 70;
    this.y = floorY - this.height;
    
    for (let i = 0; i < 15; i++) {
      particles.push(new Particle(this.x, floorY - 5, '#8c7a65', 'dust'));
    }
    endKoCounter(true);
  }

  draw() {
    if (this.health <= 0 && this.state !== 'knockedout') return;

    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.state === 'knockedout') {
      ctx.translate(0, this.height - 10);
      ctx.rotate(this.direction * Math.PI / 2);
      ctx.translate(0, -this.height);
    }

    const facing = this.direction;

    // Helper: Safe rounded rect drawing
    const drawRoundRect = (x, y, w, h, radii, fillStyle) => {
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, w, h, radii);
      } else {
        // Fallback standard rect if roundRect is not supported
        ctx.rect(x, y, w, h);
      }
      ctx.fill();
    };

    // Color definitions
    const isP1 = this.id === 1;
    const skinColor = '#ffd3b6';
    const skinShadow = '#e0a98c';
    const hairColor = isP1 ? '#3d2616' : '#2b2b2b';
    const hairHighlight = isP1 ? '#5c3a21' : '#424242';
    const clothingColor = isP1 ? '#00d0ff' : '#ff007f'; // Cyan vs Magenta
    const clothingShadow = isP1 ? '#008fb3' : '#b30059';
    const gloveColor = this.color; // Cyan or Magenta
    const bootColor = isP1 ? '#1e3c72' : '#3a005c';
    const bootHighlight = isP1 ? '#2a5298' : '#5c0099';
    
    // Draw Shadow on Ring Floor
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, this.height, 35, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 1. LEGS AND BOOTS
    const drawLeg = (offsetX, bootColorLocal, bootHighlightLocal) => {
      // Leg skin
      ctx.fillStyle = skinColor;
      ctx.fillRect(offsetX - 4, this.height - 35, 8, 20);
      
      // Sock
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(offsetX - 5, this.height - 18, 10, 6);
      
      // Boot
      drawRoundRect(offsetX - 7, this.height - 12, 14, 12, [3, 3, 0, 0], bootColorLocal);
      
      // Boot laces accent
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(offsetX - 2, this.height - 10, 4, 6);
      
      // Boot sole
      ctx.fillStyle = bootHighlightLocal;
      ctx.fillRect(offsetX - 8, this.height - 2, 16, 2);
    };
    
    drawLeg(-12 * facing, bootColor, bootHighlight);
    drawLeg(10 * facing, bootColor, bootHighlight);

    // 2. PANTS/SHORTS
    drawRoundRect(-18, this.height - 42, 36, 18, [0, 0, 6, 6], clothingColor);
    
    // Pants leg openings (split shorts look)
    ctx.fillStyle = clothingShadow;
    ctx.fillRect(-18, this.height - 27, 16, 3);
    ctx.fillRect(2, this.height - 27, 16, 3);

    // Belt / Waistband
    ctx.fillStyle = '#111111';
    ctx.fillRect(-19, this.height - 43, 38, 5);

    // 3. TORSO (Tank top)
    const torsoGrad = ctx.createLinearGradient(-15, 0, 15, 0);
    torsoGrad.addColorStop(0, clothingColor);
    torsoGrad.addColorStop(0.3, '#ffffff38');
    torsoGrad.addColorStop(0.7, clothingColor);
    torsoGrad.addColorStop(1, clothingShadow);
    
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(-15, this.height - 40);
    ctx.quadraticCurveTo(-16, this.height - 65, -13, this.height - 75);
    ctx.lineTo(13, this.height - 75);
    ctx.quadraticCurveTo(16, this.height - 65, 15, this.height - 40);
    ctx.closePath();
    ctx.fill();

    // Singlet neck collar curve
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, this.height - 75, 7, 0, Math.PI);
    ctx.fill();

    // 4. HEAD
    const headOffset = this.state === 'blocking' ? this.height * 0.22 : this.height * 0.14;
    const neckY = headOffset + 12;
    
    // Neck
    ctx.fillStyle = skinColor;
    ctx.fillRect(-4, neckY, 8, 12);
    
    // Head shape
    const headY = headOffset + 2;
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, headY, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear
    ctx.beginPath();
    ctx.arc(-14 * facing, headY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 5. EYES & EXPRESSIONS
    const eyeX = 6 * facing;
    const eyeY = headY - 1;
    
    // Eye whites
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 3.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Pupils
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.ellipse(eyeX + 0.5 * facing, eyeY, 1.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye glare
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eyeX + 1.2 * facing, eyeY - 1, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrow
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    if (this.state === 'dizzy') {
      ctx.moveTo(eyeX - 3.5 * facing, eyeY - 6);
      ctx.quadraticCurveTo(eyeX, eyeY - 8, eyeX + 3.5 * facing, eyeY - 6);
    } else {
      ctx.moveTo(eyeX - 4 * facing, eyeY - 6 + 1.5 * facing);
      ctx.lineTo(eyeX + 3.5 * facing, eyeY - 7 - 0.5 * facing);
    }
    ctx.stroke();

    // Mouth
    ctx.strokeStyle = '#6e3c23';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (this.state === 'dizzy') {
      ctx.arc(eyeX - 2 * facing, headY + 7, 2, 0, Math.PI * 2);
    } else if (this.state === 'punching-jab' || this.state === 'punching-hook') {
      ctx.moveTo(eyeX - 4 * facing, headY + 7);
      ctx.lineTo(eyeX, headY + 6);
    } else {
      ctx.moveTo(eyeX - 3.5 * facing, headY + 7);
      ctx.lineTo(eyeX, headY + 8);
    }
    ctx.stroke();

    // 6. HAIR (Anime/Cartoon Spiky Hair)
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-15 * facing, headY);
    ctx.quadraticCurveTo(-18 * facing, headY - 15, -10 * facing, headY - 15);
    ctx.quadraticCurveTo(-12 * facing, headY - 22, -3 * facing, headY - 18);
    ctx.quadraticCurveTo(0 * facing, headY - 24, 6 * facing, headY - 15);
    ctx.quadraticCurveTo(12 * facing, headY - 18, 14 * facing, headY - 10);
    ctx.quadraticCurveTo(15 * facing, headY - 2, 11 * facing, headY - 4);
    ctx.quadraticCurveTo(6 * facing, headY + 1, 4 * facing, headY - 4);
    ctx.quadraticCurveTo(0 * facing, headY + 2, -2 * facing, headY - 4);
    ctx.quadraticCurveTo(-8 * facing, headY - 2, -15 * facing, headY);
    ctx.closePath();
    ctx.fill();

    // Hair Highlight
    ctx.fillStyle = hairHighlight;
    ctx.beginPath();
    ctx.ellipse(-3 * facing, headY - 12, 10, 3, (Math.PI / 10) * facing, 0, Math.PI * 2);
    ctx.fill();

    // 7. HANDS/ARMS AND GLOVES
    let leftGlove = { x: -24 * facing, y: this.height * 0.38 };
    let rightGlove = { x: 20 * facing, y: this.height * 0.34 };

    if (this.state === 'blocking') {
      leftGlove = { x: 6 * facing, y: headOffset - 2 };
      rightGlove = { x: 12 * facing, y: headOffset - 10 };
    } 
    else if (this.state === 'punching-jab') {
      const pct = Math.sin((this.stateTimer / 11) * Math.PI);
      rightGlove.x = (20 + 52 * pct) * facing;
      rightGlove.y = headOffset + (5 - 8 * pct);
    } 
    else if (this.state === 'punching-hook') {
      const pct = Math.sin((this.stateTimer / 18) * Math.PI);
      rightGlove.x = (20 + 44 * pct) * facing;
      rightGlove.y = (this.height * 0.38) + (10 - 22 * pct);
    }

    const drawArm = (shoulderX, shoulderY, handX, handY) => {
      ctx.strokeStyle = skinColor;
      ctx.lineWidth = 9.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      
      const midX = (shoulderX + handX) / 2;
      const midY = (shoulderY + handY) / 2 + 10;
      ctx.quadraticCurveTo(midX, midY, handX, handY);
      ctx.stroke();
      
      ctx.strokeStyle = skinShadow;
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.quadraticCurveTo(midX, midY, handX, handY);
      ctx.stroke();
    };

    drawArm(-12 * facing, this.height - 68, leftGlove.x, leftGlove.y);
    drawArm(12 * facing, this.height - 68, rightGlove.x, rightGlove.y);

    const drawBoxingGlove = (glovePos) => {
      ctx.save();
      
      const grad = ctx.createRadialGradient(
        glovePos.x - 3 * facing, glovePos.y - 3, 2,
        glovePos.x, glovePos.y, 13
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.2, gloveColor);
      grad.addColorStop(1, '#000000bb');
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(glovePos.x, glovePos.y, 13, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(glovePos.x - 7 * facing, glovePos.y + 7, 14 * facing, 4);
      
      ctx.restore();
    };

    drawBoxingGlove(leftGlove);
    drawBoxingGlove(rightGlove);

    ctx.restore();
  }
}

// Punch collision
function checkPunchCollision(attacker, dmg, punchType) {
  const opponent = getOtherPlayer(attacker.id);
  if (!opponent || opponent.state === 'knockedout') return;

  const maxReach = 110;
  const dist = Math.abs(attacker.x - opponent.x);

  if (dist <= maxReach) {
    setTimeout(() => {
      opponent.damage(dmg, punchType);
    }, 70);
  }
}

// AI logic
let aiDecisionTimer = 0;
function processAILogic() {
  if (isMultiplayer) return; // Disables AI in multiplayer
  if (!player2 || isPvP || player2.state === 'knockedout' || gameState !== 'PLAYING') return;

  aiDecisionTimer++;
  const dist = Math.abs(player2.x - player1.x);
  
  if (player2.state !== 'punching-jab' && player2.state !== 'punching-hook' && player2.state !== 'dizzy') {
    if (aiDecisionTimer >= 20) {
      aiDecisionTimer = 0;

      if (dist > 125) {
        const dir = player1.x < player2.x ? -1 : 1;
        player2.vx = dir * player2.speed;
        player2.state = 'moving';
      } else {
        player2.vx = 0;
        const rand = Math.random();
        if (rand < 0.38) {
          player2.triggerJab();
        } else if (rand < 0.58) {
          player2.triggerHook();
        } else if (rand < 0.76) {
          keys[p2Keys.down] = true;
          setTimeout(() => {
            keys[p2Keys.down] = false;
          }, 300 + Math.random() * 300);
        } else {
          const backDir = player1.x < player2.x ? 1 : -1;
          player2.vx = backDir * player2.speed;
          player2.state = 'moving';
        }
      }
    }
  }
}

// AI recovery
function processAIRecovery() {
  if (isMultiplayer) return;
  if (gameState !== 'KO_COUNT' || koPlayerId !== 2 || isPvP) return;
  const count = player2.knockdownCount;
  if (count === 1) {
    player2.recoveryProgress += 0.38;
  } else if (count === 2) {
    player2.recoveryProgress += 0.18;
  } else {
    player2.recoveryProgress += 0.0;
  }

  if (player2.recoveryProgress >= 100) {
    player2.standUp();
  }
}

// Knockdown Trigger
function triggerKnockdown(playerId) {
  gameState = 'KO_COUNT';
  koPlayerId = playerId;
  clearInterval(timerIntervalId);
  clearInterval(koCounterIntervalId);
  
  const downPlayer = playerId === 1 ? player1 : player2;
  downPlayer.knockdownCount++;
  downPlayer.recoveryProgress = 0;

  floatingTexts.push(new FloatingText(canvas.width / 2, canvas.height * 0.3, `DOWN!`, '#ff3300'));
  
  for (let i = 0; i < 12; i++) {
    particles.push(new Particle(downPlayer.x + (Math.random() - 0.5) * 40, floorY - 5, '#8c7a65', 'dust'));
  }

  koCountNumber = 0;
  sound.playBell();
  
  koCounterIntervalId = setInterval(() => {
    koCountNumber++;
    sound.playCountTone();
    
    if (koCountNumber < 10) {
      floatingTexts.push(new FloatingText(canvas.width / 2, canvas.height * 0.45, `COUNT: ${koCountNumber}`, '#ffe600'));
    } else {
      floatingTexts.push(new FloatingText(canvas.width / 2, canvas.height * 0.45, `10 COUNT! KO!`, '#ff0000'));
      endKoCounter(false);
    }
  }, 1000);
}

function endKoCounter(stoodUp) {
  clearInterval(koCounterIntervalId);

  if (stoodUp) {
    gameState = 'PLAYING';
    lastTime = performance.now();
    startTimer();
    sound.playBell();
  } else {
    gameOver();
  }
}

// Timer
function startTimer() {
  // Only Host handles match clock in multiplayer
  if (isMultiplayer && !isHostMode) return;

  timerIntervalId = setInterval(() => {
    matchTimer--;
    if (matchTimer <= 0) {
      matchTimer = 0;
      clearInterval(timerIntervalId);
      endRoundByTimer();
    }
    timerVal.innerText = matchTimer;
  }, 1000);
}

function endRoundByTimer() {
  sound.playBell();
  
  let roundWinner = 0;
  if (player1.health > player2.health) {
    roundWinner = 1;
    p1RoundsWon++;
  } else if (player2.health > player1.health) {
    roundWinner = 2;
    p2RoundsWon++;
  }

  floatingTexts.push(new FloatingText(canvas.width / 2, canvas.height * 0.3, `ROUND OVER!`, '#ffe600'));

  setTimeout(() => {
    if (p1RoundsWon >= 2 || p2RoundsWon >= 2 || roundNumber >= 3) {
      gameOver();
    } else {
      roundNumber++;
      startNewRound();
    }
  }, 2000);
}

function startNewRound() {
  matchTimer = 60;
  timerVal.innerText = matchTimer;
  roundVal.innerText = `ROUND ${roundNumber}`;

  player1.health = 100;
  player1.stamina = 100;
  player1.x = canvas.width * 0.35;
  player1.y = floorY - player1.height;
  player1.state = 'idle';

  player2.health = 100;
  player2.stamina = 100;
  player2.x = canvas.width * 0.65;
  player2.y = floorY - player2.height;
  player2.state = 'idle';

  gameState = 'PLAYING';
  lastTime = performance.now();
  startTimer();
  sound.playBell();
  updateHUD();
}

// Floating Text
class FloatingText {
  constructor(x, y, text, color = '#ffe600') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.vy = -1.0;
    this.alpha = 1.0;
    this.decay = 0.018;
  }

  update() {
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.font = '900 22px Orbitron';
    ctx.textAlign = 'center';
    
    ctx.fillStyle = '#000000';
    ctx.fillText(this.text, this.x + 2, this.y + 2);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

// Entity Arrays
let particles = [];
let floatingTexts = [];
let player1 = null;
let player2 = null;

// Searchlights
let searchlightAngle1 = 0;
let searchlightAngle2 = Math.PI;

// HUD Update
function updateHUD() {
  if (player1) {
    healthBarP1.style.width = `${player1.health}%`;
    staminaBarP1.style.width = `${player1.stamina}%`;
  }
  if (player2) {
    healthBarP2.style.width = `${player2.health}%`;
    staminaBarP2.style.width = `${player2.stamina}%`;
  }
}

// Client Send Input
function sendInputsToHost() {
  if (isMultiplayer && !isHostMode && conn && conn.open) {
    // Send my keys (which I press on my local WASD / touchControls) to Host as P2 inputs
    const myInputs = {
      left: keys[p1Keys.left] || keys[p2Keys.left] || touchKeys.left,
      right: keys[p1Keys.right] || keys[p2Keys.right] || touchKeys.right,
      up: keys[p1Keys.up] || keys[p2Keys.up] || touchKeys.up,
      down: keys[p1Keys.down] || keys[p2Keys.down] || touchKeys.down,
      hook: keys[p1Keys.hook] || keys[p2Keys.hook] || touchKeys.hook
    };
    conn.send({ type: 'input', keys: myInputs });
  }
}

// Host Send State
function sendStateToClient() {
  if (isMultiplayer && isHostMode && conn && conn.open) {
    conn.send({
      type: 'state',
      timerVal: timerVal.innerText,
      roundVal: roundVal.innerText,
      gameState: gameState,
      koPlayerId: koPlayerId,
      p1: {
        xPct: player1.x / canvas.width,
        yRel: player1.y - floorY,
        height: player1.height,
        direction: player1.direction,
        health: player1.health,
        stamina: player1.stamina,
        state: player1.state,
        stateTimer: player1.stateTimer
      },
      p2: {
        xPct: player2.x / canvas.width,
        yRel: player2.y - floorY,
        height: player2.height,
        direction: player2.direction,
        health: player2.health,
        stamina: player2.stamina,
        state: player2.state,
        stateTimer: player2.stateTimer,
        recoveryProgress: player2.recoveryProgress
      },
      particles: particles.map(p => ({
        xPct: p.x / canvas.width,
        yRel: p.y - floorY,
        size: p.size,
        color: p.color,
        alpha: p.alpha,
        type: p.type,
        rotation: p.rotation
      })),
      floatingTexts: floatingTexts.map(f => ({
        xPct: f.x / canvas.width,
        yRel: f.y - floorY,
        text: f.text,
        color: f.color,
        alpha: f.alpha
      }))
    });
  }
}

// Client Receive State
function receiveStateFromHost(data) {
  if (gameState !== data.gameState) {
    gameState = data.gameState;
    if (gameState === 'GAMEOVER') {
      gameOver();
    }
  }

  koPlayerId = data.koPlayerId;
  timerVal.innerText = data.timerVal;
  roundVal.innerText = data.roundVal;

  if (player1) {
    player1.x = data.p1.xPct * canvas.width;
    player1.height = data.p1.height;
    player1.y = floorY + data.p1.yRel;
    player1.direction = data.p1.direction;
    player1.health = data.p1.health;
    player1.stamina = data.p1.stamina;
    player1.state = data.p1.state;
    player1.stateTimer = data.p1.stateTimer;
  }

  if (player2) {
    player2.x = data.p2.xPct * canvas.width;
    player2.height = data.p2.height;
    player2.y = floorY + data.p2.yRel;
    player2.direction = data.p2.direction;
    player2.health = data.p2.health;
    player2.stamina = data.p2.stamina;
    player2.state = data.p2.state;
    player2.stateTimer = data.p2.stateTimer;
    player2.recoveryProgress = data.p2.recoveryProgress;
  }

  updateHUD();

  // Draw synced particles
  particles = data.particles.map(p => {
    const part = new Particle(p.xPct * canvas.width, floorY + p.yRel, p.color, p.type);
    part.size = p.size;
    part.alpha = p.alpha;
    part.rotation = p.rotation;
    return part;
  });

  // Draw synced floating texts
  floatingTexts = data.floatingTexts.map(f => {
    const fl = new FloatingText(f.xPct * canvas.width, floorY + f.yRel, f.text, f.color);
    fl.alpha = f.alpha;
    return fl;
  });
}

// Core Loop
function gameLoop(timestamp) {
  if (gameState !== 'PLAYING' && gameState !== 'KO_COUNT') return;

  const dt = timestamp - lastTime;
  lastTime = timestamp;

  ctx.fillStyle = '#181b17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawRingBackground();

  // Multiplayer Online routines
  if (isMultiplayer) {
    if (isHostMode) {
      // Host: processes physics, then sends state
      if (player1) player1.update(player2);
      if (player2) player2.update(player1);
      
      // Update particles & texts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        if (p.alpha <= 0) particles.splice(i, 1);
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const f = floatingTexts[i];
        f.update();
        if (f.alpha <= 0) floatingTexts.splice(i, 1);
      }

      sendStateToClient();
    } else {
      // Client: sends inputs to Host, skip physics updates
      sendInputsToHost();
    }
  } else {
    // Normal PVE / Local PvP mode
    processAILogic();
    processAIRecovery();

    if (player1) player1.update(player2);
    if (player2) player2.update(player1);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      if (p.alpha <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const f = floatingTexts[i];
      f.update();
      if (f.alpha <= 0) floatingTexts.splice(i, 1);
    }
  }

  // Draw Boxer sprites
  if (player1) player1.draw();
  if (player2) player2.draw();

  // Draw particles & texts
  particles.forEach(p => p.draw());
  floatingTexts.forEach(f => f.draw());

  if (gameState === 'KO_COUNT') {
    drawKoRecoveryProgress();
  }

  requestAnimationFrame(gameLoop);
}

// Draw Background
function drawRingBackground() {
  const ringLeft = canvas.width * 0.15;
  const ringRight = canvas.width * 0.85;
  const pixelSize = 4;

  searchlightAngle1 += 0.005;
  searchlightAngle2 -= 0.004;

  ctx.save();
  const drawSearchlight = (x, angle) => {
    ctx.fillStyle = 'rgba(255, 255, 220, 0.07)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const dx = Math.sin(angle) * 350;
    const dy = canvas.height;
    ctx.lineTo(x + dx - 120, dy);
    ctx.lineTo(x + dx + 120, dy);
    ctx.closePath();
    ctx.fill();
  };
  drawSearchlight(canvas.width * 0.25, searchlightAngle1);
  drawSearchlight(canvas.width * 0.75, searchlightAngle2);
  ctx.restore();

  drawPixelRect(0, floorY, canvas.width, canvas.height - floorY, '#8b7355', pixelSize);
  
  ctx.save();
  for (let i = 20; i < canvas.width; i += 120) {
    drawPixelRect(i + Math.sin(i)*10, floorY + 15, 8, 4, '#735f46', pixelSize);
    drawPixelRect(i + Math.cos(i)*25, floorY + 35, 12, 4, '#5e4e37', pixelSize);
  }
  ctx.restore();

  drawPixelRect(ringLeft - 8, floorY - 110, 16, 110, '#5e3e26', pixelSize);
  drawPixelRect(ringLeft - 10, floorY - 115, 20, 8, '#3d2616', pixelSize);
  drawPixelRect(ringRight - 8, floorY - 110, 16, 110, '#5e3e26', pixelSize);
  drawPixelRect(ringRight - 10, floorY - 115, 20, 8, '#3d2616', pixelSize);

  ctx.save();
  const ropesY = [floorY - 25, floorY - 60, floorY - 95];
  ropesY.forEach((ropeY) => {
    for (let x = ringLeft; x < ringRight; x += 16) {
      drawPixelRect(x, ropeY, 8, 4, '#9e9e9e', pixelSize);
      drawPixelRect(x + 8, ropeY + 2, 8, 2, '#616161', pixelSize);
    }
  });
  ctx.restore();

  const drawSandbagStack = (x, isLeft) => {
    const dir = isLeft ? 1 : -1;
    const offset = isLeft ? -20 : -10;
    drawPixelRect(x + offset, floorY - 15, 32, 16, '#bab395', pixelSize);
    drawPixelRect(x + offset + 2, floorY - 17, 28, 2, '#878063', pixelSize);
    drawPixelRect(x + offset + 28 * dir, floorY - 15, 32, 16, '#bab395', pixelSize);
    drawPixelRect(x + offset + 28 * dir + 2, floorY - 17, 28, 2, '#878063', pixelSize);
    drawPixelRect(x + offset + 14 * dir, floorY - 30, 32, 16, '#a8a082', pixelSize);
    drawPixelRect(x + offset + 14 * dir + 2, floorY - 32, 28, 2, '#878063', pixelSize);
  };
  drawSandbagStack(ringLeft, true);
  drawSandbagStack(ringRight, false);
}

// KO Mash Recovery HUD
function drawKoRecoveryProgress() {
  const downPlayer = koPlayerId === 1 ? player1 : player2;
  if (!downPlayer) return;

  const barWidth = 280;
  const barHeight = 24;
  const barX = (canvas.width - barWidth) / 2;
  const barY = canvas.height * 0.52;

  ctx.save();
  ctx.fillStyle = '#181f19';
  ctx.strokeStyle = '#3e5241';
  ctx.lineWidth = 3;
  ctx.fillRect(barX, barY, barWidth, barHeight);
  ctx.strokeRect(barX, barY, barWidth, barHeight);

  const progressPct = downPlayer.recoveryProgress / 100;
  ctx.fillStyle = '#ff5500';
  ctx.fillRect(barX + 3, barY + 3, (barWidth - 6) * progressPct, barHeight - 6);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Orbitron';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  let text = 'MEMULIHKAN KONDISI PETINJU...';
  if (isPvP) {
    if (isMultiplayer) {
      if ((isHostMode && koPlayerId === 1) || (!isHostMode && koPlayerId === 2)) {
        text = `MASING TOMBOL [${koPlayerId === 1 ? 'SPASI' : 'HOOK'}] SECEPATNYA!`;
      }
    } else {
      text = `MASING TOMBOL [${koPlayerId === 1 ? 'SPASI' : 'ENTER'}] SECEPATNYA!`;
    }
  } else if (koPlayerId === 1) {
    text = `MASING TOMBOL [SPASI / JUMP] SECEPATNYA!`;
  }
  
  ctx.fillText(text, canvas.width / 2, barY + barHeight / 2);
  ctx.restore();
}

// Helpers
function getOtherPlayer(myId) {
  if (myId === 1) return player2;
  return player1;
}

// Game State Controllers
function startGame(pvpMode = false, onlineMode = false) {
  sound.init();
  isPvP = pvpMode;
  lastModePvP = pvpMode;
  isMultiplayer = onlineMode;

  roundNumber = 1;
  p1RoundsWon = 0;
  p2RoundsWon = 0;
  matchTimer = 60;

  clearInterval(timerIntervalId);
  clearInterval(koCounterIntervalId);

  // Show/Hide touch controls based on screen detection
  checkTouchScreen();

  // Show/Hide fire button based on player role (P1 Host only)
  const btnTouchFire = document.getElementById('btn-touch-fire');
  if (btnTouchFire) {
    if (!isMultiplayer || (isMultiplayer && isHostMode)) {
      btnTouchFire.style.display = 'flex';
    } else {
      btnTouchFire.style.display = 'none';
    }
  }

  // HUD Labels
  if (isMultiplayer) {
    p2NameLabel.innerText = isHostMode ? 'CLIENT P2 (Magenta)' : 'SQUAD P2 (Magenta) - ANDA';
    document.getElementById('p1-name-label').innerText = isHostMode ? 'SQUAD P1 (Cyan) - ANDA' : 'HOST P1 (Cyan)';
  } else {
    p2NameLabel.innerText = isPvP ? 'REBEL P2 (Magenta)' : 'REBEL AI (Magenta)';
    document.getElementById('p1-name-label').innerText = 'SQUAD 1 (Cyan)';
  }

  // Initialize Boxers
  player1 = new Boxer(1, canvas.width * 0.35, '#00f0ff', p1Keys);
  player2 = new Boxer(2, canvas.width * 0.65, '#ff007f', p2Keys);

  particles = [];
  floatingTexts = [];

  startScreen.classList.remove('active');
  pauseScreen.classList.remove('active');
  gameOverScreen.classList.remove('active');

  hud.style.display = 'flex';
  pauseTrigger.style.display = 'flex';

  gameState = 'PLAYING';
  lastTime = performance.now();
  
  startTimer();
  sound.playBell();
  updateHUD();

  requestAnimationFrame(gameLoop);
}

function pauseGame() {
  if (isMultiplayer) return; // Prevent pausing online matches
  if (gameState !== 'PLAYING') return;
  gameState = 'PAUSED';
  clearInterval(timerIntervalId);
  pauseScreen.classList.add('active');
  pauseTrigger.style.display = 'none';
}

function resumeGame() {
  if (gameState !== 'PAUSED') return;
  sound.init();
  gameState = 'PLAYING';
  pauseScreen.classList.remove('active');
  pauseTrigger.style.display = 'flex';
  
  lastTime = performance.now();
  startTimer();
  requestAnimationFrame(gameLoop);
}

function quitToMainMenu() {
  gameState = 'START';
  clearInterval(timerIntervalId);
  clearInterval(koCounterIntervalId);

  // Close active Peer connections
  if (peer) {
    peer.destroy();
    peer = null;
    conn = null;
  }
  isMultiplayer = false;
  isHostMode = false;
  remoteKeys = {};
  statusLabel.innerText = "Status: Tidak Terhubung";

  pauseScreen.classList.remove('active');
  gameOverScreen.classList.remove('active');
  hud.style.display = 'none';
  pauseTrigger.style.display = 'none';
  document.getElementById('touch-controls').style.display = 'none';
  const btnTouchFire = document.getElementById('btn-touch-fire');
  if (btnTouchFire) btnTouchFire.style.display = 'none';
  
  startScreen.classList.add('active');
}

function gameOver() {
  gameState = 'GAMEOVER';
  clearInterval(timerIntervalId);
  clearInterval(koCounterIntervalId);

  sound.playGameOver();

  hud.style.display = 'none';
  pauseTrigger.style.display = 'none';
  document.getElementById('touch-controls').style.display = 'none';
  const btnTouchFire = document.getElementById('btn-touch-fire');
  if (btnTouchFire) btnTouchFire.style.display = 'none';

  let winnerText = '';
  if (player1.health <= 0 && koPlayerId === 1) {
    if (isMultiplayer) {
      winnerText = isHostMode ? 'ANDA KALAH (KO)!' : 'ANDA MENANG (KO)!';
    } else {
      winnerText = isPvP ? 'REBEL SQUAD P2 MENANG (KO)!' : 'REBEL AI MENANG (KO)!';
    }
  } else if (player2.health <= 0 && koPlayerId === 2) {
    if (isMultiplayer) {
      winnerText = isHostMode ? 'ANDA MENANG (KO)!' : 'ANDA KALAH (KO)!';
    } else {
      winnerText = 'SQUAD P1 MARCO MENANG (KO)!';
    }
  } else {
    if (p1RoundsWon > p2RoundsWon) {
      winnerText = isMultiplayer && !isHostMode ? 'ANDA KALAH KEPUTUSAN WASIT!' : 'SQUAD P1 MARCO MENANG KEPUTUSAN WASIT!';
    } else if (p2RoundsWon > p1RoundsWon) {
      winnerText = isMultiplayer && !isHostMode ? 'ANDA MENANG KEPUTUSAN WASIT!' : (isPvP ? 'REBEL SQUAD P2 MENANG KEPUTUSAN WASIT!' : 'REBEL AI MENANG KEPUTUSAN WASIT!');
    } else {
      winnerText = 'MISI SERI - HASIL DRAW!';
    }
  }

  gameOverTitle.innerText = player1.health <= 0 || player2.health <= 0 ? 'KNOCKOUT!' : 'RONDE SELESAI';
  gameOverSubtitle.innerText = winnerText.toUpperCase();
  finalRounds.innerText = `Ronde ${roundNumber} (Skor Ronde: ${p1RoundsWon} vs ${p2RoundsWon})`;

  gameOverScreen.classList.add('active');
}

// --- PeerJS Multiplayer Networking Logic ---

btnCreateRoom.addEventListener('click', () => {
  sound.init();
  // Generate random 6 digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  initPeer(true, code);
});

btnJoinRoom.addEventListener('click', () => {
  sound.init();
  const code = inputRoomCode.value.trim();
  if (code.length !== 6 || isNaN(code)) {
    statusLabel.innerText = "Status: Kode Room tidak valid (Harus 6 angka!)";
    return;
  }
  initPeer(false, code);
});

function initPeer(isHost, code) {
  statusLabel.innerText = "Status: Menyambungkan ke server cloud...";
  
  if (peer) {
    peer.destroy();
  }

  const peerId = isHost ? 'retro-slug-box-' + code : 'retro-slug-box-client-' + code + '-' + Math.floor(Math.random() * 10000);

  // Menggunakan PeerJS Cloud Server publik bawaan (sangat stabil dan mendukung SSL/WebSocket langsung)
  peer = new Peer(peerId, {
    debug: 1
  });

  peer.on('open', (id) => {
    isHostMode = isHost;
    if (isHost) {
      statusLabel.innerText = `Status: Room siap. Kode Room: ${code}. Menunggu lawan masuk...`;
    } else {
      statusLabel.innerText = `Status: Terhubung. Menghubungi Host di Room ${code}...`;
      connectToHost(code);
    }
  });

  peer.on('error', (err) => {
    console.error(err);
    if (err.type === 'unavailable-id' && isHost) {
      statusLabel.innerText = "Status: Kode Room ini sudah terpakai. Coba lagi.";
    } else if (err.type === 'peer-unavailable') {
      statusLabel.innerText = "Status: Room tidak ditemukan! Coba periksa kodenya.";
    } else {
      statusLabel.innerText = `Status: Koneksi Error (${err.type})`;
    }
  });

  if (isHost) {
    peer.on('connection', (connection) => {
      conn = connection;
      setupConnection(true);
    });
  }
}

function connectToHost(code) {
  conn = peer.connect('retro-slug-box-' + code);
  setupConnection(false);
}

function setupConnection(isHost) {
  isMultiplayer = true;
  isHostMode = isHost;

  conn.on('open', () => {
    statusLabel.innerText = "Status: Terhubung! Menyiapkan arena pertarungan...";
    setTimeout(() => {
      if (isHost) {
        startGame(true, true);
        conn.send({ type: 'start' });
      }
    }, 1500);
  });

  conn.on('data', (data) => {
    if (data.type === 'start') {
      startGame(true, true);
    } 
    else if (data.type === 'input') {
      remoteKeys = data.keys;
    } 
    else if (data.type === 'state') {
      receiveStateFromHost(data);
    }
    else if (data.type === 'mash') {
      // Receive P2 mash button on Host
      if (player2 && player2.state === 'knockedout') {
        player2.recoveryProgress += 11;
        if (player2.recoveryProgress >= 100) {
          player2.standUp();
        }
      }
    }
  });

  conn.on('close', () => {
    statusLabel.innerText = "Status: Terputus dari room lawan.";
    setTimeout(quitToMainMenu, 2000);
  });
}

// Bind Screen Click Events
btnStartPvE.addEventListener('click', () => startGame(false, false));
btnStartPvP.addEventListener('click', () => startGame(true, false));
btnResume.addEventListener('click', resumeGame);
btnQuit.addEventListener('click', quitToMainMenu);

btnRestart.addEventListener('click', () => {
  if (isMultiplayer) {
    if (isHostMode) {
      startGame(true, true);
      conn.send({ type: 'start' });
    }
  } else {
    startGame(lastModePvP, false);
  }
});

btnMainMenu.addEventListener('click', quitToMainMenu);
pauseTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  pauseGame();
});

// Setup High Score board on load
statusLabel.innerText = "Status: Tidak Terhubung";
