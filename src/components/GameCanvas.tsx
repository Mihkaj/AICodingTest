import React, { useRef, useEffect } from 'react';
import { useGameLogic } from '../hooks/useGameLogic';

interface GameCanvasProps {
  isActive: boolean;
  onGameOver: (score: number) => void;
  updateScore: (score: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ isActive, onGameOver, updateScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { init, update, render, handleMouseMove } = useGameLogic();
  const initializedRef = useRef(false);

  // Handle Resize and Initial Init
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = canvas.parentElement?.clientHeight || 800;
      init(canvas.width, canvas.height);
      initializedRef.current = true;
    };

    window.addEventListener('resize', resize);
    if (!initializedRef.current) {
      resize();
    }

    return () => window.removeEventListener('resize', resize);
  }, [init]);

  // Handle Game Logic Reset when isActive becomes true after game over or start
  useEffect(() => {
    if (isActive && canvasRef.current) {
      init(canvasRef.current.width, canvasRef.current.height);
    }
  }, [isActive, init]);

  // Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const gameLoop = () => {
      if (isActive) {
        const result = update();
        if (result.isGameOver) {
          onGameOver(result.score);
        }
        updateScore(result.score);
      }
      
      render(ctx);
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive, update, render, onGameOver, updateScore]);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    handleMouseMove(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <canvas 
      ref={canvasRef}
      onMouseMove={onMouseMove}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
};

export default GameCanvas;
