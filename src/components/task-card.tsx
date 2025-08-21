"use client";

import { useState, useEffect } from 'react';
import { formatDistanceToNowStrict, isPast } from 'date-fns';
import { CheckCircle, Trash2, Pencil, Clock, Calendar, Check, X, Hourglass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id:string) => void;
  onEdit: (task: Task) => void;
}

const Countdown = ({ to }: { to: Date }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateCountdown = () => {
      if (isPast(to)) {
        setTimeLeft('Overdue');
      } else {
        setTimeLeft(formatDistanceToNowStrict(to, { addSuffix: true }));
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [to]);

  return <span className={cn("font-mono", isPast(to) && "text-destructive")}>{timeLeft}</span>;
};

const TimeElapsed = ({ from }: { from: Date }) => {
    const [elapsed, setElapsed] = useState('');
  
    useEffect(() => {
      const updateElapsed = () => {
        setElapsed(formatDistanceToNowStrict(from));
      };
  
      updateElapsed();
      const interval = setInterval(updateElapsed, 1000); 
  
      return () => clearInterval(interval);
    }, [from]);
  
    return <span className="font-mono">{elapsed} ago</span>;
};


export default function TaskCard({ task, onComplete, onDelete, onEdit }: TaskCardProps) {
  const isPending = task.status === 'pending';
  
  const cardStatusStyles = {
    pending: 'border-primary hover:border-primary/80',
    completed: 'border-primary/50',
    failed: 'border-destructive/50',
  };

  const StatusIcon = ({ status }: { status: Task['status'] }) => {
    switch(status) {
      case 'completed': return <Check className="w-5 h-5 text-primary" />;
      case 'failed': return <X className="w-5 h-5 text-destructive" />;
      default: return null;
    }
  }

  return (
    <TooltipProvider>
      <Card className={cn(
        "bg-card/70 backdrop-blur-sm transition-all duration-300 shadow-md",
        cardStatusStyles[task.status],
        !isPending && 'opacity-70'
        )}>
        <CardHeader className="flex flex-row items-start justify-between pb-2">
          <CardTitle className={cn("text-lg font-semibold break-all", !isPending && "line-through text-muted-foreground")}>
            {task.title}
          </CardTitle>
           <div className="flex items-center gap-2 -mt-2 -mr-2">
            {isPending ? (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-primary/20" onClick={() => onEdit(task)}>
                      <Pencil className="w-4 h-4 text-primary" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p>Edit Task</p></TooltipContent>
                </Tooltip>
                 <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-destructive/20" onClick={() => onDelete(task.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p>Delete Task</p></TooltipContent>
                </Tooltip>
              </>
            ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-8 h-8 hover:bg-destructive/20" onClick={() => onDelete(task.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p>Delete Task</p></TooltipContent>
                </Tooltip>
            )}
           </div>
        </CardHeader>
        <CardContent className="pt-2 pb-4 space-y-2">
          <div className="text-sm text-muted-foreground flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>{new Date(task.deadline).toLocaleDateString()} at {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {isPending && (
            <div className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Hourglass className="w-4 h-4" />
              <span className="font-medium">Time Elapsed:</span>
              <TimeElapsed from={new Date(task.createdAt)} />
            </div>
          )}
        </CardContent>
        <CardFooter className="bg-muted/30 px-6 py-3 flex items-center justify-between flex-wrap gap-2">
           <div className="text-sm text-muted-foreground flex items-center gap-4">
              {isPending ? (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary animate-pulse" />
                  <span className="font-medium">Deadline:</span>
                  <Countdown to={new Date(task.deadline)} />
                </div>
              ) : (
                <div className={cn("flex items-center gap-2 font-medium", task.status === 'completed' && "text-primary", task.status === 'failed' && "text-destructive")}>
                  <StatusIcon status={task.status} />
                  <span>{task.status.charAt(0).toUpperCase() + task.status.slice(1)}</span>
                </div>
              )}
           </div>
           {isPending && (
             <Button size="sm" onClick={() => onComplete(task.id)} className="shadow-lg shadow-primary/20 transition-transform transform hover:scale-105">
               <CheckCircle className="w-4 h-4 mr-2" />
               Complete Task
             </Button>
           )}
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}

    