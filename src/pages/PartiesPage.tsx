import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Party, PartyType } from "@shared/types";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
const partySchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["Client", "Vendor", "Supplier", "Labour"]),
  contactPerson: z.string().min(1, "Contact person is required"),
  phone: z.string().min(1, "Phone number is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal('')),
  address: z.string().optional(),
});
type PartyFormData = z.infer<typeof partySchema>;
export function PartiesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [partyToDelete, setPartyToDelete] = useState<Party | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<PartyFormData>({ resolver: zodResolver(partySchema), defaultValues: { name: "", type: "Client", contactPerson: "", phone: "", email: "", address: "" } });
  const { data, isLoading } = useQuery({
    queryKey: ["parties"],
    queryFn: () => api<{ items: Party[] }>("/api/parties"),
  });
  const parties = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parties"] });
      setDialogOpen(false);
      setEditingParty(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
  };
  const createMutation = useMutation({
    mutationFn: (newParty: PartyFormData) => api<Party>("/api/parties", { method: "POST", body: JSON.stringify(newParty) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Party created successfully!");
      mutationOptions.onSuccess();
    },
  });
  const updateMutation = useMutation({
    mutationFn: (updatedParty: Partial<PartyFormData>) => api<Party>(`/api/parties/${editingParty?.id}`, { method: "PUT", body: JSON.stringify(updatedParty) }),
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Party updated successfully!");
      mutationOptions.onSuccess();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/parties/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Party deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["parties"] });
      setDeleteConfirmOpen(false);
      setPartyToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const handleAdd = () => {
    form.reset({ name: "", type: "Client", contactPerson: "", phone: "", email: "", address: "" });
    setEditingParty(null);
    setDialogOpen(true);
  };
  const handleEdit = (party: Party) => {
    setEditingParty(party);
    form.reset(party);
    setDialogOpen(true);
  };
  const handleDelete = (party: Party) => {
    setPartyToDelete(party);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: PartyFormData) => {
    if (editingParty) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader title="Parties" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Parties" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Party</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Manage Parties</CardTitle>
          <CardDescription>A list of all your clients, vendors, and suppliers.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : parties.length > 0 ? (
                parties.map((party) => (
                  <TableRow key={party.id}>
                    <TableCell className="font-medium">{party.name}</TableCell>
                    <TableCell>{party.type}</TableCell>
                    <TableCell>{party.contactPerson}</TableCell>
                    <TableCell>{party.phone}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(party)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(party)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">No parties found. Add one to get started!</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingParty ? "Edit Party" : "Add Party"}</DialogTitle>
            <DialogDescription>
              {editingParty ? "Update the details of the existing party." : "Fill in the details for the new party."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="type" render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a type" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {(["Client", "Vendor", "Supplier", "Labour"] as PartyType[]).map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="contactPerson" render={({ field }) => (
                <FormItem><FormLabel>Contact Person</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem><FormLabel>Address (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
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
        onConfirm={() => partyToDelete && deleteMutation.mutate(partyToDelete.id)}
        isPending={deleteMutation.isPending}
        itemName={`party "${partyToDelete?.name}"`}
      />
    </div>
  );
}