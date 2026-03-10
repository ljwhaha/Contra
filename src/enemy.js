// Enemy.js - Enemy classes
export class Enemy {
  constructor(x, y, type = 'soldier') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.dead = false;
    this.score = 100;
    
    if (type === 'soldier') {
      this.width = 28;
      this.height = 44;
      this.speed = 60;
      this.health = 2;
      this.vx = -this.speed;
      this.vy = 0;
      this.gravity = 800;
    } else if (type === 'runner') {
      this.width = 24;
      this.height = 32;
      this.speed = 120;
      this.health = 1;
      this.vx = -this.speed;
      this.vy = 0;
      this.gravity = 1000;
    }
    
    this.grounded = false;
    this.animFrame = 0;
    this.animTimer = 0;
    this.shootTimer = 0;
  }
  
  update(dt, player) {
    // Gravity
    this.vy += this.gravity * dt;
    
    // Simple AI - move towards player horizontally
    if (player && !player.dead) {
      const dx = player.x - this.x;
      if (dx < -50) {
        this.vx = -this.speed;
      } else if (dx > 50) {
        this.vx = this.speed;
      } else {
        this.vx = 0;
      }
    }
    
    // Apply velocity
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Ground check (simple)
    if (this.y > 350) {
      this.y = 350;
      this.vy = 0;
      this.grounded = true;
    }
    
    // Animation
    this.animTimer += dt;
    if (this.animTimer > 0.15) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }
  }
  
  takeDamage(damage) {
    this.health -= damage;
    if (this.health <= 0) {
      this.dead = true;
    }
  }
  
  checkCollision(obj) {
    return this.x < obj.x + obj.width &&
           this.x + this.width > obj.x &&
           this.y < obj.y + obj.height &&
           this.y + this.height > obj.y;
  }
  
  render(ctx) {
    if (this.type === 'soldier') {
      this.drawSoldier(ctx);
    } else {
      this.drawRunner(ctx);
    }
  }
  
  drawSoldier(ctx) {
    // Body (green)
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(this.x + 4, this.y + 12, 20, 18);
    
    // Head
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(this.x + 6, this.y + 2, 16, 12);
    
    // Helmet
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(this.x + 4, y, 20, 6);
    
    // Legs
    ctx.fillStyle = '#1b4332';
    const legOffset = Math.sin(this.animFrame * Math.PI / 2) * 3;
    ctx.fillRect(this.x + 6, y + 30, 6, 14 + legOffset);
    ctx.fillRect(this.x + 16, y + 30, 6, 14 - legOffset);
    
    // Gun
    ctx.fillStyle = '#333';
    ctx.fillRect(this.x - 4, this.y + 16, 12, 3);
  }
  
  drawRunner(ctx) {
    // Body (orange)
    ctx.fillStyle = '#f77f00';
    ctx.fillRect(this.x + 4, this.y + 8, 16, 16);
    
    // Head
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(this.x + 6, this.y, 12, 10);
    
    // Eyes (red, scary)
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(this.x + 7, this.y + 3, 3, 3);
    ctx.fillRect(this.x + 14, this.y + 3, 3, 3);
    
    // Legs (fast running)
    ctx.fillStyle = '#f77f00';
    const legOffset = Math.sin(this.animFrame * Math.PI) * 8;
    ctx.fillRect(this.x + 4, y + 24, 6, 8 + legOffset);
    ctx.fillRect(this.x + 14, y + 24, 6, 8 - legOffset);
    
    // Arms
    ctx.fillRect(this.x, this.y + 10, 6, 4);
    ctx.fillRect(this.x + 18, this.y + 10, 6, 4);
  }
}
