import Link from 'next/link';
import { Flame, Star, BrainCircuit, Calculator, ArrowRight, Workflow, Blocks, MousePointerClick, SpellCheck, Palette, LayoutGrid, Puzzle, Music, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import PersonalizedSuggestions from '@/components/personalized-suggestions';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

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

const groupedGames = games.reduce((acc, game) => {
  if (!acc[game.category]) {
    acc[game.category] = [];
  }
  acc[game.category].push(game);
  return acc;
}, {} as Record<string, typeof games>);


export default function DashboardPage() {
  const dailyStreak = 5;
  const brainScore = 85;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Streak</CardTitle>
            <Flame className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyStreak} days</div>
            <p className="text-xs text-muted-foreground">Keep it up to unlock rewards!</p>
          </CardContent>
        </Card>
        <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Brain Score</CardTitle>
            <Star className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{brainScore}%</div>
            <p className="text-xs text-muted-foreground">+2% from yesterday</p>
          </CardContent>
        </Card>
        <Card className="col-span-1 lg:col-span-2 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Today's Goal</CardTitle>
            <CardDescription>Complete 3 sessions to maintain your streak.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">1 / 3 sessions</span>
              <Progress value={33} className="flex-1 animate-pulse-slow" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-300">
        <PersonalizedSuggestions />
      </div>
      
      <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-400">
        <h2 className="text-2xl font-bold tracking-tight mb-4">Train Your Brain</h2>
        <div className="space-y-6">
          {Object.entries(groupedGames).map(([category, gamesInCategory]) => (
            <div key={category}>
              <h3 className="text-xl font-semibold mb-4">{category}</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {gamesInCategory.map((game) => (
                  <Card key={game.name} className="flex flex-col bg-card overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <CardHeader className="flex-grow">
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <game.icon className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <CardTitle>{game.name}</CardTitle>
                            <CardDescription>{game.description}</CardDescription>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Add to Favorites</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardFooter>
                      <Button asChild className="w-full">
                        <Link href={game.href}>
                          Play Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
