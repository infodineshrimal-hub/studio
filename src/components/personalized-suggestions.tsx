'use client';

import { useState, useEffect } from 'react';
import { suggestGames, type SuggestGamesInput } from '@/ai/flows/personalized-game-suggestions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Lightbulb, Gamepad2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

const gameLinks: Record<string, string> = {
  'Memory Grid': '/games/memory-grid',
  'Quick Math': '/games/quick-math',
  'Pattern Flow': '/games/pattern-flow',
  'Logic Blocks': '/games/logic-blocks',
  'Focus Tap': '/games/focus-tap',
  'Word Weave': '/games/word-weave',
  'Color Match': '/games/color-match',
  'Sudoku': '/games/sudoku',
  'Chess Puzzles': '/games/chess-puzzles',
  'Rhythm Master': '/games/rhythm-master',
};

export default function PersonalizedSuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSuggestions() {
      // In a real app, this data would come from the user's actual performance history.
      const userPerformance: SuggestGamesInput = {
        gamePerformanceData: {
          "Memory Grid": 65,
          "Pattern Flow": 78,
          "Quick Math": 52,
          "Logic Blocks": 85,
          "Focus Tap": 70,
          "Word Weave": 60,
        },
        numberOfSuggestions: 3,
      };

      try {
        const result = await suggestGames(userPerformance);
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error('Failed to get game suggestions:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchSuggestions();
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-primary" />
          <CardTitle>Personalized Training</CardTitle>
        </div>
        <CardDescription>AI-powered suggestions to target your weak areas.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Analyzing your performance...</span>
          </div>
        ) : suggestions.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((gameName) => (
              <div key={gameName} className="p-4 bg-background rounded-lg border flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <Gamepad2 className="h-5 w-5 text-muted-foreground" />
                   <span className="font-medium">{gameName}</span>
                </div>
                {gameLinks[gameName] ? (
                  <Button asChild variant="secondary" size="sm">
                    <Link href={gameLinks[gameName]}>Play</Link>
                  </Button>
                ) : <Badge variant="outline">Coming Soon</Badge>}
              </div>
            ))}
          </div>
        ) : (
          <p>No suggestions available at this moment. Play more games to get personalized recommendations!</p>
        )}
      </CardContent>
    </Card>
  );
}
