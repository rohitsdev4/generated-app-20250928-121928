import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Habit } from "@shared/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { startOfWeek, addDays, format, isSameDay } from 'date-fns';
import { PlusCircle, Flame, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
const habitSchema = z.object({
  name: z.string().min(1, "Habit name is required"),
  goal: z.string().min(1, "Goal is required")
});
type HabitFormData = z.infer<typeof habitSchema>;
const weekStartsOn = 1;
const today = new Date();
const weekStart = startOfWeek(today, { weekStartsOn });
const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
export function HabitTrackerPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<HabitFormData>({
    resolver: zodResolver(habitSchema),
    defaultValues: { name: "", goal: "Daily" }
  });
  const { data, isLoading } = useQuery({
    queryKey: ["habits"],
    queryFn: () => api<{items: Habit[];}>("/api/habits")
  });
  const habits = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setDialogOpen(false);
      setEditingHabit(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message)
  };
  const createMutation = useMutation({
    mutationFn: (newHabit: HabitFormData) => api<Habit>("/api/habits", { method: "POST", body: JSON.stringify(newHabit) }),
    ...mutationOptions,
    onSuccess: () => {toast.success("Habit created successfully!");mutationOptions.onSuccess();}
  });
  const updateMutation = useMutation({
    mutationFn: (updatedHabit: Partial<HabitFormData>) => api<Habit>(`/api/habits/${editingHabit?.id}`, { method: "PUT", body: JSON.stringify(updatedHabit) }),
    ...mutationOptions,
    onSuccess: () => {toast.success("Habit updated successfully!");mutationOptions.onSuccess();}
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/habits/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Habit deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      setDeleteConfirmOpen(false);
      setHabitToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message)
  });
  const toggleCompletionMutation = useMutation({
    mutationFn: ({ habit, date }: {habit: Habit;date: Date;}) => {
      const dateString = format(date, 'yyyy-MM-dd');
      const newCompletions = { ...habit.completions, [dateString]: !habit.completions[dateString] };
      return api<Habit>(`/api/habits/${habit.id}`, { method: "PUT", body: JSON.stringify({ completions: newCompletions }) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
    },
    onError: (error: Error) => toast.error(error.message)
  });
  const handleAdd = () => {
    form.reset({ name: "", goal: "Daily" });
    setEditingHabit(null);
    setDialogOpen(true);
  };
  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    form.reset(habit);
    setDialogOpen(true);
  };
  const handleDelete = (habit: Habit) => {
    setHabitToDelete(habit);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: HabitFormData) => {
    if (editingHabit) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader title="Habit Tracker" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Habit Tracker" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Habit</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Weekly Habits</CardTitle>
          <CardDescription>Check off your habits for the week to build your streak.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-[1fr_repeat(7,minmax(0,1fr))] gap-2 text-center font-medium text-sm text-muted-foreground">
            <div className="text-left">Habit</div>
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="flex flex-col items-center">
                <span>{format(day, 'E')}</span>
                <span className="font-normal text-xs">{format(day, 'd')}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : habits.length > 0 ? (
              habits.map((habit) => (
                <div key={habit.id} className="grid grid-cols-[1fr_repeat(7,minmax(0,1fr))] gap-2 items-center">
                  <div className="text-sm font-medium flex items-center justify-between gap-2 group">
                    <div className="flex items-center gap-2">
                      <span>{habit.name}</span>
                      {habit.streak > 0 && (
                        <span className="flex items-center text-xs text-orange-500 gap-1">
                          <Flame className="h-3 w-3" /> {habit.streak}
                        </span>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(habit)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(habit)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {weekDays.map((day) => {
                    const dateString = format(day, 'yyyy-MM-dd');
                    const isCompleted = habit.completions[dateString];
                    return (
                      <TooltipProvider key={day.toISOString()}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => toggleCompletionMutation.mutate({ habit, date: day })}
                              className={cn(
                                "w-10 h-10 rounded-md border transition-all duration-150",
                                isCompleted ? "bg-primary text-primary-foreground" : "bg-muted/50 hover:bg-muted",
                                isSameDay(day, today) && "ring-2 ring-primary/50 ring-offset-2 ring-offset-background"
                              )}
                            />
                          </TooltipTrigger>
                          <TooltipContent><p>{format(day, 'MMMM d, yyyy')}</p></TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })}
                </div>
              ))
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                No habits found. Add one to get started!
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingHabit ? "Edit Habit" : "Add Habit"}</DialogTitle>
            <DialogDescription>{editingHabit ? "Update the details of your habit." : "Fill in the details for a new habit."}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => <FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="e.g., Morning Workout" {...field} /></FormControl><FormMessage /></FormItem>} />
              <FormField control={form.control} name="goal" render={({ field }) => <FormItem><FormLabel>Goal</FormLabel><FormControl><Input placeholder="e.g., Daily, 3 times a week" {...field} /></FormControl><FormMessage /></FormItem>} />
              <DialogFooter><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen} onConfirm={() => habitToDelete && deleteMutation.mutate(habitToDelete.id)} isPending={deleteMutation.isPending} itemName={`habit "${habitToDelete?.name}"`} />
    </div>
  );
}