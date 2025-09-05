import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ComingSoonPage() {
  return (
    <Card className="w-full max-w-lg text-center">
      <CardHeader>
        <CardTitle className="text-3xl font-bold">Chess Puzzles</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-lg mb-4">This game is under development.</p>
        <Badge>Coming Soon</Badge>
      </CardContent>
    </Card>
  );
}
