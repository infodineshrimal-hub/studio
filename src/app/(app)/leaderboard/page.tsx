import { Award, Medal, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const leaderboardData = [
  { rank: 1, name: 'Alex Johnson', score: 12500, avatar: 'https://i.pravatar.cc/40?u=a' },
  { rank: 2, name: 'Maria Garcia', score: 11800, avatar: 'https://i.pravatar.cc/40?u=b' },
  { rank: 3, name: 'Chen Wei', score: 11250, avatar: 'https://i.pravatar.cc/40?u=c' },
  { rank: 4, name: 'You', score: 10900, avatar: 'https://i.pravatar.cc/40?u=d' },
  { rank: 5, name: 'Fatima Ahmed', score: 10500, avatar: 'https://i.pravatar.cc/40?u=e' },
  { rank: 6, name: 'John Smith', score: 9800, avatar: 'https://i.pravatar.cc/40?u=f' },
];

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
       <header>
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">See how you stack up against other players.</p>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle>Top Players</CardTitle>
          <CardDescription>Weekly global rankings</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboardData.map((player) => (
                <TableRow key={player.rank} className={player.name === 'You' ? 'bg-primary/10' : ''}>
                  <TableCell className="font-medium text-lg">
                    <div className="flex items-center justify-center w-8 h-8">
                      {player.rank === 1 && <Trophy className="text-yellow-500" />}
                      {player.rank === 2 && <Medal className="text-gray-400" />}
                      {player.rank === 3 && <Award className="text-orange-400" />}
                      {player.rank > 3 && player.rank}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={player.avatar} data-ai-hint="person face" />
                        <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{player.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-bold text-lg">{player.score.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
