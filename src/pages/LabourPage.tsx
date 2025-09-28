import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Labour } from "@shared/types";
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
import { PlusCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
const labourSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone number is required"),
  specialization: z.string().min(1, "Specialization is required"),
  dailyRate: z.coerce.number().positive("Daily rate must be a positive number"),
});
type LabourFormData = z.infer<typeof labourSchema>;
export function LabourPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLabour, setEditingLabour] = useState<Labour | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [labourToDelete, setLabourToDelete] = useState<Labour | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<LabourFormData>({
    resolver: zodResolver(labourSchema),
    defaultValues: { name: "", phone: "", specialization: "", dailyRate: 0 },
  });
  const { data, isLoading } = useQuery({
    queryKey: ["labour"],
    queryFn: () => api<{ items: Labour[] }>("/api/labour"),
  });
  const labourers = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["labour"] });
      setDialogOpen(false);
      setEditingLabour(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
  };
  const createMutation = useMutation({
    mutationFn: (newLabour: LabourFormData) => api<Labour>("/api/labour", { method: "POST", body: JSON.stringify(newLabour) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Labourer added successfully!");
      mutationOptions.onSuccess();
    },
  });
  const updateMutation = useMutation({
    mutationFn: (updatedLabour: Partial<LabourFormData>) => api<Labour>(`/api/labour/${editingLabour?.id}`, { method: "PUT", body: JSON.stringify(updatedLabour) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Labourer updated successfully!");
      mutationOptions.onSuccess();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/labour/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Labourer deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["labour"] });
      setDeleteConfirmOpen(false);
      setLabourToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const handleAdd = () => {
    form.reset({ name: "", phone: "", specialization: "", dailyRate: 0 });
    setEditingLabour(null);
    setDialogOpen(true);
  };
  const handleEdit = (labour: Labour) => {
    setEditingLabour(labour);
    form.reset(labour);
    setDialogOpen(true);
  };
  const handleDelete = (labour: Labour) => {
    setLabourToDelete(labour);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: LabourFormData) => {
    if (editingLabour) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader title="Labour" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Labour" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Labourer</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Manage Labour</CardTitle>
          <CardDescription>A list of all laborers and their details.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Daily Rate</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : labourers.length > 0 ? (
                labourers.map((labour) => (
                  <TableRow key={labour.id}>
                    <TableCell className="font-medium">{labour.name}</TableCell>
                    <TableCell>{labour.specialization}</TableCell>
                    <TableCell>{labour.phone}</TableCell>
                    <TableCell className="text-right">${labour.dailyRate.toFixed(2)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(labour)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(labour)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">No laborers found. Add one to get started!</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingLabour ? "Edit Labourer" : "Add Labourer"}</DialogTitle>
            <DialogDescription>
              {editingLabour ? "Update the details of the existing labourer." : "Fill in the details for the new labourer."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="specialization" render={({ field }) => (
                <FormItem><FormLabel>Specialization</FormLabel><FormControl><Input placeholder="e.g., Mason, Electrician" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="dailyRate" render={({ field }) => (
                <FormItem><FormLabel>Daily Rate ($)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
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
        onConfirm={() => labourToDelete && deleteMutation.mutate(labourToDelete.id)}
        isPending={deleteMutation.isPending}
        itemName={`labourer "${labourToDelete?.name}"`}
      />
    </div>
  );
}