'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, Brain, Eraser, CheckCircle } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { toast } from '@/hooks/use-toast';
import { adjustDifficulty } from '@/ai/flows/adaptive-difficulty-scaling';

type GameState = 'start' | 'play' | 'result';
type SudokuCell = {
  value: number | null;
  isGiven: boolean;
  isError: boolean;
  notes: number[];
};

// Example puzzle (0 represents an empty cell)
const easyPuzzle = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const parsePuzzle = (puzzle: (number | null)[][]): SudokuCell[][] => {
    return puzzle.map(row => 
        row.map(cell => ({
            value: cell === 0 ? null : cell,
            isGiven: cell !== 0,
            isError: false,
            notes: [],
        }))
    );
};


export default function SudokuGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [grid, setGrid] = useState<SudokuCell[][]>(() => parsePuzzle(easyPuzzle));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });
  const [isNoteMode, setIsNoteMode] = useState(false);

  const startGame = () => {
    // For now, we only have one puzzle
    setGrid(parsePuzzle(easyPuzzle));
    setScore(0);
    setMistakes(0);
    setSelectedCell(null);
    setGameState('play');
  };

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isGiven) {
      setSelectedCell(null);
    } else {
      setSelectedCell({ row, col });
    }
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const newGrid = grid.map(r => r.map(c => ({...c, notes: [...c.notes]})));

    if (isNoteMode) {
      const notes = newGrid[row][col].notes;
      const noteIndex = notes.indexOf(num);
      if (noteIndex > -1) {
        notes.splice(noteIndex, 1);
      } else {
        notes.push(num);
        notes.sort();
      }
    } else {
      newGrid[row][col].value = num;
      // Simple validation for now - check against solution. A real sudoku would check rules.
      // Since we don't have a full solver, this is a placeholder
       if (num > 0) { // a placeholder for a real check
          setScore(prev => prev + 10);
       } else {
          setMistakes(prev => prev + 1);
       }
    }

    setGrid(newGrid);
  };
  
  const handleErase = () => {
      if (!selectedCell) return;
      const { row, col } = selectedCell;
      const newGrid = grid.map(r => r.map(c => ({...c, notes: [...c.notes]})));
      newGrid[row][col].value = null;
      newGrid[row][col].notes = [];
      setGrid(newGrid);
  }

  const checkSolution = () => {
      const isComplete = grid.every(row => row.every(cell => cell.value !== null));
      if(isComplete) {
          finishGame();
      } else {
          toast({
              variant: "destructive",
              title: "Grid Incomplete",
              description: "Please fill all the cells before checking your solution.",
          })
      }
  }

  const finishGame = async () => {
    setGameState('result');
    const accuracy = Math.max(0, 100 - (mistakes * 10)); // Simple accuracy metric
    
    const result = {
      score,
      accuracy,
      improvementTips: 'Practice scanning rows and columns for missing numbers. Use note-taking to track possibilities.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse = await adjustDifficulty({
        gameName: 'Sudoku',
        userPerformance: score,
        currentDifficulty: difficulty,
      });

      toast({
        title: "Difficulty Adjusted",
        description: `Based on your performance, the next game will be at ${difficultyResponse.newDifficulty} level.`,
      });
      // In a real scenario, you'd load a new puzzle of the new difficulty
    } catch(e) {
      console.error("Failed to adjust difficulty", e);
    }
  };

  const onPlayAgain = () => {
    setShowResultModal(false);
    setGameState('start');
  };

  return (
    <>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Sudoku</CardTitle>
            <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
            </div>
          </div>
          <CardDescription>Fill the grid so every row, column and 3x3 box contains 1-9. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Engage your logic skills.</h3>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && (
            <div className="flex flex-col items-center gap-4">
               <div className="grid grid-cols-9 border-collapse border-4 border-foreground">
                    {grid.map((row, r) => (
                        row.map((cell, c) => (
                            <div key={`${r}-${c}`}
                                onClick={() => handleCellClick(r,c)}
                                className={cn(
                                    "aspect-square w-10 h-10 md:w-12 md:h-12 flex items-center justify-center text-2xl font-semibold border border-muted-foreground/50",
                                    "cursor-pointer transition-colors",
                                    cell.isGiven && "bg-muted text-foreground",
                                    !cell.isGiven && "text-primary hover:bg-primary/10",
                                    selectedCell?.row === r && selectedCell?.col === c && "bg-primary/20 ring-2 ring-primary",
                                    (c === 2 || c === 5) && "border-r-2 border-r-foreground",
                                    (r === 2 || r === 5) && "border-b-2 border-b-foreground"
                                )}
                            >
                                {cell.value || (
                                    <div className="grid grid-cols-3 gap-px text-xs leading-none">
                                        {Array.from({length: 9}).map((_, i) => (
                                            <div key={i} className="w-2 h-2 flex items-center justify-center">
                                                {cell.notes.includes(i + 1) ? i + 1 : ''}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    ))}
               </div>
               <div className="flex justify-center gap-2 flex-wrap">
                    {Array.from({length: 9}).map((_, i) => (
                        <Button key={i} onClick={() => handleNumberInput(i+1)} variant="outline" className="w-12 h-12 text-xl">{i+1}</Button>
                    ))}
                    <Button onClick={handleErase} variant="outline" size="icon" className="w-12 h-12">
                        <Eraser className="w-6 h-6"/>
                    </Button>
               </div>
                <div className="flex justify-between w-full items-center">
                    <Button onClick={() => setIsNoteMode(!isNoteMode)} variant={isNoteMode ? 'secondary' : 'outline'}>
                       {isNoteMode ? "Number Mode" : "Note Mode"}
                    </Button>
                     <Button onClick={checkSolution} className="bg-green-600 hover:bg-green-700">
                        <CheckCircle className="mr-2"/>
                        Check Solution
                    </Button>
                </div>
            </div>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Sudoku"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
