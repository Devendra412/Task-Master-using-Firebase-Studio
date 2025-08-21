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
}

const taskFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  timeToComplete: z.coerce.number().int().positive("Time must be a positive number."),
  deadlineDate: z.date({
    required_error: "A deadline date is required.",
  }),
  deadlineTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please enter a valid time in HH:mm format."),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

export default function TaskDialog({ isOpen, setIsOpen, onSubmit, taskToEdit }: TaskDialogProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      timeToComplete: 30,
      deadlineTime: '23:59',
    }
  });

  useEffect(() => {
    if (taskToEdit) {
      const deadline = new Date(taskToEdit.deadline);
      form.reset({
        title: taskToEdit.title,
        timeToComplete: taskToEdit.timeToComplete,
        deadlineDate: deadline,
        deadlineTime: format(deadline, "HH:mm"),
      });
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      form.reset({
        title: '',
        timeToComplete: 30,
        deadlineDate: tomorrow,
        deadlineTime: '23:59',
      });
    }
  }, [taskToEdit, form, isOpen]);
  
  const handleFormSubmit = (data: TaskFormValues) => {
    const [hours, minutes] = data.deadlineTime.split(':').map(Number);
    const combinedDeadline = new Date(data.deadlineDate);
    combinedDeadline.setHours(hours, minutes, 0, 0);

    onSubmit({
      title: data.title,
      timeToComplete: data.timeToComplete,
      deadline: combinedDeadline,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px] bg-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-primary drop-shadow-[0_0_4px_hsl(var(--primary))]">
            {taskToEdit ? 'Edit Task' : 'Add New Task'}
          </DialogTitle>
          <DialogDescription>
            {taskToEdit ? 'Update the details of your task.' : 'What mission will you conquer next?'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Conquer the final boss" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="timeToComplete"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time to Complete (minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 60" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
             <DialogFooter className="pt-4">
              <Button type="submit" className="w-full shadow-lg shadow-primary/30">
                {taskToEdit ? 'Save Changes' : 'Add Task'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
