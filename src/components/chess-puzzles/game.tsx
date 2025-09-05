'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Brain, Star } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { toast } from '@/hooks/use-toast';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { cn } from '@/lib/utils';

type GameState = 'start' | 'play' | 'result';
type Puzzle = {
  id: number;
  board: (string | null)[][];
  prompt: string;
  solution: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
};

const puzzles: Puzzle[] = [
  {
    id: 1,
    board: [
      [null, null, null, null, null, null, '♚', null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, '♕', null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, '♔', null, null, null],
    ],
    prompt: 'White to move, mate in 1.',
    solution: 'Qh7#',
    difficulty: 'Easy',
  },
  {
    id: 2,
    board: [
      [null, null, null, null, '♚', null, null, null],
      [null, null, null, null, null, '♟', null, null],
      [null, null, null, null, '♙', null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, '♖', null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, '♔', null, null, null],
    ],
    prompt: 'White to move, mate in 1.',
    solution: 'Rf5#',
    difficulty: 'Easy',
  },
];

const pieceMap: { [key: string]: string } = {
  '♔': 'White King', '♕': 'White Queen', '♖': 'White Rook', '♗': 'White Bishop', '♘': 'White Knight', '♙': 'White Pawn',
  '♚': 'Black King', '♛': 'Black Queen', '♜': 'Black Rook', '♝': 'Black Bishop', '♞': 'Black Knight', '♟': 'Black Pawn',
};

export default function ChessPuzzlesGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [currentPuzzle, setCurrentPuzzle] = useState(puzzles[0]);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [score, setScore] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 100, improvementTips: '' });
  const [guess, setGuess] = useState('');

  const startGame = () => {
    const puzzlePool = puzzles.filter(p => p.difficulty === difficulty);
    setCurrentPuzzle(puzzlePool[Math.floor(Math.random() * puzzlePool.length)]);
    setScore(0);
    setGuess('');
    setGameState('play');
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.toLowerCase() === currentPuzzle.solution.toLowerCase()) {
      toast({
        title: 'Correct!',
        description: 'You found the mate!',
      });
      setScore(100);
      setTimeout(() => finishGame(true), 1000);
    } else {
      toast({
        variant: 'destructive',
        title: 'Incorrect',
        description: 'That is not the correct solution. Try again!',
      });
      setScore(prev => Math.max(0, prev - 20));
    }
    setGuess('');
  };

  const finishGame = async (success: boolean) => {
    setGameState('result');
    const result = {
      score,
      accuracy: success ? 100 : 0,
      improvementTips: 'Study common checkmating patterns like back-rank mates and queen-rook batteries.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
        gameName: 'Chess Puzzles',
        userPerformance: score,
        currentDifficulty: difficulty,
      });

      toast({
        title: 'Difficulty Adjusted',
        description: `Based on your performance, the next puzzle will be at ${difficultyResponse.newDifficulty} level.`,
      });

      const newDifficulty = difficultyResponse.newDifficulty as 'Easy' | 'Medium' | 'Hard';
      if (['Easy', 'Medium', 'Hard'].includes(newDifficulty)) {
        setDifficulty(newDifficulty);
      }
    } catch (e) {
      console.error("Failed to adjust difficulty", e);
    }
  };

  const onPlayAgain = () => {
    setShowResultModal(false);
    setGameState('start');
  };

  return (
    <>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Chess Puzzles</CardTitle>
           <CardDescription>Solve tactical puzzles to improve your game. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Sharpen Your Tactical Vision</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Puzzle</Button>
            </div>
          )}
          {gameState === 'play' && (
            <div className="flex flex-col items-center gap-4">
              <div className="grid grid-cols-8 border-4 border-foreground bg-card">
                {currentPuzzle.board.flat().map((piece, index) => {
                  const row = Math.floor(index / 8);
                  const col = index % 8;
                  const isLight = (row + col) % 2 !== 0;
                  return (
                    <div
                      key={index}
                      className={cn(
                        'w-10 h-10 md:w-12 md:h-12 flex items-center justify-center text-3xl md:text-4xl',
                        isLight ? 'bg-primary/20' : 'bg-primary/60'
                      )}
                    >
                      <span aria-label={piece ? pieceMap[piece] : 'Empty square'}>{piece}</span>
                    </div>
                  );
                })}
              </div>
              <div className="w-full text-center p-4 bg-muted rounded-lg">
                <p className="text-lg font-semibold">{currentPuzzle.prompt}</p>
                 <p className="text-sm text-muted-foreground">Enter your move in algebraic notation (e.g., Qh7#)</p>
              </div>
              <form onSubmit={handleGuessSubmit} className="flex w-full items-center space-x-2">
                <Input
                  type="text"
                  placeholder="Your move..."
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  className="text-center text-lg h-12"
                />
                <Button type="submit">Submit</Button>
              </form>
              <div className="flex items-center gap-2 text-lg self-start">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span>Score: {score}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Chess Puzzles"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
