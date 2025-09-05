'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Check, X, Star, Brain } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';

type Tile = { id: number; isTarget: boolean; isRevealed: boolean; state: 'idle' | 'correct' | 'incorrect' };
type GameState = 'start' | 'memorize' | 'play' | 'result';

const difficultySettings = {
  Easy: { gridSize: 3, targets: 3, time: 5 },
  Medium: { gridSize: 4, targets: 5, time: 7 },
  Hard: { gridSize: 5, targets: 8, time: 10 },
};

export default function MemoryGridGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [grid, setGrid] = useState<Tile[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selections, setSelections] = useState<number>(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });

  const { gridSize, targets, time } = useMemo(() => difficultySettings[difficulty], [difficulty]);
  
  const setupGame = () => {
    const totalTiles = gridSize * gridSize;
    const targetIndices = new Set<number>();
    while (targetIndices.size < targets) {
      targetIndices.add(Math.floor(Math.random() * totalTiles));
    }
    const newGrid = Array.from({ length: totalTiles }, (_, i) => ({
      id: i,
      isTarget: targetIndices.has(i),
      isRevealed: false,
      state: 'idle' as const,
    }));
    setGrid(newGrid);
    setScore(0);
    setSelections(0);
    setGameState('memorize');
    setTimeLeft(time);
  };
  
  useEffect(() => {
    if (gameState === 'memorize' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (gameState === 'memorize' && timeLeft === 0) {
      setGameState('play');
    }
  }, [gameState, timeLeft]);

  const handleTileClick = (id: number) => {
    if (gameState !== 'play' || grid[id].isRevealed) return;

    const newGrid = [...grid];
    const tile = newGrid[id];
    tile.isRevealed = true;
    setSelections(selections + 1);

    if (tile.isTarget) {
      tile.state = 'correct';
      setScore(score + 10);
    } else {
      tile.state = 'incorrect';
    }
    
    setGrid(newGrid);

    const revealedTargets = newGrid.filter(t => t.isRevealed && t.isTarget).length;
    if (revealedTargets === targets) {
      finishGame();
    }
  };

  const finishGame = async () => {
    setGameState('result');
    const correctSelections = grid.filter(t => t.state === 'correct').length;
    const accuracy = selections > 0 ? (correctSelections / selections) * 100 : 0;

    const result = {
        score: score,
        accuracy: accuracy,
        improvementTips: 'Focus on chunking patterns to remember more tiles at once.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
        const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
            gameName: 'Memory Grid',
            userPerformance: accuracy,
            currentDifficulty: difficulty,
        });

        toast({
            title: "Difficulty Adjusted",
            description: `Based on your performance, the next game will be at ${difficultyResponse.newDifficulty} level. ${difficultyResponse.reason}`,
        });
        
        const newDifficulty = difficultyResponse.newDifficulty as 'Easy' | 'Medium' | 'Hard';
        if (Object.keys(difficultySettings).includes(newDifficulty)) {
            setDifficulty(newDifficulty);
        }

    } catch(e) {
        console.error("Failed to adjust difficulty", e);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not adjust difficulty.",
        });
    }
  };

  const onPlayAgain = () => {
    setShowResultModal(false);
    setGameState('start');
  }

  const renderGrid = () => (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
      {grid.map((tile) => (
        <div
          key={tile.id}
          onClick={() => handleTileClick(tile.id)}
          className={cn(
            'aspect-square rounded-lg transition-all duration-300 flex items-center justify-center',
            gameState === 'memorize' && tile.isTarget ? 'bg-primary animate-pulse' : 'bg-card',
            gameState === 'play' && 'cursor-pointer hover:bg-muted',
            tile.isRevealed && tile.state === 'correct' && 'bg-green-500',
            tile.isRevealed && tile.state === 'incorrect' && 'bg-destructive',
          )}
        >
          {tile.isRevealed && tile.state === 'correct' && <Check className="w-8 h-8 text-white" />}
          {tile.isRevealed && tile.state === 'incorrect' && <X className="w-8 h-8 text-white" />}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Memory Grid</CardTitle>
            <div className="flex items-center gap-2 text-lg">
              <Star className="w-5 h-5 text-yellow-400" />
              <span>{score}</span>
            </div>
          </div>
          <CardDescription>Memorize the highlighted tiles. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Test Your Memory</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={setupGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {(gameState === 'memorize' || gameState === 'play') && (
            <div className="space-y-4">
              {gameState === 'memorize' && (
                <div>
                  <p className="text-center mb-2">Memorize the pattern... {timeLeft}s</p>
                  <Progress value={(timeLeft / time) * 100} />
                </div>
              )}
              {gameState === 'play' && (
                <p className="text-center font-semibold">Which tiles were highlighted? ({score / 10} / {targets})</p>
              )}
              {renderGrid()}
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Memory Grid"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
