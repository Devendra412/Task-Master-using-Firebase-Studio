"use client";

import { useState, useEffect, useCallback } from 'react';
import { PlusCircle, Bot, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"
import Image from 'next/image';

import PinballHeader from '@/components/pinball-header';
import TaskCard from '@/components/task-card';
import FocusTaskCard from '@/components/focus-task-card';
import TaskDialog from '@/components/task-dialog';
import type { Task } from '@/lib/types';
import { getMotivationalQuote } from '@/ai/flows/motivational-quotes';


const XP_PER_TASK = 25;
const XP_TO_LEVEL_UP = 100;
const RIVAL_XP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour
const RIVAL_XP_PER_INTERVAL = 10;


export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userXp, setUserXp] = useState(0);
  const [rivalXp, setRivalXp] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'todo' | 'focus'>('todo');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [nextRivalPointTime, setNextRivalPointTime] = useState<number | null>(null);
  const [rivalTimeLeft, setRivalTimeLeft] = useState('');


  const { toast } = useToast();

  const showMotivationalQuote = useCallback(async (taskCompleted: boolean, rivalAiPoints: number) => {
    try {
      const { quote } = await getMotivationalQuote({ taskCompleted, rivalAiPoints });
      toast({
        title: taskCompleted ? "Way to go!" : "Rival AI scores!",
        description: quote,
        duration: 5000,
      });
    } catch (error) {
      console.error("Failed to get motivational quote:", error);
    }
  }, [toast]);

  // Load state from localStorage
  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('pinballTasks');
      const savedUserXp = localStorage.getItem('pinballUserXp');
      const savedRivalXp = localStorage.getItem('pinballRivalXp');
      const savedNextRivalPointTime = localStorage.getItem('pinballNextRivalPointTime');


      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          deadline: task.deadline ? new Date(task.deadline) : undefined,
          createdAt: new Date(task.createdAt),
        }));
        setTasks(parsedTasks);
      }
      if (savedUserXp) {
        setUserXp(JSON.parse(savedUserXp));
      }
      if (savedRivalXp) {
        setRivalXp(JSON.parse(savedRivalXp));
      }
      if (savedNextRivalPointTime) {
        setNextRivalPointTime(JSON.parse(savedNextRivalPointTime));
      } else {
        setNextRivalPointTime(Date.now() + RIVAL_XP_INTERVAL_MS);
      }
    } catch (error) {
      console.error("Failed to load from localStorage", error);
    }
  }, []);

  // Save state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pinballTasks', JSON.stringify(tasks));
      localStorage.setItem('pinballUserXp', JSON.stringify(userXp));
      localStorage.setItem('pinballRivalXp', JSON.stringify(rivalXp));
      if (nextRivalPointTime) {
        localStorage.setItem('pinballNextRivalPointTime', JSON.stringify(nextRivalPointTime));
      }
    } catch (error) {
      console.error("Failed to save to localStorage", error);
    }
  }, [tasks, userXp, rivalXp, nextRivalPointTime]);
  
  const handleFailTask = useCallback((taskId: string) => {
    setTasks(prevTasks =>
      prevTasks.map(t =>
        t.id === taskId ? { ...t, status: 'failed' } : t
      )
    );
    const newRivalXp = rivalXp + XP_PER_TASK;
    setRivalXp(newRivalXp);
    showMotivationalQuote(false, newRivalXp);
  }, [rivalXp, showMotivationalQuote]);

  // Check for failed tasks
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      tasks.forEach(task => {
        if (task.type === 'todo' && task.status === 'pending' && task.deadline && now > task.deadline) {
          handleFailTask(task.id);
        }
      });
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [tasks, handleFailTask]);

  // Rival AI passive point gain timer
  useEffect(() => {
    const rivalTimer = setInterval(() => {
      if (!nextRivalPointTime) return;
      const now = Date.now();
      if (now >= nextRivalPointTime) {
        const newRivalXp = rivalXp + RIVAL_XP_PER_INTERVAL;
        setRivalXp(newRivalXp);
        setNextRivalPointTime(now + RIVAL_XP_INTERVAL_MS);
        showMotivationalQuote(false, newRivalXp);
      } else {
        const timeLeftMs = nextRivalPointTime - now;
        const hours = Math.floor(timeLeftMs / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeftMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeLeftMs % (1000 * 60)) / 1000);
        
        let timeLeftString = '';
        if (hours > 0) {
          timeLeftString += `${hours}h `;
        }
        timeLeftString += `${minutes}m ${seconds.toString().padStart(2, '0')}s`;

        setRivalTimeLeft(timeLeftString);
      }
    }, 1000);

    return () => clearInterval(rivalTimer);
  }, [nextRivalPointTime, rivalXp, showMotivationalQuote]);

  const handleOpenDialog = (task: Task | null = null, type: 'todo' | 'focus' = 'todo') => {
    setEditingTask(task);
    setDialogType(type);
    setIsDialogOpen(true);
  };

  const handleTaskSubmit = (data: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
    if (editingTask) {
      // Update task
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...editingTask, ...data } : t));
    } else {
      // Add new task
      const newTask: Task = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        status: data.type === 'todo' ? 'pending' : 'inprogress',
      };
      setTasks([newTask, ...tasks]);
    }
    setIsDialogOpen(false);
    setEditingTask(null);
  };

  const handleCompleteTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !(task.status === 'pending' || task.status === 'inprogress')) return;

    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: 'completed' } : t));
    const newUserXp = userXp + XP_PER_TASK;
    setUserXp(newUserXp);
    showMotivationalQuote(true, rivalXp);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const todoTasks = tasks.filter(t => t.type === 'todo');
  const focusTasks = tasks.filter(t => t.type === 'focus');

  const pendingTasks = todoTasks.filter(t => t.status === 'pending');
  const completedTasks = todoTasks.filter(t => t.status === 'completed');
  const failedTasks = todoTasks.filter(t => t.status === 'failed');

  const inprogressFocusTasks = focusTasks.filter(t => t.status === 'inprogress');
  const completedFocusTasks = focusTasks.filter(t => t.status === 'completed');


  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        <PinballHeader userXp={userXp} rivalXp={rivalXp} xpToLevelUp={XP_TO_LEVEL_UP} />
        
        <main className="mt-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold tracking-tighter text-primary-foreground drop-shadow-[0_0_8px_hsl(var(--primary))]">
              Active Tasks
            </h2>
            <Button onClick={() => handleOpenDialog(null, 'todo')} className="shadow-lg shadow-primary/30 transition-transform transform hover:scale-105">
              <PlusCircle className="mr-2 h-5 w-5" />
              New Task
            </Button>
          </div>

          <div className="grid gap-6">
            {pendingTasks.length > 0 ? (
              pendingTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task}
                  onComplete={() => handleCompleteTask(task.id)}
                  onDelete={() => handleDeleteTask(task.id)}
                  onEdit={() => handleOpenDialog(task, 'todo')}
                />
              ))
            ) : (
              <Card className="bg-card/80 backdrop-blur-sm border-dashed border-2 border-muted-foreground/30 overflow-hidden">
                <CardContent className="p-10 flex flex-col items-center justify-center text-center relative">
                  <Image src="https://placehold.co/400x200.png" alt="Pinball Machine" data-ai-hint="pinball machine" width={400} height={200} className="absolute inset-0 w-full h-full object-cover opacity-10" />
                  <div className="relative z-10">
                    <p className="text-muted-foreground font-medium text-lg">No active tasks.</p>
                    <p className="text-muted-foreground/70 mt-1">Click "New Task" to get started!</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
           <div className="mt-12">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold tracking-tighter text-accent-foreground drop-shadow-[0_0_8px_hsl(var(--accent))]">
                Focus Timers
                </h2>
                <Button onClick={() => handleOpenDialog(null, 'focus')} variant="outline" className="shadow-lg shadow-accent/30 transition-transform transform hover:scale-105 border-accent text-accent hover:bg-accent/10">
                    <Zap className="mr-2 h-5 w-5" />
                    New Focus Timer
                </Button>
            </div>
             <div className="grid gap-6">
              {inprogressFocusTasks.length > 0 ? (
                inprogressFocusTasks.map(task => (
                  <FocusTaskCard 
                    key={task.id} 
                    task={task}
                    onComplete={() => handleCompleteTask(task.id)}
                    onDelete={() => handleDeleteTask(task.id)}
                  />
                ))
              ) : (
                <Card className="bg-card/80 backdrop-blur-sm border-dashed border-2 border-muted-foreground/30 overflow-hidden">
                <CardContent className="p-10 flex flex-col items-center justify-center text-center relative">
                  <Image src="https://placehold.co/400x200.png" alt="Pinball Flipper" data-ai-hint="pinball flipper" width={400} height={200} className="absolute inset-0 w-full h-full object-cover opacity-10" />
                  <div className="relative z-10">
                    <p className="text-muted-foreground font-medium text-lg">No active focus timers.</p>
                    <p className="text-muted-foreground/70 mt-1">Click "New Focus Timer" to start tracking your time!</p>
                  </div>
                  </CardContent>
                </Card>
              )}
            </div>
           </div>

          {(completedTasks.length > 0) && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold tracking-tighter text-green-500/80 mb-6">
                Completed
              </h2>
              <div className="grid gap-4">
              {completedTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task}
                  onComplete={() => {}}
                  onDelete={() => handleDeleteTask(task.id)}
                  onEdit={() => handleOpenDialog(task)}
                />
              ))}
              </div>
            </div>
          )}

           {(completedFocusTasks.length > 0) && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold tracking-tighter text-green-500/80 mb-6">
                Completed Focus Sessions
              </h2>
              <div className="grid gap-4">
              {completedFocusTasks.map(task => (
                <FocusTaskCard 
                  key={task.id} 
                  task={task}
                  onComplete={() => {}}
                  onDelete={() => handleDeleteTask(task.id)}
                />
              ))}
              </div>
            </div>
          )}

          {failedTasks.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold tracking-tighter text-destructive/80 mb-6">
                Failed
              </h2>
              <div className="grid gap-4">
              {failedTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task}
                  onComplete={() => {}}
                  onDelete={() => handleDeleteTask(task.id)}
                  onEdit={() => handleOpenDialog(task)}
                />
              ))}
              </div>
            </div>
          )}

        </main>
      </div>

       <footer className="w-full max-w-4xl mx-auto mt-12">
        <Card className="bg-card/50 backdrop-blur-sm border-destructive/20 shadow-lg shadow-destructive/10">
          <CardContent className="p-3 flex items-center justify-center gap-4 flex-wrap">
            <Bot className="w-6 h-6 text-destructive animate-pulse" />
            <p className="text-sm font-medium text-destructive-foreground">
              Hurry Up! Rival AI gains <span className="font-bold">{RIVAL_XP_PER_INTERVAL} XP</span> in:
            </p>
            <p className="text-sm font-mono font-bold text-destructive-foreground bg-destructive/30 px-2 py-1 rounded-md">
              {rivalTimeLeft}
            </p>
          </CardContent>
        </Card>
      </footer>

      <TaskDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        onSubmit={handleTaskSubmit}
        taskToEdit={editingTask}
        type={dialogType}
      />
    </div>
  );
}
