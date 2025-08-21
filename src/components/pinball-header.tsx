"use client";
import { useState } from 'react';
import { User, Bot } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"

interface PinballHeaderProps {
  userXp: number;
  rivalXp: number;
  xpToLevelUp: number;
}

const XPBar = ({ name, icon: Icon, xp, level, colorClass }: { name: string, icon: React.ElementType, xp: number, level: number, colorClass: string }) => (
  <div className="flex-1">
    <div className="flex justify-between items-center mb-1.5 px-1">
      <div className="flex items-center gap-2">
        <Icon className={`w-5 h-5 ${colorClass}`} style={{ filter: `drop-shadow(0 0 4px currentColor)` }} />
        <span className="font-semibold text-sm text-foreground">{name}</span>
      </div>
      <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded-md text-muted-foreground">LVL {level}</span>
    </div>
    <Progress value={xp} className="h-3 [&>div]:bg-primary" />
    <div className="flex justify-between items-center mt-1 px-1">
        <span className="text-xs text-muted-foreground font-mono">{xp}/{100} XP</span>
    </div>
  </div>
);

export default function PinballHeader({ userXp, rivalXp, xpToLevelUp }: PinballHeaderProps) {
  const { toast } = useToast();
  const [clickCount, setClickCount] = useState(0);

  const handleTitleClick = () => {
    const newClickCount = clickCount + 1;
    setClickCount(newClickCount);
    if (newClickCount === 5) {
      toast({
        title: "MULTI-BALL!!!",
        description: "You've unlocked an achievement! (Just kidding... or are we?)",
      });
      setClickCount(0); // Reset after triggering
    }
  };

  const userLevel = Math.floor(userXp / xpToLevelUp);
  const userXpInLevel = userXp % xpToLevelUp;

  const rivalLevel = Math.floor(rivalXp / xpToLevelUp);
  const rivalXpInLevel = rivalXp % xpToLevelUp;

  return (
    <header className="text-center mb-8">
      <h1 
        className="text-5xl font-bold tracking-tighter text-primary-foreground mb-6 cursor-pointer" 
        style={{ textShadow: '0 0 15px hsl(var(--primary)), 0 0 25px hsl(var(--primary))' }}
        onClick={handleTitleClick}
      >
        Pinball Task Master
      </h1>
      <Card className="bg-card/50 backdrop-blur-sm border-primary/20 shadow-lg shadow-primary/10">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-6">
          <XPBar name="Player" icon={User} xp={userXpInLevel} level={userLevel} colorClass="text-primary" />
          <div className="font-bold text-2xl text-muted-foreground/50">VS</div>
          <XPBar name="Rival AI" icon={Bot} xp={rivalXpInLevel} level={rivalLevel} colorClass="text-destructive" />
        </CardContent>
      </Card>
    </header>
  );
}
