// Level.js - Level data

export const LEVEL_LENGTH = 3000;

export function createLevel() {
  const platforms = [
    // Ground
    { x: 0, y: 400, width: 600, height: 50 },
    { x: 700, y: 400, width: 500, height: 50 },
    { x: 1300, y: 400, width: 400, height: 50 },
    { x: 1800, y: 400, width: 600, height: 50 },
    { x: 2500, y: 400, width: 600, height: 50 },
    
    // Floating platforms
    { x: 200, y: 300, width: 120, height: 20 },
    { x: 400, y: 220, width: 100, height: 20 },
    { x: 550, y: 280, width: 80, height: 20 },
    
    { x: 750, y: 300, width: 100, height: 20 },
    { x: 900, y: 220, width: 120, height: 20 },
    { x: 1050, y: 300, width: 80, height: 20 },
    
    { x: 1200, y: 250, width: 100, height: 20 },
    { x: 1350, y: 320, width: 80, height: 20 },
    { x: 1480, y: 250, width: 100, height: 20 },
    
    { x: 1650, y: 300, width: 120, height: 20 },
    { x: 1850, y: 220, width: 100, height: 20 },
    { x: 2000, y: 300, width: 80, height: 20 },
    { x: 2150, y: 250, width: 100, height: 20 },
    
    { x: 2350, y: 300, width: 120, height: 20 },
    { x: 2550, y: 220, width: 100, height: 20 },
    { x: 2700, y: 300, width: 80, height: 20 },
    { x: 2850, y: 250, width: 100, height: 20 },
  ];
  
  return platforms;
}
