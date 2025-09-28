import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { WorkProgress, Site } from "@shared/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, CalendarIcon } from "lucide-react";
const workProgressSchema = z.object({
  siteId: z.string().min(1, "A site must be selected"),
  update: z.string().min(1, "Progress update is required"),
  date: z.date(),
  percentageComplete: z.coerce.number().min(0).max(100, "Percentage must be between 0 and 100"),
});
type WorkProgressFormData = z.infer<typeof workProgressSchema>;
export function WorkProgressPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProgress, setEditingProgress] = useState<WorkProgress | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [progressToDelete, setProgressToDelete] = useState<WorkProgress | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<WorkProgressFormData>({
    resolver: zodResolver(workProgressSchema),
    defaultValues: { siteId: "", update: "", percentageComplete: 0, date: new Date() },
  });
  const { data: sitesData, isLoading: isLoadingSites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api<{ items: Site[] }>("/api/sites"),
  });
  const sites = sitesData?.items ?? [];
  const { data, isLoading } = useQuery({
    queryKey: ["work-progress"],
    queryFn: () => api<{ items: WorkProgress[] }>("/api/work-progress"),
  });
  const workProgresses = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["work-progress"] });
      setDialogOpen(false);
      setEditingProgress(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
  };
  const createMutation = useMutation({
    mutationFn: (newProgress: Omit<WorkProgress, 'id' | 'createdAt'>) => api<WorkProgress>("/api/work-progress", { method: "POST", body: JSON.stringify(newProgress) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Work progress added successfully!");
      mutationOptions.onSuccess();
    },
  });
  const updateMutation = useMutation({
    mutationFn: (updatedProgress: Partial<Omit<WorkProgress, 'id' | 'createdAt'>>) => api<WorkProgress>(`/api/work-progress/${editingProgress?.id}`, { method: "PUT", body: JSON.stringify(updatedProgress) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Work progress updated successfully!");
      mutationOptions.onSuccess();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/work-progress/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Work progress deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["work-progress"] });
      setDeleteConfirmOpen(false);
      setProgressToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const handleAdd = () => {
    form.reset({ siteId: "", update: "", percentageComplete: 0, date: new Date() });
    setEditingProgress(null);
    setDialogOpen(true);
  };
  const handleEdit = (progress: WorkProgress) => {
    setEditingProgress(progress);
    form.reset({ ...progress, date: new Date(progress.date) });
    setDialogOpen(true);
  };
  const handleDelete = (progress: WorkProgress) => {
    setProgressToDelete(progress);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: WorkProgressFormData) => {
    const submissionData = { ...values, date: values.date.getTime() };
    if (editingProgress) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
  };
  const getSiteName = (siteId: string) => sites.find(s => s.id === siteId)?.name || 'Unknown Site';
  return (
    <div className="animate-fade-in">
      <PageHeader title="Work Progress" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Work Progress" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Progress</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Manage Work Progress</CardTitle>
          <CardDescription>A log of all work progress updates for your sites.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Update</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Completion (%)</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : workProgresses.length > 0 ? (
                workProgresses.map((progress) => (
                  <TableRow key={progress.id}>
                    <TableCell className="font-medium">{getSiteName(progress.siteId)}</TableCell>
                    <TableCell className="max-w-sm truncate">{progress.update}</TableCell>
                    <TableCell>{format(new Date(progress.date), "PPP")}</TableCell>
                    <TableCell className="text-right">{progress.percentageComplete}%</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(progress)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(progress)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">No progress updates found. Add one to get started!</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingProgress ? "Edit Progress" : "Add Progress"}</DialogTitle>
            <DialogDescription>
              {editingProgress ? "Update the details of the existing progress entry." : "Fill in the details for the new progress entry."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="siteId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Site</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingSites}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a site" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {sites.map(site => <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="update" render={({ field }) => (
                <FormItem><FormLabel>Update Description</FormLabel><FormControl><Textarea placeholder="Describe the progress made..." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="percentageComplete" render={({ field }) => (
                <FormItem><FormLabel>Percentage Complete (%)</FormLabel><FormControl><Input type="number" min="0" max="100" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={() => progressToDelete && deleteMutation.mutate(progressToDelete.id)}
        isPending={deleteMutation.isPending}
        itemName={`progress update for "${progressToDelete ? getSiteName(progressToDelete.siteId) : ''}"`}
      />
    </div>
  );
}