import Link from 'next/link';
import { Flame, Star, BrainCircuit, Calculator, ArrowRight, Workflow, Blocks, MousePointerClick, SpellCheck, Palette, LayoutGrid, Puzzle, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import PersonalizedSuggestions from '@/components/personalized-suggestions';

const games = [
  {
    name: 'Memory Grid',
    description: 'Memorize tiles and recall them.',
    icon: BrainCircuit,
    href: '/games/memory-grid',
    category: 'Memory',
  },
  {
    name: 'Quick Math',
    description: 'Solve math problems under pressure.',
    icon: Calculator,
    href: '/games/quick-math',
    category: 'Problem-Solving',
  },
  {
    name: 'Pattern Flow',
    description: 'Recreate a sequence of lights.',
    icon: Workflow,
    href: '/games/pattern-flow',
    category: 'Memory',
  },
  {
    name: 'Logic Blocks',
    description: 'Fit blocks into a grid.',
    icon: Blocks,
    href: '/games/logic-blocks',
    category: 'Spatial Reasoning',
  },
  {
    name: 'Focus Tap',
    description: 'Tap on a specific shape.',
    icon: MousePointerClick,
    href: '/games/focus-tap',
    category: 'Attention',
  },
  {
    name: 'Word Weave',
    description: 'Create words from letters.',
    icon: SpellCheck,
    href: '/games/word-weave',
    category: 'Verbal',
  },
  {
    name: 'Color Match',
    description: 'Match colors against the clock.',
    icon: Palette,
    href: '/games/color-match',
    category: 'Attention',
  },
  {
    name: 'Sudoku',
    description: 'Classic number puzzle.',
    icon: LayoutGrid,
    href: '/games/sudoku',
    category: 'Logic',
  },
  {
    name: 'Chess Puzzles',
    description: 'Solve chess puzzles.',
    icon: Puzzle,
    href: '/games/chess-puzzles',
    category: 'Strategy',
  },
  {
    name: 'Rhythm Master',
    description: 'Follow the beat.',
    icon: Music,
    href: '/games/rhythm-master',
    category: 'Attention',
  },
];

export default function DashboardPage() {
  const dailyStreak = 5;
  const brainScore = 85;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Streak</CardTitle>
            <Flame className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyStreak} days</div>
            <p className="text-xs text-muted-foreground">Keep it up to unlock rewards!</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Brain Score</CardTitle>
            <Star className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{brainScore}%</div>
            <p className="text-xs text-muted-foreground">+2% from yesterday</p>
          </CardContent>
        </Card>
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Goal</CardTitle>
            <CardDescription>Complete 3 sessions to maintain your streak.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">1 / 3 sessions</span>
              <Progress value={33} className="flex-1" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-4">Train Your Brain</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {games.map((game) => (
            <Card key={game.name} className="hover:shadow-lg transition-shadow bg-card">
              <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <game.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div className="flex-1">
                  <CardTitle>{game.name}</CardTitle>
                  <CardDescription>{game.description}</CardDescription>
                </div>
              </CardHeader>
              <CardFooter className="flex justify-between items-center">
                <Badge variant="secondary">{game.category}</Badge>
                <Button asChild size="sm" variant="ghost">
                  <Link href={game.href}>
                    Play Now <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
      
      <PersonalizedSuggestions />

    </div>
  );
}
