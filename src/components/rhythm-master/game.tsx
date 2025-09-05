'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, Brain, Music, Play, Pause } from 'lucide-react';
import GameResultModal from '@/components/game-result-modal';
import { adjustDifficulty, type AdjustDifficultyOutput } from '@/ai/flows/adaptive-difficulty-scaling';
import { toast } from '@/hooks/use-toast';
import { Howl } from 'howler';

type GameState = 'start' | 'play' | 'paused' | 'result';
type Note = { id: number; lane: number; time: number; y: number; missed: boolean };

const difficultySettings = {
  Easy: { lanes: 3, speed: 2, density: 0.8 },
  Medium: { lanes: 4, speed: 3, density: 0.6 },
  Hard: { lanes: 5, speed: 4, density: 0.4 },
};

const laneKeys = ['D', 'F', 'J', 'K', 'L'];

export default function RhythmMasterGame() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [notes, setNotes] = useState<Note[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hits, setHits] = useState({ perfect: 0, good: 0, miss: 0 });
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResult, setGameResult] = useState({ score: 0, accuracy: 0, improvementTips: '' });
  
  const gameLoopRef = useRef<number>();
  const lastNoteTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const audioContextStarted = useRef(false);

  const { lanes, speed, density } = useMemo(() => difficultySettings[difficulty], [difficulty]);

  const hitSound = useMemo(() => new Howl({ src: ['/sounds/hit.wav'], volume: 0.5 }), []);
  const missSound = useMemo(() => new Howl({ src: ['/sounds/miss.wav'], volume: 0.3 }), []);
  
  const setupGame = useCallback(() => {
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setHits({ perfect: 0, good: 0, miss: 0 });
    setNotes([]);
    lastNoteTimeRef.current = 0;
  }, []);

  const startGame = useCallback(() => {
    // Howler requires audio to be unlocked by a user gesture
    if (!audioContextStarted.current) {
        Howler.ctx.resume();
        audioContextStarted.current = true;
    }
    setupGame();
    setGameState('play');
    startTimeRef.current = performance.now();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [setupGame]);

  const gameLoop = useCallback((timestamp: number) => {
    if (gameState !== 'play' || !gameAreaRef.current) return;

    const elapsed = (timestamp - startTimeRef.current) / 1000;
    const gameHeight = gameAreaRef.current.offsetHeight;

    // Generate new notes
    if (elapsed > lastNoteTimeRef.current + density) {
      const newNote: Note = {
        id: timestamp,
        lane: Math.floor(Math.random() * lanes),
        time: elapsed,
        y: 0,
        missed: false,
      };
      setNotes(prev => [...prev, newNote]);
      lastNoteTimeRef.current = elapsed;
    }

    // Update note positions and check for misses
    setNotes(prev =>
      prev.map(note => {
        const noteAge = elapsed - note.time;
        const newY = noteAge * 100 * speed;
        if (newY > gameHeight && !note.missed) {
          handleMiss();
          return { ...note, y: newY, missed: true };
        }
        return { ...note, y: newY };
      }).filter(note => note.y < gameHeight + 100) // Remove notes that are well off-screen
    );
    
     if (elapsed > 60) { // 60 second game length
      finishGame();
      return;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, lanes, speed, density]);
  
  const handleMiss = () => {
    setHits(h => ({ ...h, miss: h.miss + 1 }));
    setCombo(0);
    missSound.play();
  };
  
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'play' || !gameAreaRef.current) return;
    const key = e.key.toUpperCase();
    const laneIndex = laneKeys.slice(0, lanes).indexOf(key);

    if (laneIndex !== -1) {
      const gameHeight = gameAreaRef.current.offsetHeight;
      const hitLineY = gameHeight * 0.9;
      
      const targetNote = notes
        .filter(n => n.lane === laneIndex && !n.missed)
        .sort((a, b) => Math.abs(a.y - hitLineY) - Math.abs(b.y - hitLineY))[0];

      if (targetNote) {
        const distance = Math.abs(targetNote.y - hitLineY);
        
        if (distance < 100) { // Hit window
          hitSound.play();
          let hitType: 'perfect' | 'good' = 'good';
          if (distance < 30) {
             hitType = 'perfect';
             setScore(s => s + 100);
          } else {
             setScore(s => s + 50);
          }
          setHits(h => ({ ...h, [hitType]: h[hitType] + 1 }));
          setCombo(c => {
            const newCombo = c + 1;
            if(newCombo > maxCombo) setMaxCombo(newCombo);
            return newCombo;
          });
          setNotes(prev => prev.filter(n => n.id !== targetNote.id));
        }
      }
    }
  }, [gameState, notes, lanes, maxCombo]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const finishGame = async () => {
    cancelAnimationFrame(gameLoopRef.current!);
    setGameState('result');
    const totalNotes = hits.perfect + hits.good + hits.miss;
    const accuracy = totalNotes > 0 ? ((hits.perfect + hits.good) / totalNotes) * 100 : 0;

    const result = {
      score,
      accuracy,
      improvementTips: `Practice focusing on the target line. Your max combo was ${maxCombo}.`,
    };
    setGameResult(result);
    setShowResultModal(true);

    try {
        const difficultyResponse = await adjustDifficulty({
            gameName: 'Rhythm Master',
            userPerformance: score,
            currentDifficulty: difficulty,
        });
        toast({
            title: "Difficulty Adjusted",
            description: `Next game at ${difficultyResponse.newDifficulty} level.`,
        });
        const newDifficulty = difficultyResponse.newDifficulty as 'Easy' | 'Medium' | 'Hard';
        if (Object.keys(difficultySettings).includes(newDifficulty)) {
            setDifficulty(newDifficulty);
        }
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
      <Card className="w-full max-w-lg md:max-w-xl lg:max-w-2xl text-center">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Rhythm Master</CardTitle>
          <CardDescription>Hit the notes as they reach the line! Difficulty: {difficulty}</CardDescription>
        </CardHeader>
        <CardContent>
          {gameState === 'start' && (
            <div className="p-8">
              <Music className="w-16 h-16 mx-auto text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Feel the beat!</h3>
              <p className="text-muted-foreground mb-4">Press the keys (D, F, J, K, L) in time with the music.</p>
              <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">
                <Play className="mr-2" /> Start Game
              </Button>
            </div>
          )}
          {(gameState === 'play' || gameState === 'paused') && (
            <div className="space-y-4">
                 <div className="flex justify-around items-center p-2 bg-muted rounded-lg">
                    <div>Score: <span className="font-bold">{score}</span></div>
                    <div>Combo: <span className="font-bold">{combo}</span></div>
                </div>
                <div ref={gameAreaRef} className="relative w-full h-[60vh] bg-background border-2 border-primary rounded-lg overflow-hidden">
                    {/* Notes */}
                    {notes.map(note => (
                        <div key={note.id} 
                             className="absolute w-1/5 h-6 bg-accent rounded-md"
                             style={{ 
                                left: `${(note.lane / lanes) * 100}%`,
                                top: `${note.y}px`,
                                width: `${100 / lanes}%`
                             }} />
                    ))}
                    {/* Target Line */}
                    <div className="absolute bottom-[10%] w-full h-1 bg-primary/50" />
                     {/* Lane Separators & Keys */}
                    <div className="absolute bottom-0 w-full flex h-[10%]">
                    {Array.from({length: lanes}).map((_, i) => (
                        <div key={i} className="flex-1 border-r border-primary/20 last:border-r-0 flex items-center justify-center text-2xl font-bold text-muted-foreground">
                            {laneKeys[i]}
                        </div>
                    ))}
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
        gameName="Rhythm Master"
        onPlayAgain={onPlayAgain}
      />
    </>
  );
}
