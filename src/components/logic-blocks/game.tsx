'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, Brain, Blocks, RotateCw } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';

type GameState = 'start' | 'play' | 'result';
type Block = {
  shape: number[][];
  color: string;
  id: string;
};
type Position = { row: number; col: number };

const blockShapes = [
  { shape: [[1, 1], [1, 1]], color: 'hsl(var(--chart-1))' }, // Square
  { shape: [[1, 1, 1, 1]], color: 'hsl(var(--chart-2))' }, // Line
  { shape: [[0, 1, 0], [1, 1, 1]], color: 'hsl(var(--chart-3))' }, // T-shape
  { shape: [[1, 1, 0], [0, 1, 1]], color: 'hsl(var(--chart-4))' }, // S-shape
  { shape: [[0, 1, 1], [1, 1, 0]], color: 'hsl(var(--chart-5))' }, // Z-shape
  { shape: [[1, 0, 0], [1, 1, 1]], color: 'hsl(var(--primary))' }, // L-shape
  { shape: [[0, 0, 1], [1, 1, 1]], color: 'hsl(var(--accent))' }, // J-shape
];

const difficultySettings = {
  Easy: { gridSize: 8, numBlocks: 3 },
  Medium: { gridSize: 10, numBlocks: 4 },
  Hard: { gridSize: 12, numBlocks: 5 },
};

export default function LogicBlocksGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [grid, setGrid] = useState<string[][]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [score, setScore] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 100, improvementTips: '' });

  const { gridSize, numBlocks } = useMemo(() => difficultySettings[difficulty], [difficulty]);

  const createEmptyGrid = () => Array.from({ length: gridSize }, () => Array(gridSize).fill(''));

  const setupGame = () => {
    setGrid(createEmptyGrid());
    const gameBlocks = Array.from({ length: numBlocks }, (_, i) => {
        const shapeIndex = Math.floor(Math.random() * blockShapes.length);
        return { ...blockShapes[shapeIndex], id: `block-${i}`};
    });
    setBlocks(gameBlocks);
    setSelectedBlock(null);
    setScore(0);
    setGameState('play');
  };

  const handleCellHover = (row: number, col: number) => {
    if (!selectedBlock) return;
    const newGrid = createEmptyGrid();
    for(let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if(grid[r][c]) newGrid[r][c] = grid[r][c];
        }
    }
    
    const canPlace = canPlaceBlock(selectedBlock, { row, col }, newGrid);
    
    for (let r = 0; r < selectedBlock.shape.length; r++) {
      for (let c = 0; c < selectedBlock.shape[r].length; c++) {
        if (selectedBlock.shape[r][c]) {
          const newRow = row + r;
          const newCol = col + c;
          if (newRow < gridSize && newCol < gridSize) {
            newGrid[newRow][newCol] = canPlace ? 'hsla(var(--primary-foreground), 0.2)' : 'hsla(var(--destructive), 0.3)';
          }
        }
      }
    }
    // setGrid(newGrid); // This causes lag, need a better way to show preview
  };

  const canPlaceBlock = (block: Block, pos: Position, currentGrid: string[][]) => {
    for (let r = 0; r < block.shape.length; r++) {
      for (let c = 0; c < block.shape[r].length; c++) {
        if (block.shape[r][c]) {
          const newRow = pos.row + r;
          const newCol = pos.col + c;
          if (newRow >= gridSize || newCol >= gridSize || currentGrid[newRow][newCol]) {
            return false;
          }
        }
      }
    }
    return true;
  };

  const handleCellClick = (row: number, col: number) => {
    if (!selectedBlock) return;

    if (canPlaceBlock(selectedBlock, { row, col }, grid)) {
      const newGrid = grid.map(r => [...r]);
      for (let r = 0; r < selectedBlock.shape.length; r++) {
        for (let c = 0; c < selectedBlock.shape[r].length; c++) {
          if (selectedBlock.shape[r][c]) {
            newGrid[row + r][col + c] = selectedBlock.color;
          }
        }
      }
      setGrid(newGrid);
      setBlocks(blocks.filter(b => b.id !== selectedBlock.id));
      setSelectedBlock(null);
      setScore(prev => prev + 10);
    }
  };
  
  useEffect(() => {
    if (gameState === 'play' && blocks.length === 0) {
      // Check if grid is full
      const isFull = grid.every(row => row.every(cell => cell !== ''));
      if(isFull) {
        finishGame(true);
      }
    }
  }, [grid, blocks, gameState]);
  
  const finishGame = async (success: boolean) => {
    setGameState('result');
    const finalScore = success ? score + 50 : score; // Bonus for completing
    
    const result = {
      score: finalScore,
      accuracy: success ? 100 : (blocks.length / numBlocks) * 100,
      improvementTips: 'Visualize rotations and placements before selecting a block.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse: AdjustDifficultyOutput = await adjustDifficulty({
        gameName: 'Logic Blocks',
        userPerformance: finalScore,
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

  const rotateBlock = (block: Block) => {
    const shape = block.shape;
    const newShape = shape[0].map((_, colIndex) => shape.map(row => row[colIndex]).reverse());
    return {...block, shape: newShape};
  };

  const handleRotate = () => {
      if(selectedBlock) {
        const rotated = rotateBlock(selectedBlock);
        setSelectedBlock(rotated);
      }
  };

  return (
    <>
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Logic Blocks</CardTitle>
            <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
            </div>
          </div>
          <CardDescription>Fit all the blocks into the grid. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-8">
          {gameState === 'start' && (
            <div className="text-center p-8 w-full">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Test Your Spatial Reasoning</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={setupGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && (
            <>
              <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
                {grid.map((row, r) =>
                  row.map((cell, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="aspect-square border border-border/20"
                      style={{ backgroundColor: cell || 'transparent' }}
                      onMouseEnter={() => handleCellHover(r, c)}
                      onClick={() => handleCellClick(r, c)}
                    />
                  ))
                )}
              </div>
              <div className="w-full md:w-64 space-y-4">
                <h3 className="font-bold text-center">Available Blocks</h3>
                <div className="flex flex-row md:flex-col gap-4 overflow-x-auto pb-4">
                    {blocks.map(block => (
                        <div key={block.id} onClick={() => setSelectedBlock(block)} className={cn('p-2 border-2 rounded-lg cursor-pointer', selectedBlock?.id === block.id ? 'border-primary' : 'border-transparent')}>
                        {block.shape.map((row, r) => (
                            <div key={r} className="flex">
                            {row.map((cell, c) => (
                                <div key={c} className="w-4 h-4" style={{ backgroundColor: cell ? block.color : 'transparent' }}></div>
                            ))}
                            </div>
                        ))}
                        </div>
                    ))}
                </div>
                 {selectedBlock && (
                  <Button onClick={handleRotate} className="w-full">
                    <RotateCw className="mr-2 h-4 w-4" /> Rotate
                  </Button>
                )}
                {blocks.length === 0 && <p className="text-center text-green-500 font-bold">You did it!</p>}
                <Button onClick={() => finishGame(false)} variant="destructive" className="w-full">Give Up</Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Logic Blocks"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
