// Bullet.js - Bullet class
export class Bullet {
  constructor(x, y, direction, isPlayer = true) {
    this.x = x;
    this.y = y;
    this.width = 8;
    this.height = 4;
    this.direction = direction;
    this.speed = 600;
    this.isPlayer = isPlayer;
    this.damage = 1;
    this.active = true;
  }
  
  update(dt) {
    this.x += this.speed * this.direction * dt;
    
    // Deactivate if too far
    if (Math.abs(this.x) > 5000) {
      this.active = false;
    }
  }
  
  render(ctx) {
    ctx.fillStyle = this.isPlayer ? '#ffff00' : '#ff6b6b';
    
    // Bullet glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.isPlayer ? '#ffff00' : '#ff6b6b';
    
    ctx.fillRect(this.x, this.y, this.width, this.height);
    
    ctx.shadowBlur = 0;
  }
  
  checkCollision(obj) {
    return this.x < obj.x + obj.width &&
           this.x + this.width > obj.x &&
           this.y < obj.y + obj.height &&
           this.y + this.height > obj.y;
  }
}
