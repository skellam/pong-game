import { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 15;
const PADDLE_SPEED = 8;
const INITIAL_BALL_SPEED = 5;
const AI_SPEED = 4.5;

interface GameState {
  playerY: number;
  aiY: number;
  ballX: number;
  ballY: number;
  ballVelocityX: number;
  ballVelocityY: number;
  playerScore: number;
  aiScore: number;
  gameStarted: boolean;
  gamePaused: boolean;
}

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const keysPressed = useRef<Set<string>>(new Set());

  const [gameState, setGameState] = useState<GameState>({
    playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT / 2,
    ballVelocityX: INITIAL_BALL_SPEED,
    ballVelocityY: INITIAL_BALL_SPEED,
    playerScore: 0,
    aiScore: 0,
    gameStarted: false,
    gamePaused: false,
  });

  const resetBall = useCallback((direction: 'left' | 'right') => {
    return {
      ballX: CANVAS_WIDTH / 2,
      ballY: CANVAS_HEIGHT / 2,
      ballVelocityX: direction === 'left' ? -INITIAL_BALL_SPEED : INITIAL_BALL_SPEED,
      ballVelocityY: (Math.random() - 0.5) * INITIAL_BALL_SPEED,
    };
  }, []);

  const gameLoop = useCallback(() => {
    setGameState((prev) => {
      if (!prev.gameStarted || prev.gamePaused) return prev;

      let newState = { ...prev };

      // Player paddle movement
      if (keysPressed.current.has('w') || keysPressed.current.has('ArrowUp')) {
        newState.playerY = Math.max(0, prev.playerY - PADDLE_SPEED);
      }
      if (keysPressed.current.has('s') || keysPressed.current.has('ArrowDown')) {
        newState.playerY = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, prev.playerY + PADDLE_SPEED);
      }

      // AI movement - follows the ball with some delay
      const aiPaddleCenter = prev.aiY + PADDLE_HEIGHT / 2;
      const ballCenter = prev.ballY;
      
      if (aiPaddleCenter < ballCenter - 10) {
        newState.aiY = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, prev.aiY + AI_SPEED);
      } else if (aiPaddleCenter > ballCenter + 10) {
        newState.aiY = Math.max(0, prev.aiY - AI_SPEED);
      }

      // Ball movement
      let newBallX = prev.ballX + prev.ballVelocityX;
      let newBallY = prev.ballY + prev.ballVelocityY;
      let newVelocityX = prev.ballVelocityX;
      let newVelocityY = prev.ballVelocityY;

      // Ball collision with top and bottom walls
      if (newBallY <= 0 || newBallY >= CANVAS_HEIGHT - BALL_SIZE) {
        newVelocityY = -newVelocityY;
        newBallY = newBallY <= 0 ? 0 : CANVAS_HEIGHT - BALL_SIZE;
      }

      // Ball collision with player paddle
      if (
        newBallX <= PADDLE_WIDTH &&
        newBallY + BALL_SIZE >= prev.playerY &&
        newBallY <= prev.playerY + PADDLE_HEIGHT &&
        newVelocityX < 0
      ) {
        newVelocityX = -newVelocityX * 1.05; // Increase speed slightly
        const paddleCenter = prev.playerY + PADDLE_HEIGHT / 2;
        const hitPosition = (newBallY + BALL_SIZE / 2 - paddleCenter) / (PADDLE_HEIGHT / 2);
        newVelocityY = hitPosition * INITIAL_BALL_SPEED;
        newBallX = PADDLE_WIDTH;
      }

      // Ball collision with AI paddle
      if (
        newBallX + BALL_SIZE >= CANVAS_WIDTH - PADDLE_WIDTH &&
        newBallY + BALL_SIZE >= prev.aiY &&
        newBallY <= prev.aiY + PADDLE_HEIGHT &&
        newVelocityX > 0
      ) {
        newVelocityX = -newVelocityX * 1.05; // Increase speed slightly
        const paddleCenter = prev.aiY + PADDLE_HEIGHT / 2;
        const hitPosition = (newBallY + BALL_SIZE / 2 - paddleCenter) / (PADDLE_HEIGHT / 2);
        newVelocityY = hitPosition * INITIAL_BALL_SPEED;
        newBallX = CANVAS_WIDTH - PADDLE_WIDTH - BALL_SIZE;
      }

      // Ball out of bounds - scoring
      if (newBallX < 0) {
        // AI scores
        const reset = resetBall('right');
        return {
          ...newState,
          ...reset,
          aiScore: prev.aiScore + 1,
        };
      }

      if (newBallX > CANVAS_WIDTH) {
        // Player scores
        const reset = resetBall('left');
        return {
          ...newState,
          ...reset,
          playerScore: prev.playerScore + 1,
        };
      }

      newState.ballX = newBallX;
      newState.ballY = newBallY;
      newState.ballVelocityX = newVelocityX;
      newState.ballVelocityY = newVelocityY;

      return newState;
    });

    animationRef.current = requestAnimationFrame(gameLoop);
  }, [resetBall]);

  // Drawing function
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw player paddle
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(0, gameState.playerY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw AI paddle
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(CANVAS_WIDTH - PADDLE_WIDTH, gameState.aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gameState.ballX, gameState.ballY, BALL_SIZE, BALL_SIZE);

    // Draw scores
    ctx.font = 'bold 48px sans-serif';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.fillText(gameState.playerScore.toString(), CANVAS_WIDTH / 4, 60);
    ctx.fillText(gameState.aiScore.toString(), (CANVAS_WIDTH / 4) * 3, 60);

    // Draw game status text
    if (!gameState.gameStarted) {
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Press Start to Begin', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    } else if (gameState.gamePaused) {
      ctx.font = 'bold 24px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }
  }, [gameState]);

  // Game loop
  useEffect(() => {
    if (gameState.gameStarted && !gameState.gamePaused) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameState.gameStarted, gameState.gamePaused, gameLoop]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['w', 's', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        keysPressed.current.add(e.key);
      }
      if (e.key === ' ') {
        e.preventDefault();
        setGameState((prev) => ({
          ...prev,
          gamePaused: prev.gameStarted ? !prev.gamePaused : prev.gamePaused,
        }));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const startGame = () => {
    setGameState((prev) => ({
      ...prev,
      gameStarted: true,
      gamePaused: false,
    }));
  };

  const resetGame = () => {
    const reset = resetBall('right');
    setGameState({
      ...reset,
      playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      playerScore: 0,
      aiScore: 0,
      gameStarted: false,
      gamePaused: false,
    });
    keysPressed.current.clear();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl space-y-6">
        <Card className="border-slate-700 bg-slate-900/50 backdrop-blur">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Classic Pong
            </CardTitle>
            <p className="text-slate-400 mt-2">
              Use <kbd className="px-2 py-1 bg-slate-800 rounded text-blue-400 font-mono text-sm">W</kbd> / <kbd className="px-2 py-1 bg-slate-800 rounded text-blue-400 font-mono text-sm">S</kbd> or <kbd className="px-2 py-1 bg-slate-800 rounded text-blue-400 font-mono text-sm">↑</kbd> / <kbd className="px-2 py-1 bg-slate-800 rounded text-blue-400 font-mono text-sm">↓</kbd> to move
              {' • '}
              <kbd className="px-2 py-1 bg-slate-800 rounded text-blue-400 font-mono text-sm">Space</kbd> to pause
            </p>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative rounded-lg overflow-hidden shadow-2xl border-2 border-slate-700">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="block"
              />
            </div>

            <div className="flex gap-4">
              {!gameState.gameStarted && (
                <Button
                  onClick={startGame}
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold px-8"
                >
                  Start Game
                </Button>
              )}
              {gameState.gameStarted && (
                <Button
                  onClick={() => setGameState((prev) => ({ ...prev, gamePaused: !prev.gamePaused }))}
                  size="lg"
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  {gameState.gamePaused ? 'Resume' : 'Pause'}
                </Button>
              )}
              <Button
                onClick={resetGame}
                size="lg"
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                Reset
              </Button>
            </div>

            <div className="flex gap-12 text-center">
              <div className="space-y-1">
                <p className="text-sm text-slate-400 font-medium">You</p>
                <p className="text-4xl font-bold text-blue-400">{gameState.playerScore}</p>
              </div>
              <div className="flex items-center text-2xl text-slate-600 font-bold">-</div>
              <div className="space-y-1">
                <p className="text-sm text-slate-400 font-medium">AI Opponent</p>
                <p className="text-4xl font-bold text-red-400">{gameState.aiScore}</p>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500 mt-4">
              <p>
                Vibed with{' '}
                <a
                  href="https://shakespeare.diy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Shakespeare
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
