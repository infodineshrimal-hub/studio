import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Manage your account details.</p>
      </header>
      <Card>
        <CardHeader>
            <CardTitle>Your Information</CardTitle>
            <CardDescription>View and edit your personal information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
                <Avatar className="h-24 w-24">
                    <AvatarImage src="https://i.pravatar.cc/100" alt="User Avatar" data-ai-hint="person face" />
                    <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <div>
                    <h2 className="text-2xl font-bold">Alex Johnson</h2>
                    <p className="text-muted-foreground">alex.j@example.com</p>
                </div>
            </div>
             <div className="grid gap-2">
                <div className="font-semibold">Username: <span className="font-normal">alex_j</span></div>
                <div className="font-semibold">Member Since: <span className="font-normal">January 2024</span></div>
             </div>
            <Button>Edit Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
}
