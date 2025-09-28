import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { BusinessTodo, BusinessTodoStatus } from "@shared/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { PlusCircle, CalendarIcon, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
const todoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  status: z.enum(["Todo", "In Progress", "Done"]),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.date().optional()
});
type TodoFormData = z.infer<typeof todoSchema>;
const priorityStyles = {
  High: "bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30",
  Medium: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
  Low: "bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30"
};
export function BusinessTodosPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<BusinessTodo | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<BusinessTodo | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<TodoFormData>({
    resolver: zodResolver(todoSchema),
    defaultValues: { title: "", status: "Todo", priority: "Medium" }
  });
  const { data, isLoading } = useQuery({
    queryKey: ["business-todos"],
    queryFn: () => api<{items: BusinessTodo[];}>("/api/business-todos")
  });
  const todos = useMemo(() => data?.items ?? [], [data]);
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business-todos"] });
      setDialogOpen(false);
      setEditingTodo(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message)
  };
  const createMutation = useMutation({
    mutationFn: (newTodo: Omit<BusinessTodo, 'id' | 'createdAt'>) => api<BusinessTodo>("/api/business-todos", { method: "POST", body: JSON.stringify(newTodo) }),
    ...mutationOptions,
    onSuccess: () => {toast.success("Task created successfully!");mutationOptions.onSuccess();}
  });
  const updateMutation = useMutation({
    mutationFn: (updatedTodo: Partial<Omit<BusinessTodo, 'id' | 'createdAt'>>) => api<BusinessTodo>(`/api/business-todos/${editingTodo?.id}`, { method: "PUT", body: JSON.stringify(updatedTodo) }),
    ...mutationOptions,
    onSuccess: () => {toast.success("Task updated successfully!");mutationOptions.onSuccess();}
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/business-todos/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Task deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["business-todos"] });
      setDeleteConfirmOpen(false);
      setTodoToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message)
  });
  const handleAdd = () => {
    form.reset({ title: "", status: "Todo", priority: "Medium", dueDate: undefined });
    setEditingTodo(null);
    setDialogOpen(true);
  };
  const handleEdit = (todo: BusinessTodo) => {
    setEditingTodo(todo);
    form.reset({ ...todo, dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined });
    setDialogOpen(true);
  };
  const handleDelete = (todo: BusinessTodo) => {
    setTodoToDelete(todo);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: TodoFormData) => {
    const submissionData = { ...values, dueDate: values.dueDate?.getTime() };
    if (editingTodo) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
  };
  const statusColumns = useMemo(() => {
    const columns: Record<BusinessTodoStatus, BusinessTodo[]> = { Todo: [], "In Progress": [], Done: [] };
    todos.forEach((todo) => {
      columns[todo.status].push(todo);
    });
    return [
      { title: "Todo" as BusinessTodoStatus, todos: columns.Todo },
      { title: "In Progress" as BusinessTodoStatus, todos: columns["In Progress"] },
      { title: "Done" as BusinessTodoStatus, todos: columns.Done }
    ];
  }, [todos]);
  return (
    <div className="animate-fade-in">
      <PageHeader title="Business Todos" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Business Todos" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Task</span>
        </Button>
      </PageHeader>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {statusColumns.map((col) => (
          <div key={col.title} className="space-y-4">
            <h3 className="text-lg font-semibold tracking-tight font-display">{col.title} ({col.todos.length})</h3>
            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
              ) : col.todos.length > 0 ? (
                col.todos.map((todo) => (
                  <Card key={todo.id} className="hover:shadow-md transition-shadow duration-200 group">
                    <CardContent className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <p className="font-medium leading-none pr-2">{todo.title}</p>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(todo)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(todo)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <Badge variant="outline" className={cn("text-xs", priorityStyles[todo.priority])}>{todo.priority}</Badge>
                        {todo.dueDate && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <CalendarIcon className="h-3 w-3" />
                            {format(new Date(todo.dueDate), "MMM d")}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center text-sm text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                  No tasks in this column.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingTodo ? "Edit Task" : "Add Task"}</DialogTitle>
            <DialogDescription>{editingTodo ? "Update the details of the task." : "Fill in the details for the new task."}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{(["Todo", "In Progress", "Done"] as BusinessTodoStatus[]).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{(["Low", "Medium", "High"] as const).map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="dueDate" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date (Optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen} onConfirm={() => todoToDelete && deleteMutation.mutate(todoToDelete.id)} isPending={deleteMutation.isPending} itemName={`task "${todoToDelete?.title}"`} />
    </div>
  );
}