import { useRef, useCallback } from 'react';

interface Glitch {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  integrity: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const useGameLogic = () => {
  const coreRef = useRef({ x: 0, y: 0, radius: 40, health: 100 });
  const glitchesRef = useRef<Glitch[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const scoreRef = useRef(0);
  const canvasSizeRef = useRef({ width: 0, height: 0 });
  const lastSpawnRef = useRef(0);
  const startTimeRef = useRef(0);

  const init = useCallback((width: number, height: number) => {
    canvasSizeRef.current = { width, height };
    coreRef.current = { x: width / 2, y: height / 2, radius: 40, health: 100 };
    glitchesRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    startTimeRef.current = Date.now();
  }, []);

  const spawnGlitch = useCallback(() => {
    const { width, height } = canvasSizeRef.current;
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;

    switch (side) {
      case 0: x = Math.random() * width; y = -20; break;
      case 1: x = width + 20; y = Math.random() * height; break;
      case 2: x = Math.random() * width; y = height + 20; break;
      case 3: x = -20; y = Math.random() * height; break;
    }

    const dx = width / 2 - x;
    const dy = height / 2 - y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Speed increases over time and with score
    const elapsedSeconds = (Date.now() - startTimeRef.current) / 1000;
    const timeMultiplier = 1 + (elapsedSeconds / 30); // Increases by 1 every 30 seconds
    const speed = (2 + Math.random() * 2 + (scoreRef.current / 500)) * timeMultiplier * 0.95;

    glitchesRef.current.push({
      x, y,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      size: 5 + Math.random() * 10,
      color: Math.random() > 0.5 ? '#ff00ff' : '#00f3ff',
      integrity: 3
    });
  }, []);

  const createParticles = useCallback((x: number, y: number, color: string) => {
    for (let i = 0; i < 10; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1,
        color
      });
    }
  }, []);

  const update = useCallback(() => {
    const now = Date.now();
    const spawnRate = Math.max(200, 1000 - (scoreRef.current * 2));
    
    if (now - lastSpawnRef.current > spawnRate) {
      spawnGlitch();
      lastSpawnRef.current = now;
    }

    const { width, height } = canvasSizeRef.current;
    const core = coreRef.current;

    // Update glitches
    glitchesRef.current = glitchesRef.current.filter(g => {
      g.x += g.vx;
      g.y += g.vy;

      // Shield collision (Reduced size)
      const dxMouse = g.x - mouseRef.current.x;
      const dyMouse = g.y - mouseRef.current.y;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
      
      if (distMouse < 35) {
        createParticles(g.x, g.y, '#00f3ff');
        scoreRef.current += 1;
        g.integrity -= 1;
        
        if (g.integrity <= 0) {
          return false;
        }

        // Bounce logic
        const dx = g.x - mouseRef.current.x;
        const dy = g.y - mouseRef.current.y;
        const mag = Math.sqrt(dx * dx + dy * dy);
        
        if (mag > 0) {
          const speed = Math.sqrt(g.vx * g.vx + g.vy * g.vy);
          g.vx = (dx / mag) * speed;
          g.vy = (dy / mag) * speed;
          
          // Move out of shield to prevent double collision
          g.x = mouseRef.current.x + (dx / mag) * 36;
          g.y = mouseRef.current.y + (dy / mag) * 36;
        }
        return true;
      }

      // Core collision
      const dxCore = g.x - core.x;
      const dyCore = g.y - core.y;
      const distCore = Math.sqrt(dxCore * dxCore + dyCore * dyCore);

      if (distCore < core.radius) {
        core.health -= 10;
        createParticles(g.x, g.y, '#ff00ff');
        return false;
      }

      // Out of bounds
      if (g.x < -50 || g.x > width + 50 || g.y < -50 || g.y > height + 50) {
        return false;
      }

      return true;
    });

    // Update particles
    particlesRef.current = particlesRef.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      return p.life > 0;
    });

    const isGameOver = core.health <= 0;
    return { isGameOver, score: scoreRef.current };
  }, [spawnGlitch, createParticles]);

  const render = useCallback((ctx: CanvasRenderingContext2D) => {
    const { width, height } = canvasSizeRef.current;
    ctx.clearRect(0, 0, width, height);

    // Draw Core
    const core = coreRef.current;
    const pulse = 1 + Math.sin(Date.now() / 200) * 0.1;
    
    ctx.beginPath();
    ctx.arc(core.x, core.y, core.radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = core.health > 30 ? '#00f3ff' : '#ff00ff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = ctx.fillStyle as string;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Shield (Deflector) - Reduced size
    ctx.beginPath();
    ctx.arc(mouseRef.current.x, mouseRef.current.y, 25, 0, Math.PI * 2);
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw Glitches
    glitchesRef.current.forEach(g => {
      ctx.fillStyle = g.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = g.color;
      ctx.fillRect(g.x - g.size/2, g.y - g.size/2, g.size, g.size);
    });
    ctx.shadowBlur = 0;

    // Draw Particles
    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 3, 3);
    });
    ctx.globalAlpha = 1;

    // Health Bar
    ctx.fillStyle = '#333';
    ctx.fillRect(core.x - 50, core.y + 60, 100, 10);
    ctx.fillStyle = core.health > 30 ? '#00f3ff' : '#ff00ff';
    ctx.fillRect(core.x - 50, core.y + 60, core.health, 10);
  }, []);

  const handleMouseMove = useCallback((x: number, y: number) => {
    mouseRef.current = { x, y };
  }, []);

  return { init, update, render, handleMouseMove };
};
