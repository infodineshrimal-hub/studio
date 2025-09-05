'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Star, Brain, Palette, Clock } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';

type GameState = 'start' | 'play' | 'result';

const colors = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Teal', hex: '#14b8a6' },
  { name: 'Gray', hex: '#6b7280' },
];

const difficultySettings = {
  Easy: { numOptions: 4, time: 30 },
  Medium: { numOptions: 6, time: 45 },
  Hard: { numOptions: 9, time: 60 },
};

export default function ColorMatchGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 100, improvementTips: '' });
  
  const [targetColor, setTargetColor] = useState(colors[0]);
  const [textColor, setTextColor] = useState(colors[1]);
  const [colorOptions, setColorOptions] = useState<typeof colors>([]);

  const { numOptions, time } = useMemo(() => difficultySettings[difficulty], [difficulty]);
  
  const setupLevel = () => {
    const shuffled = [...colors].sort(() => 0.5 - Math.random());
    const currentOptions = shuffled.slice(0, numOptions);
    
    const newTargetColor = currentOptions[Math.floor(Math.random() * currentOptions.length)];
    let newTextColor;
    do {
      newTextColor = currentOptions[Math.floor(Math.random() * currentOptions.length)];
    } while (difficulty === 'Hard' && newTextColor.name === newTargetColor.name); // In hard, the word can't be the same as the color it represents

    setTargetColor(newTargetColor);
    setTextColor(newTextColor);
    setColorOptions(currentOptions);
    setTotalQuestions(prev => prev + 1);
  };
  
  const startGame = () => {
    setScore(0);
    setTimeLeft(time);
    setCorrectAnswers(0);
    setTotalQuestions(0);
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

  const handleColorClick = (selectedColorHex: string) => {
    if (gameState !== 'play') return;

    if (selectedColorHex === targetColor.hex) {
      setScore(prev => prev + 10);
      setCorrectAnswers(prev => prev + 1);
      toast({
        title: 'Correct!',
        description: '+10 points',
      });
    } else {
      setScore(prev => Math.max(0, prev - 5));
       toast({
        variant: "destructive",
        title: 'Wrong!',
        description: '-5 points',
      });
    }
    setupLevel();
  };

  const finishGame = async () => {
    setGameState('result');
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 100;
    
    const result = {
      score,
      accuracy,
      improvementTips: 'Focus on the word, not the color of the text. This is a test of interference.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
        gameName: 'Color Match',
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
  
  const instruction = difficulty === 'Hard' 
    ? 'Click the color that the word spells.'
    : 'Click the color that matches the word.';

  return (
    <>
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Color Match</CardTitle>
             <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
                 <div className="flex items-center gap-2 text-destructive">
                    <Clock className="w-5 h-5" />
                    <span>{timeLeft}s</span>
                </div>
            </div>
          </div>
          <CardDescription>{instruction} Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Test Your Color Recognition</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && (
            <div className="space-y-6">
               <Progress value={(timeLeft/time) * 100} />
               <div className="text-center p-4">
                 <p className="text-5xl font-bold" style={{ color: textColor.hex }}>
                   {targetColor.name}
                 </p>
               </div>
              <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.ceil(numOptions/2)}, 1fr)`}}>
                {colorOptions.map((color) => (
                  <Button
                    key={color.hex}
                    onClick={() => handleColorClick(color.hex)}
                    className="h-24 text-2xl"
                    style={{ backgroundColor: color.hex, color: '#fff' }}
                  >
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Color Match"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
