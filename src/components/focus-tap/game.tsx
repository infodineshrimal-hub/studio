'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Star, Brain, MousePointerClick, Square, Circle, Triangle, Hexagon } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';

type Shape = 'circle' | 'square' | 'triangle' | 'hexagon';
type Tile = { id: number; shape: Shape; isTarget: boolean };
type GameState = 'start' | 'play' | 'result';

const allShapes: Shape[] = ['circle', 'square', 'triangle', 'hexagon'];
const shapeComponents: Record<Shape, React.ElementType> = {
  circle: Circle,
  square: Square,
  triangle: Triangle,
  hexagon: Hexagon,
};

const difficultySettings = {
  Easy: { gridSize: 4, time: 30 },
  Medium: { gridSize: 5, time: 45 },
  Hard: { gridSize: 6, time: 60 },
};

export default function FocusTapGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [grid, setGrid] = useState<Tile[]>([]);
  const [targetShape, setTargetShape] = useState<Shape>('square');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [correctTaps, setCorrectTaps] = useState(0);
  const [totalTargets, setTotalTargets] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 100, improvementTips: '' });

  const { gridSize, time } = useMemo(() => difficultySettings[difficulty], [difficulty]);

  const setupLevel = () => {
    const totalTiles = gridSize * gridSize;
    const newTargetShape = allShapes[Math.floor(Math.random() * allShapes.length)];
    setTargetShape(newTargetShape);

    let targetCount = 0;
    const newGrid = Array.from({ length: totalTiles }, (_, i) => {
      const isTarget = Math.random() > 0.6; // ~40% chance of being a target
      let shape: Shape;
      if (isTarget) {
        shape = newTargetShape;
        targetCount++;
      } else {
        const otherShapes = allShapes.filter(s => s !== newTargetShape);
        shape = otherShapes[Math.floor(Math.random() * otherShapes.length)];
      }
      return { id: i, shape, isTarget };
    });
    
    // Ensure there's at least one target
    if (targetCount === 0) {
        const randomIndex = Math.floor(Math.random() * totalTiles);
        newGrid[randomIndex].isTarget = true;
        newGrid[randomIndex].shape = newTargetShape;
        targetCount = 1;
    }
    
    setGrid(newGrid);
    setTotalTargets(targetCount);
    setCorrectTaps(0);
  };
  
  const startGame = () => {
    setScore(0);
    setTimeLeft(time);
    setGameState('play');
    setupLevel();
  };
  
  useEffect(() => {
    if (gameState === 'play' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (gameState === 'play' && timeLeft === 0) {
      finishGame();
    }
  }, [gameState, timeLeft]);

  const handleTileClick = (tile: Tile) => {
    if (gameState !== 'play') return;

    if (tile.isTarget) {
      setScore(prev => prev + 10);
      setCorrectTaps(prev => prev + 1);
      
      const newGrid = grid.filter(t => t.id !== tile.id);
      if (newGrid.filter(t => t.isTarget).length === 0) {
        // Level cleared
        setTimeLeft(prev => prev + 5); // Time bonus
        setupLevel();
      } else {
        setGrid(newGrid);
      }

    } else {
      // Penalty for wrong tap
      setScore(prev => Math.max(0, prev - 5));
    }
  };

  const finishGame = async () => {
    setGameState('result');
    const accuracy = totalTargets > 0 ? (correctTaps / totalTargets) * 100 : 100;
    
    const result = {
      score,
      accuracy,
      improvementTips: 'Try to relax your eyes and use your peripheral vision to scan the grid faster.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
        gameName: 'Focus Tap',
        userPerformance: score,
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
  };

  const TargetIcon = shapeComponents[targetShape];

  return (
    <>
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Focus Tap</CardTitle>
             <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
                 <div className="flex items-center gap-2 text-destructive">
                    <MousePointerClick className="w-5 h-5" />
                    <span>{timeLeft}s</span>
                </div>
            </div>
          </div>
          <CardDescription>Quickly tap all the target shapes. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Test Your Focus</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && (
            <div className="space-y-4">
              <div className="flex justify-center items-center gap-4 p-4 rounded-lg bg-muted">
                 <p className="text-xl font-semibold">Tap all the:</p>
                 <TargetIcon className="w-8 h-8 text-primary" />
              </div>
              <Progress value={(timeLeft/time) * 100} />
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
                {grid.map((tile) => {
                  const Icon = shapeComponents[tile.shape];
                  return (
                    <button
                      key={tile.id}
                      onClick={() => handleTileClick(tile)}
                      className={cn(
                        'aspect-square rounded-lg transition-all duration-100 flex items-center justify-center bg-card hover:bg-muted',
                        'focus:outline-none focus:ring-2 focus:ring-primary'
                      )}
                    >
                      <Icon className="w-8 h-8 text-foreground/80" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Focus Tap"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
