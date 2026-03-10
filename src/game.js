// Game.js - Main game class
import { Player } from './player.js';
import { Bullet } from './bullet.js';
import { Enemy } from './enemy.js';
import { createLevel, LEVEL_LENGTH } from './level.js';

export class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    
    this.state = 'start'; // start, playing, gameover
    this.score = 0;
    this.lives = 3;
    
    this.cameraX = 0;
    this.keys = {};
    this.mouseDown = false;
    
    this.player = null;
    this.bullets = [];
    this.enemies = [];
    this.particles = [];
    this.platforms = [];
    
    this.lastTime = 0;
    this.spawnTimer = 0;
    this.gameOver = false;
    
    this.setupInput();
    this.setupEvents();
  }
  
  setupEvents() {
    window.addEventListener('playerShoot', (e) => {
      if (this.state === 'playing') {
        const bullet = new Bullet(e.detail.x, e.detail.y, e.detail.direction, true);
        this.bullets.push(bullet);
      }
    });
  }
  
  init() {
    this.createLevel();
    this.createPlayer();
    this.startScreen = document.getElementById('start-screen');
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.scoreDisplay = document.getElementById('score');
    this.livesDisplay = document.getElementById('lives');
    this.finalScoreDisplay = document.getElementById('final-score');
    
    requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  setupInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      
      if (e.code === 'Enter') {
        if (this.state === 'start') {
          this.startGame();
        } else if (this.state === 'gameover') {
          this.restart();
        }
      }
      
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    
    this.canvas.addEventListener('mousedown', () => {
      this.mouseDown = true;
      if (this.state === 'playing' && this.player) {
        this.player.shoot();
      }
    });
    
    this.canvas.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  }
  
  createLevel() {
    this.platforms = createLevel();
  }
  
  createPlayer() {
    this.player = new Player(100, 300);
  }
  
  startGame() {
    this.state = 'playing';
    this.startScreen.style.display = 'none';
    this.score = 0;
    this.lives = 3;
    this.updateUI();
  }
  
  restart() {
    this.state = 'playing';
    this.gameOverScreen.style.display = 'none';
    this.score = 0;
    this.lives = 3;
    this.bullets = [];
    this.enemies = [];
    this.particles = [];
    this.cameraX = 0;
    this.createPlayer();
    this.updateUI();
  }
  
  gameOver() {
    this.state = 'gameover';
    this.gameOverScreen.style.display = 'flex';
    this.finalScoreDisplay.textContent = `SCORE: ${this.score}`;
  }
  
  updateUI() {
    this.scoreDisplay.textContent = `SCORE: ${this.score}`;
    this.livesDisplay.textContent = `LIVES: ${this.lives}`;
  }
  
  gameLoop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;
    
    if (this.state === 'playing') {
      this.update(dt);
      this.render();
    }
    
    requestAnimationFrame((t) => this.gameLoop(t));
  }
  
  update(dt) {
    // Update player
    if (this.player && !this.player.dead) {
      this.player.update(dt, this.keys, this.platforms);
      
      // Shooting
      if (this.keys['KeyJ']) {
        this.player.shoot();
      }
      
      // Camera follow
      const targetCamX = this.player.x - this.width / 3;
      this.cameraX += (targetCamX - this.cameraX) * 0.1;
      this.cameraX = Math.max(0, Math.min(this.cameraX, LEVEL_LENGTH - this.width));
      
      // Check if player fell
      if (this.player.y > this.height + 50) {
        this.playerDie();
      }
    }
    
    // Update bullets
    this.bullets = this.bullets.filter(bullet => {
      bullet.update(dt);
      return bullet.active;
    });
    
    // Spawn enemies
    this.spawnTimer += dt;
    if (this.spawnTimer > 2) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }
    
    // Update enemies
    this.enemies = this.enemies.filter(enemy => {
      enemy.update(dt, this.player);
      
      // Check collision with player
      if (this.player && !this.player.dead && enemy.checkCollision(this.player)) {
        this.playerDie();
      }
      
      // Check collision with bullets
      this.bullets.forEach(bullet => {
        if (bullet.active && enemy.checkCollision(bullet)) {
          enemy.takeDamage(bullet.damage);
          bullet.active = false;
          
          // Add particles
          for (let i = 0; i < 5; i++) {
            this.particles.push({
              x: enemy.x + enemy.width / 2,
              y: enemy.y + enemy.height / 2,
              vx: (Math.random() - 0.5) * 200,
              vy: (Math.random() - 0.5) * 200,
              life: 0.5,
              color: '#ff6b00'
            });
          }
          
          if (enemy.dead) {
            this.score += enemy.score;
            this.updateUI();
          }
        }
      });
      
      return !enemy.dead && enemy.x > this.cameraX - 100;
    });
    
    // Update particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      return p.life > 0;
    });
    
    // Remove bullets that are off screen
    this.bullets = this.bullets.filter(b => 
      b.x > this.cameraX - 50 && b.x < this.cameraX + this.width + 50
    );
  }
  
  spawnEnemy() {
    const spawnX = this.cameraX + this.width + 50;
    const type = Math.random() > 0.5 ? 'soldier' : 'runner';
    const enemy = new Enemy(spawnX, 0, type);
    
    // Find platform to spawn on
    const platform = this.platforms.find(p => 
      p.x < spawnX && p.x + p.width > spawnX
    );
    
    if (platform) {
      enemy.y = platform.y - enemy.height;
    }
    
    this.enemies.push(enemy);
  }
  
  playerDie() {
    if (this.player.dead) return;
    
    this.player.dead = true;
    this.lives--;
    this.updateUI();
    
    // Death particles
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: this.player.x + this.player.width / 2,
        y: this.player.y + this.player.height / 2,
        vx: (Math.random() - 0.5) * 300,
        vy: (Math.random() - 0.5) * 300,
        life: 1,
        color: '#ff0000'
      });
    }
    
    if (this.lives <= 0) {
      setTimeout(() => this.gameOver(), 1000);
    } else {
      setTimeout(() => {
        this.player = new Player(this.cameraX + 100, 300);
        // Find platform
        const platform = this.platforms.find(p => 
          p.x < this.player.x && p.x + p.width > this.player.x
        );
        if (platform) {
          this.player.y = platform.y - this.player.height;
          this.player.grounded = true;
          this.player.vy = 0;
        }
      }, 1000);
    }
  }
  
  render() {
    // Clear
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw background gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#0f0f1a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw background stars
    this.ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 50; i++) {
      const x = ((i * 73 + this.cameraX * 0.1) % (this.width + 100)) - 50;
      const y = (i * 37) % (this.height - 100);
      this.ctx.globalAlpha = 0.3 + Math.sin(Date.now() / 1000 + i) * 0.2;
      this.ctx.fillRect(x, y, 2, 2);
    }
    this.ctx.globalAlpha = 1;
    
    this.ctx.save();
    this.ctx.translate(-this.cameraX, 0);
    
    // Draw platforms
    this.platforms.forEach(platform => {
      if (platform.x + platform.width > this.cameraX && platform.x < this.cameraX + this.width) {
        this.drawPlatform(platform);
      }
    });
    
    // Draw enemies
    this.enemies.forEach(enemy => enemy.render(this.ctx));
    
    // Draw player
    if (this.player && !this.player.dead) {
      this.player.render(this.ctx);
    }
    
    // Draw bullets
    this.bullets.forEach(bullet => bullet.render(this.ctx));
    
    // Draw particles
    this.particles.forEach(p => {
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    this.ctx.globalAlpha = 1;
    
    this.ctx.restore();
  }
  
  drawPlatform(platform) {
    // Main platform body
    this.ctx.fillStyle = '#4a4a4a';
    this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    
    // Top highlight
    this.ctx.fillStyle = '#6a6a6a';
    this.ctx.fillRect(platform.x, platform.y, platform.width, 4);
    
    // Bottom shadow
    this.ctx.fillStyle = '#2a2a2a';
    this.ctx.fillRect(platform.x, platform.y + platform.height - 4, platform.width, 4);
    
    // Border
    this.ctx.strokeStyle = '#5a5a5a';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
  }
}
