'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, Brain, Workflow, Lightbulb } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';

type GameState = 'start' | 'memorize' | 'play' | 'result';

const difficultySettings = {
  Easy: { gridSize: 2, initialSequence: 3, speed: 700 }, // 2x2 grid
  Medium: { gridSize: 3, initialSequence: 4, speed: 500 }, // 3x3 grid
  Hard: { gridSize: 4, initialSequence: 5, speed: 350 }, // 4x4 grid
};

export default function PatternFlowGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });

  const { gridSize, initialSequence, speed } = difficultySettings[difficulty];
  const totalTiles = gridSize * gridSize;

  const generateNewStep = () => {
    const newStep = Math.floor(Math.random() * totalTiles);
    setSequence(prev => [...prev, newStep]);
  };

  const startGame = () => {
    setGameState('memorize');
    setScore(0);
    setLevel(1);
    setSequence([]);
    setPlayerSequence([]);
    setTimeout(() => generateNewStep(), 500);
  };
  
  useEffect(() => {
    if (gameState === 'memorize' && sequence.length > 0) {
      const showSequence = async () => {
        for (let i = 0; i < sequence.length; i++) {
          await new Promise(resolve => setTimeout(resolve, speed / 2));
          setActiveTile(sequence[i]);
          await new Promise(resolve => setTimeout(resolve, speed));
          setActiveTile(null);
        }
        setGameState('play');
      };
      showSequence();
    }
  }, [gameState, sequence, speed]);

  const handleTileClick = (tileIndex: number) => {
    if (gameState !== 'play') return;

    const newPlayerSequence = [...playerSequence, tileIndex];
    setPlayerSequence(newPlayerSequence);

    if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
      finishGame();
      return;
    }

    if (newPlayerSequence.length === sequence.length) {
      setScore(prev => prev + level * 10);
      setLevel(prev => prev + 1);
      setPlayerSequence([]);
      setGameState('memorize');
      setTimeout(() => generateNewStep(), 1000);
    }
  };

  const finishGame = async () => {
    setGameState('result');
    const accuracy = level > 1 ? ((level - 1) / (level -1 + 1)) * 100 : 0;

    const result = {
      score,
      accuracy,
      improvementTips: 'Try to verbalize the pattern sequence (e.g., "up, down, left, right") to engage auditory memory.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
        gameName: 'Pattern Flow',
        userPerformance: level, // Using level as performance metric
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

  const renderGrid = () => (
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
      {Array.from({ length: totalTiles }).map((_, i) => (
        <div
          key={i}
          onClick={() => handleTileClick(i)}
          className={cn(
            'aspect-square rounded-lg transition-all duration-200 flex items-center justify-center border-4',
            'border-primary/20',
            gameState === 'play' && 'cursor-pointer hover:bg-primary/20',
            activeTile === i ? 'bg-accent scale-105' : 'bg-card',
          )}
        >
          <Lightbulb className="w-10 h-10 text-primary/50" />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Pattern Flow</CardTitle>
            <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Workflow className="w-5 h-5 text-primary" />
                    <span>Level: {level}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
            </div>
          </div>
          <CardDescription>Repeat the sequence of lights. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Watch the pattern, then repeat it.</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {(gameState === 'memorize' || gameState === 'play') && (
            <div className="space-y-4">
              <p className="text-center font-semibold text-lg">
                {gameState === 'memorize' ? 'Watch carefully...' : 'Your turn!'}
              </p>
              {renderGrid()}
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Pattern Flow"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
