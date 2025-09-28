import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { PersonalTodo } from "@shared/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
export function PersonalTodosPage() {
  const [newTask, setNewTask] = useState("");
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["personal-todos"],
    queryFn: () => api<{ items: PersonalTodo[] }>("/api/personal-todos"),
  });
  const todos = data?.items.sort((a, b) => b.createdAt - a.createdAt) ?? [];
  const createMutation = useMutation({
    mutationFn: (task: string) => api<PersonalTodo>("/api/personal-todos", { method: "POST", body: JSON.stringify({ task, completed: false }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal-todos"] });
      setNewTask("");
    },
    onError: (error: Error) => toast.error(`Failed to add task: ${error.message}`),
  });
  const updateMutation = useMutation({
    mutationFn: (todo: PersonalTodo) => api<PersonalTodo>(`/api/personal-todos/${todo.id}`, { method: "PUT", body: JSON.stringify({ completed: !todo.completed }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal-todos"] });
    },
    onError: (error: Error) => toast.error(`Failed to update task: ${error.message}`),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/personal-todos/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Task deleted!");
      queryClient.invalidateQueries({ queryKey: ["personal-todos"] });
    },
    onError: (error: Error) => toast.error(`Failed to delete task: ${error.message}`),
  });
  const handleAddTask = () => {
    if (newTask.trim()) {
      createMutation.mutate(newTask.trim());
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Personal Todos"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Personal Todos" }]}
      />
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>My Tasks</CardTitle>
          <CardDescription>A private space for your personal tasks and reminders.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Input
              placeholder="Add a new task..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
              disabled={createMutation.isPending}
            />
            <Button onClick={handleAddTask} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Adding..." : <><Plus className="h-4 w-4 mr-2" /> Add</>}
            </Button>
          </div>
          <div className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                  <Skeleton className="h-5 w-5 rounded" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-8 w-8" />
                </div>
              ))
            ) : todos.length > 0 ? (
              todos.map(todo => (
                <div key={todo.id} className="flex items-center gap-3 p-3 rounded-md transition-colors hover:bg-accent">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => updateMutation.mutate(todo)}
                    disabled={updateMutation.isPending && updateMutation.variables?.id === todo.id}
                  />
                  <span className={cn("flex-1", todo.completed && "line-through text-muted-foreground")}>{todo.task}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteMutation.mutate(todo.id)}
                    disabled={deleteMutation.isPending && deleteMutation.variables === todo.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                You're all caught up!
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}