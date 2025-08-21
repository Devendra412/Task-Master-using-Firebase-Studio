"use client";

import { useState, useEffect } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';
import { CheckCircle, Trash2, Check, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface FocusTaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id:string) => void;
}

const TimeElapsed = ({ from, isRunning }: { from: Date, isRunning: boolean }) => {
    const [elapsed, setElapsed] = useState('');
  
    useEffect(() => {
      const updateElapsed = () => {
        const seconds = Math.floor((new Date().getTime() - from.getTime()) / 1000);
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        setElapsed(`${h}:${m}:${s}`);
      };
  
      let interval: NodeJS.Timeout | null = null;
      if (isRunning) {
        updateElapsed();
        interval = setInterval(updateElapsed, 1000); 
      } else {
        const diff = new Date().getTime() - from.getTime();
        const finalElapsed = formatDistanceToNowStrict(new Date(new Date().getTime() - diff));
        setElapsed(`Completed in about ${finalElapsed}`);
      }
  
      return () => {
        if (interval) clearInterval(interval);
      };
    }, [from, isRunning]);
  
    return <span className="font-mono text-2xl font-bold">{elapsed}</span>;
};


export default function FocusTaskCard({ task, onComplete, onDelete }: FocusTaskCardProps) {
  const isInProgress = task.status === 'inprogress';
  
  const cardStatusStyles = {
    inprogress: 'border-accent hover:border-accent/80',
    completed: 'border-accent/50',
  };

  const StatusIcon = ({ status }: { status: Task['status'] }) => {
    switch(status) {
      case 'completed': return <Check className="w-5 h-5 text-accent" />;
      default: return null;
    }
  }

  return (
    <TooltipProvider>
      <Card className={cn(
        "bg-card/70 backdrop-blur-sm transition-all duration-300 shadow-md",
        cardStatusStyles[task.status as keyof typeof cardStatusStyles],
        !isInProgress && 'opacity-70'
        )}>
        <CardHeader className="flex flex-row items-start justify-between pb-4">
            <div className="flex items-center gap-3">
                <Zap className={cn("w-6 h-6", isInProgress ? "text-accent animate-pulse" : "text-muted-foreground")} />
                <CardTitle className={cn("text-lg font-semibold break-all", !isInProgress && "line-through text-muted-foreground")}>
                    {task.title}
                </CardTitle>
            </div>
           <div className="flex items-center gap-2 -mt-2 -mr-2">
            <Tooltip>
                <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-destructive/20" onClick={() => onDelete(task.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
                </TooltipTrigger>
                <TooltipContent><p>Delete Timer</p></TooltipContent>
            </Tooltip>
           </div>
        </CardHeader>
        <CardContent className="pt-2 pb-4 space-y-2 flex justify-center">
            <TimeElapsed from={new Date(task.createdAt)} isRunning={isInProgress} />
        </CardContent>
        <CardFooter className="bg-muted/30 px-6 py-3 flex items-center justify-end flex-wrap gap-2">
           {isInProgress && (
             <Button size="sm" onClick={() => onComplete(task.id)} className="shadow-lg bg-accent text-accent-foreground hover:bg-accent/90 shadow-accent/20 transition-transform transform hover:scale-105">
               <CheckCircle className="w-4 h-4 mr-2" />
               Complete Session
             </Button>
           )}
           {!isInProgress && (
               <div className="flex items-center gap-2 font-medium text-accent">
                  <StatusIcon status={task.status} />
                  <span>{task.status.charAt(0).toUpperCase() + task.status.slice(1)}</span>
                </div>
           )}
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}

    