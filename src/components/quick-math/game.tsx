'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, Star, Calculator } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

type GameState = 'start' | 'play' | 'result';
type Problem = { question: string; answer: number };

const difficultySettings = {
  Easy: { operations: ['+', '-'], range: 10, time: 60 },
  Medium: { operations: ['+', '-', '*'], range: 20, time: 60 },
  Hard: { operations: ['+', '-', '*', '/'], range: 50, time: 60 },
};

export default function QuickMathGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [answer, setAnswer] = useState('');
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });
  const inputRef = useRef<HTMLInputElement>(null);

  const { operations, range, time } = useMemo(() => difficultySettings[difficulty], [difficulty]);

  const generateProblem = () => {
    const op = operations[Math.floor(Math.random() * operations.length)];
    let num1 = Math.floor(Math.random() * range) + 1;
    let num2 = Math.floor(Math.random() * range) + 1;
    let question: string;
    let result: number;

    switch (op) {
      case '+':
        question = `${num1} + ${num2}`;
        result = num1 + num2;
        break;
      case '-':
        if (num1 < num2) [num1, num2] = [num2, num1];
        question = `${num1} - ${num2}`;
        result = num1 - num2;
        break;
      case '*':
        num1 = Math.floor(Math.random() * (range/2)) + 2;
        num2 = Math.floor(Math.random() * (range/2)) + 2;
        question = `${num1} × ${num2}`;
        result = num1 * num2;
        break;
      case '/':
        result = Math.floor(Math.random() * (range/4)) + 2;
        num2 = Math.floor(Math.random() * (range/4)) + 2;
        num1 = result * num2;
        question = `${num1} ÷ ${num2}`;
        break;
      default:
        question = '1 + 1';
        result = 2;
    }
    setProblem({ question, answer: result });
  };
  
  const startGame = () => {
    setGameState('play');
    setTimeLeft(time);
    setScore(0);
    setCorrectAnswers(0);
    setTotalQuestions(0);
    setAnswer('');
    generateProblem();
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'play' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (gameState === 'play' && timeLeft === 0) {
      finishGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problem) return;
    
    setTotalQuestions(totalQuestions + 1);
    if (parseInt(answer) === problem.answer) {
      setScore(score + 10);
      setCorrectAnswers(correctAnswers + 1);
    }
    setAnswer('');
    generateProblem();
  };

  const finishGame = async () => {
    setGameState('result');
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    
    const result = {
        score,
        accuracy,
        improvementTips: 'Try mental calculation shortcuts for faster answers.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
        const difficultyResponse = await adjustDifficulty({
            gameName: 'Quick Math',
            userPerformance: accuracy,
            currentDifficulty: difficulty,
        });

        toast({
            title: "Difficulty Adjusted",
            description: `Next game will be at ${difficultyResponse.newDifficulty} level. ${difficultyResponse.reason}`,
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

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Quick Math</CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400" /> <span>{score}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-5 h-5 text-destructive" /> <span>{timeLeft}s</span>
              </div>
            </div>
          </div>
          <Progress value={(timeLeft / time) * 100} />
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Calculator className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Solve against the clock!</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && problem && (
            <div className="text-center space-y-6 py-4">
              <p className="text-5xl font-bold text-center tracking-wider">{problem.question}</p>
              <form onSubmit={handleAnswerSubmit}>
                <Input
                  ref={inputRef}
                  type="number"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoFocus
                  className="w-full text-center text-3xl p-2 h-14 rounded-md border"
                />
                <Button type="submit" className="w-full mt-4">Submit</Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Quick Math"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
