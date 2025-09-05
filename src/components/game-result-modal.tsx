'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Award, BarChart, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

type GameResult = {
  score: number;
  accuracy: number;
  reactionTime?: number; // in seconds
  improvementTips: string;
};

interface GameResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: GameResult;
  gameName: string;
  onPlayAgain: () => void;
}

export default function GameResultModal({ isOpen, onClose, result, gameName, onPlayAgain }: GameResultModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Award className="w-8 h-8 text-primary" />
            <span>{gameName} Complete!</span>
          </DialogTitle>
          <DialogDescription>Great job! Here's how you performed.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
              <BarChart className="w-8 h-8 mb-2 text-primary" />
              <span className="text-sm text-muted-foreground">Score</span>
              <span className="text-2xl font-bold">{result.score}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
              <CheckCircle className="w-8 h-8 mb-2 text-green-500" />
              <span className="text-sm text-muted-foreground">Accuracy</span>
              <span className="text-2xl font-bold">{result.accuracy.toFixed(0)}%</span>
            </div>
          </div>
          {typeof result.reactionTime !== 'undefined' && (
            <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-muted">
              <Clock className="w-8 h-8 mb-2 text-orange-500" />
              <span className="text-sm text-muted-foreground">Average Reaction</span>
              <span className="text-2xl font-bold">{result.reactionTime.toFixed(2)}s</span>
            </div>
          )}
          <div>
            <h4 className="font-semibold mb-2">Improvement Tip:</h4>
            <p className="text-sm text-muted-foreground">{result.improvementTips}</p>
          </div>
        </div>
        <DialogFooter className="sm:justify-between gap-2 flex-col-reverse sm:flex-row">
          <Button variant="outline" asChild>
            <Link href="/">Back to Dashboard</Link>
          </Button>
          <Button onClick={onPlayAgain} className="bg-accent hover:bg-accent/90">Play Again</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
