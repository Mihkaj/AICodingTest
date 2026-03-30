import React, { useState, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import './styles/App.css';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAMEOVER'>('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
  };

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState('GAMEOVER');
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
  }, [highScore]);

  const updateScore = useCallback((s: number) => {
    setScore(s);
  }, []);

  return (
    <div className="app-container">
      <div className="game-wrapper">
        <GameCanvas 
          isActive={gameState === 'PLAYING'} 
          onGameOver={handleGameOver} 
          updateScore={updateScore}
        />
        
        {gameState === 'START' && (
          <div className="overlay start-screen">
            <h1>NEURAL NEXUS</h1>
            <p>PROTECT THE CORE FROM DATA CORRUPTION</p>
            <button onClick={startGame}>INITIALIZE DEFENSE</button>
            <div className="controls-info">
              <p>Move mouse to control the shield</p>
              <p>Deflect glitches to survive</p>
            </div>
          </div>
        )}

        {gameState === 'GAMEOVER' && (
          <div className="overlay gameover-screen">
            <h2>NEXUS BREACHED</h2>
            <div className="score-stats">
              <p>SCORE: {score}</p>
              <p>HIGH SCORE: {highScore}</p>
            </div>
            <button onClick={startGame}>REBOOT SYSTEM</button>
          </div>
        )}

        {gameState === 'PLAYING' && (
          <div className="hud">
            <div className="score-label">ACTIVE SCORE: {score}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
