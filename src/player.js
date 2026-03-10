// Player.js - Player character
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 32;
    this.height = 48;
    
    this.vx = 0;
    this.vy = 0;
    this.speed = 200;
    this.jumpForce = -450;
    this.gravity = 1200;
    
    this.grounded = false;
    this.facingRight = true;
    this.shootCooldown = 0;
    
    this.dead = false;
    this.invincible = false;
    this.invincibleTimer = 0;
    
    this.animFrame = 0;
    this.animTimer = 0;
  }
  
  update(dt, keys, platforms) {
    // Horizontal movement
    this.vx = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) {
      this.vx = -this.speed;
      this.facingRight = false;
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
      this.vx = this.speed;
      this.facingRight = true;
    }
    
    // Jump
    if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && this.grounded) {
      this.vy = this.jumpForce;
      this.grounded = false;
    }
    
    // Gravity
    this.vy += this.gravity * dt;
    
    // Apply velocity
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Platform collision
    this.grounded = false;
    platforms.forEach(platform => {
      if (this.x + this.width > platform.x && 
          this.x < platform.x + platform.width) {
        
        // Landing on top
        if (this.vy > 0 && 
            this.y + this.height > platform.y && 
            this.y + this.height < platform.y + platform.height / 2 + 10) {
          this.y = platform.y - this.height;
          this.vy = 0;
          this.grounded = true;
        }
      }
    });
    
    // Screen boundaries
    if (this.x < 0) this.x = 0;
    
    // Shoot cooldown
    if (this.shootCooldown > 0) {
      this.shootCooldown -= dt;
    }
    
    // Invincibility
    if (this.invincible) {
      this.invincibleTimer -= dt;
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
      }
    }
    
    // Animation
    this.animTimer += dt;
    if (this.animTimer > 0.1) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }
  }
  
  shoot() {
    if (this.shootCooldown <= 0) {
      this.shootCooldown = 0.15;
      
      // Create bullet (will be handled by game)
      const bulletX = this.facingRight ? this.x + this.width : this.x;
      const bulletY = this.y + this.height / 3;
      const direction = this.facingRight ? 1 : -1;
      
      // Dispatch custom event
      window.dispatchEvent(new CustomEvent('playerShoot', {
        detail: { x: bulletX, y: bulletY, direction }
      }));
    }
  }
  
  render(ctx) {
    ctx.save();
    
    // Flicker when invincible
    if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    
    // Flip based on direction
    if (!this.facingRight) {
      ctx.translate(this.x + this.width, this.y);
      ctx.scale(-1, 1);
      this.drawPlayer(ctx, 0, 0);
    } else {
      this.drawPlayer(ctx, this.x, this.y);
    }
    
    ctx.restore();
  }
  
  drawPlayer(ctx, x, y) {
    // Body (red tank top)
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x + 6, y + 12, 20, 20);
    
    // Head
    ctx.fillStyle = '#f4d8cd';
    ctx.fillRect(x + 8, y + 2, 16, 14);
    
    // Hair
    ctx.fillStyle = '#2d1810';
    ctx.fillRect(x + 8, y, 16, 6);
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 18, y + 6, 3, 3);
    
    // Legs
    ctx.fillStyle = '#1d3557';
    const legOffset = this.grounded && Math.abs(this.vx) > 0 ? 
      Math.sin(this.animFrame * Math.PI / 2) * 4 : 0;
    ctx.fillRect(x + 8, y + 32, 6, 16 + legOffset);
    ctx.fillRect(x + 18, y + 32, 6, 16 - legOffset);
    
    // Arms
    ctx.fillStyle = '#f4d8cd';
    ctx.fillRect(x + 2, y + 14, 6, 12);
    ctx.fillRect(x + 24, y + 14, 6, 12);
    
    // Gun
    ctx.fillStyle = '#333';
    ctx.fillRect(x + 26, y + 16, 12, 4);
  }
}
