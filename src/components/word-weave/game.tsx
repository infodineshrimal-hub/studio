'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Star, Brain, SpellCheck, Check, RotateCcw } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { toast } from '@/hooks/use-toast';
import { adjustDifficulty } from '@/ai/flows/adaptive-difficulty-scaling';
import { cn } from '@/lib/utils';

type GameState = 'start' | 'play' | 'result';

const wordPacks = {
  Easy: [
    { letters: 'ARE', solutions: ['ARE', 'EAR', 'ERA'] },
    { letters: 'SET', solutions: ['SET', 'EST'] },
    { letters: 'TOP', solutions: ['TOP', 'OPT', 'POT'] },
  ],
  Medium: [
    { letters: 'CARE', solutions: ['CARE', 'RACE', 'ACRE', 'ACE', 'CAR', 'EAR', 'ERA', 'ARC'] },
    { letters: 'DEAL', solutions: ['DEAL', 'LEAD', 'LADE', 'ALE', 'DAL', 'LAD', 'LED'] },
    { letters: 'ITEM', solutions: ['ITEM', 'MITE', 'TIME', 'EMIT', 'MET', 'TIE', 'TIM'] },
  ],
  Hard: [
    { letters: 'MASTER', solutions: ['MASTER', 'STREAM', 'TAMERS', 'SMART', 'MARTS', 'STEAM', 'TEAMS', 'STARE', 'RATES', 'TEARS', 'MATS', 'MARS', 'RAMS', 'RATS', 'STAR', 'SEAT', 'SAME', 'TEAM'] },
    { letters: 'RESCUE', solutions: ['RESCUE', 'SECURE', 'CRUISE', 'CURES', 'CRUSE', 'SURE', 'USER', 'RUES', 'ECRU', 'CURE', 'CUES'] },
    { letters: 'LISTEN', solutions: ['LISTEN', 'SILENT', 'Tinsel', 'INLET', 'STEIN', 'LENT', 'NEST', 'SENT', 'TENS', 'NETS', 'TINS', 'LINT'] },
  ],
};

export default function WordWeaveGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [currentPack, setCurrentPack] = useState(wordPacks.Easy[0]);
  const [shuffledLetters, setShuffledLetters] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });
  const inputRef = useRef<HTMLInputElement>(null);

  const { solutions } = useMemo(() => currentPack, [currentPack]);

  const shuffle = (array: string[]) => {
    return array.sort(() => Math.random() - 0.5);
  };
  
  const setupLevel = () => {
    const pack = wordPacks[difficulty];
    const newPack = pack[Math.floor(Math.random() * pack.length)];
    setCurrentPack(newPack);
    setShuffledLetters(shuffle(newPack.letters.split('')));
    setFoundWords([]);
    setCurrentGuess('');
    setScore(0);
  };

  const startGame = () => {
    setupLevel();
    setGameState('play');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  useEffect(() => {
    if (gameState === 'play' && foundWords.length === solutions.length) {
      finishGame();
    }
  }, [foundWords, solutions, gameState]);

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const guess = currentGuess.toUpperCase();
    if (!guess) return;

    if (solutions.includes(guess) && !foundWords.includes(guess)) {
      setFoundWords(prev => [...prev, guess]);
      setScore(prev => prev + guess.length * 10);
      toast({
        title: 'Good job!',
        description: `You found the word "${guess}"`,
      });
    } else {
        toast({
            variant: 'destructive',
            title: 'Incorrect',
            description: `"${guess}" is not a valid word or has already been found.`,
        });
    }

    setCurrentGuess('');
  };

  const finishGame = async () => {
    setGameState('result');
    const accuracy = (foundWords.length / solutions.length) * 100;
    
    const result = {
      score,
      accuracy,
      improvementTips: 'Try looking for common prefixes and suffixes to find more words.',
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
      const difficultyResponse = await adjustDifficulty({
        gameName: 'Word Weave',
        userPerformance: accuracy,
        currentDifficulty: difficulty,
      });

      toast({
        title: "Difficulty Adjusted",
        description: `Next game will be at ${difficultyResponse.newDifficulty} level. ${difficultyResponse.reason}`,
      });

      const newDifficulty = difficultyResponse.newDifficulty as 'Easy' | 'Medium' | 'Hard';
      if (Object.keys(wordPacks).includes(newDifficulty)) {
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

  return (
    <>
      <Card className="w-full max-w-xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Word Weave</CardTitle>
            <div className="flex items-center gap-4 text-lg">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>{score}</span>
                </div>
            </div>
          </div>
          <CardDescription>Create words from the given letters. Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Unscramble the letters to form words.</h3>
              <p className="text-muted-foreground mb-4">Current difficulty: {difficulty}</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">Start Game</Button>
            </div>
          )}
          {gameState === 'play' && (
            <div className="flex flex-col items-center gap-6">
              <div className="flex gap-3">
                {shuffledLetters.map((letter, index) => (
                  <div key={index} className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center text-4xl font-bold text-foreground">
                    {letter}
                  </div>
                ))}
                <Button variant="outline" size="icon" onClick={() => setShuffledLetters(shuffle(shuffledLetters))}>
                    <RotateCcw className="w-6 h-6" />
                </Button>
              </div>
              
              <form onSubmit={handleGuessSubmit} className="flex w-full max-w-sm items-center space-x-2">
                <Input 
                    ref={inputRef}
                    type="text" 
                    placeholder="Enter a word" 
                    value={currentGuess}
                    onChange={(e) => setCurrentGuess(e.target.value)}
                    className="text-center text-lg h-12"
                    autoCapitalize="none"
                    autoCorrect="off"
                />
                <Button type="submit">Submit</Button>
              </form>

              <div className="w-full p-4 bg-background rounded-lg border">
                <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold">Found Words: ({foundWords.length} / {solutions.length})</h4>
                    <Button variant="ghost" size="sm" onClick={finishGame}>Finish</Button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {foundWords.length > 0 ? foundWords.map(word => (
                    <Badge key={word} variant="secondary" className="text-base font-medium">{word}</Badge>
                  )) : <p className="text-sm text-muted-foreground">No words found yet.</p>}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
       <GameResultModal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        result={gameResult}
        gameName="Word Weave"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
