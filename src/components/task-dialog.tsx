"use client"

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface TaskDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onSubmit: (data: Omit<Task, 'id' | 'createdAt' | 'status'>) => void;
  taskToEdit: Task | null;
  type: 'todo' | 'focus';
}

const taskFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  deadlineDate: z.date().optional(),
  deadlineTime: z.string().optional(),
}).refine(data => {
    // This custom refinement is to make sure that if one deadline field is filled, the other is too.
    // However, we only care about this for 'todo' tasks.
    if (data.deadlineDate) {
        return !!data.deadlineTime;
    }
    return true;
}, {
    message: "Please enter a valid time in HH:mm format.",
    path: ["deadlineTime"],
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

export default function TaskDialog({ isOpen, setIsOpen, onSubmit, taskToEdit, type }: TaskDialogProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      deadlineTime: '23:59',
    }
  });

  useEffect(() => {
    if (taskToEdit) {
      const deadline = taskToEdit.deadline ? new Date(taskToEdit.deadline) : undefined;
      form.reset({
        title: taskToEdit.title,
        deadlineDate: deadline,
        deadlineTime: deadline ? format(deadline, "HH:mm") : undefined,
      });
    } else {
      if (type === 'todo') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(23, 59, 59, 999);
        form.reset({
          title: '',
          deadlineDate: tomorrow,
          deadlineTime: '23:59',
        });
      } else {
         form.reset({
          title: '',
          deadlineDate: undefined,
          deadlineTime: undefined,
        });
      }
    }
  }, [taskToEdit, form, isOpen, type]);
  
  const handleFormSubmit = (data: TaskFormValues) => {
    let combinedDeadline: Date | undefined = undefined;

    if (type === 'todo' && data.deadlineDate && data.deadlineTime) {
        const [hours, minutes] = data.deadlineTime.split(':').map(Number);
        combinedDeadline = new Date(data.deadlineDate);
        combinedDeadline.setHours(hours, minutes, 0, 0);
    }
    
    onSubmit({
      title: data.title,
      deadline: combinedDeadline,
      type,
    });
  };

  const isTodo = type === 'todo';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px] bg-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-primary drop-shadow-[0_0_4px_hsl(var(--primary))]">
            {taskToEdit 
                ? `Edit ${isTodo ? 'Task' : 'Focus Timer'}`
                : `Add New ${isTodo ? 'Task' : 'Focus Timer'}`
            }
          </DialogTitle>
          <DialogDescription>
            {taskToEdit 
                ? 'Update the details of your activity.' 
                : isTodo ? 'What mission will you conquer next?' : 'What will you focus on?'
            }
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder={isTodo ? "e.g., Conquer the final boss" : "e.g., Deep work session"} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isTodo && (
                <div className="flex gap-4">
                    <FormField
                    control={form.control}
                    name="deadlineDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col flex-1">
                        <FormLabel>Deadline Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="deadlineTime"
                    render={({ field }) => (
                        <FormItem className="flex flex-col w-28">
                        <FormLabel>Time</FormLabel>
                        <FormControl>
                            <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            )}
             <DialogFooter className="pt-4">
              <Button type="submit" className="w-full shadow-lg shadow-primary/30">
                {taskToEdit ? 'Save Changes' : (isTodo ? 'Add Task' : 'Start Timer')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
