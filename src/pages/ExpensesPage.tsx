import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Expense, ExpenseCategory, Site, Party } from "@shared/types";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, CalendarIcon } from "lucide-react";
const expenseSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.coerce.number().positive("Amount must be a positive number"),
  category: z.enum(['Materials', 'Labour', 'Tools', 'Fuel', 'Marketing', 'Office', 'Other']),
  date: z.date(),
  siteId: z.string().optional(),
  partyId: z.string().optional(),
});
type ExpenseFormData = z.infer<typeof expenseSchema>;
export function ExpensesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { description: "", amount: 0, category: "Other", date: new Date() },
  });
  const { data: sitesData, isLoading: isLoadingSites } = useQuery({ queryKey: ["sites"], queryFn: () => api<{ items: Site[] }>("/api/sites") });
  const { data: partiesData, isLoading: isLoadingParties } = useQuery({ queryKey: ["parties"], queryFn: () => api<{ items: Party[] }>("/api/parties") });
  const sites = sitesData?.items ?? [];
  const parties = partiesData?.items ?? [];
  const { data, isLoading } = useQuery({
    queryKey: ["expenses"],
    queryFn: () => api<{ items: Expense[] }>("/api/expenses"),
  });
  const expenses = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      setDialogOpen(false);
      setEditingExpense(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
  };
  const createMutation = useMutation({
    mutationFn: (newExpense: Omit<Expense, 'id' | 'createdAt'>) => api<Expense>("/api/expenses", { method: "POST", body: JSON.stringify(newExpense) }),
    ...mutationOptions,
    onSuccess: () => { toast.success("Expense created successfully!"); mutationOptions.onSuccess(); },
  });
  const updateMutation = useMutation({
    mutationFn: (updatedExpense: Partial<Omit<Expense, 'id' | 'createdAt'>>) => api<Expense>(`/api/expenses/${editingExpense?.id}`, { method: "PUT", body: JSON.stringify(updatedExpense) }),
    ...mutationOptions,
    onSuccess: () => { toast.success("Expense updated successfully!"); mutationOptions.onSuccess(); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/expenses/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Expense deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      setDeleteConfirmOpen(false);
      setExpenseToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const handleAdd = () => {
    form.reset({ description: "", amount: 0, category: "Other", date: new Date(), siteId: "", partyId: "" });
    setEditingExpense(null);
    setDialogOpen(true);
  };
  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    form.reset({ ...expense, date: new Date(expense.date) });
    setDialogOpen(true);
  };
  const handleDelete = (expense: Expense) => {
    setExpenseToDelete(expense);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: ExpenseFormData) => {
    const submissionData = { ...values, date: values.date.getTime() };
    if (editingExpense) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader title="Expenses" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Expenses" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Expense</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader><CardTitle>Manage Expenses</CardTitle><CardDescription>A log of all your business expenses.</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : expenses.length > 0 ? (
                expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium">{expense.description}</TableCell>
                    <TableCell>{expense.category}</TableCell>
                    <TableCell>{format(new Date(expense.date), "PPP")}</TableCell>
                    <TableCell className="text-right">${expense.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /><span className="sr-only">Toggle menu</span></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(expense)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(expense)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">No expenses found. Add one to get started!</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle>{editingExpense ? "Edit Expense" : "Add Expense"}</DialogTitle><DialogDescription>{editingExpense ? "Update the details of the expense." : "Fill in the details for the new expense."}</DialogDescription></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Amount ($)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                    <SelectContent>{(['Materials', 'Labour', 'Tools', 'Fuel', 'Marketing', 'Office', 'Other'] as ExpenseCategory[]).map(cat => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}</SelectContent>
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
                    <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="siteId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Site (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingSites}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Assign to a site" /></SelectTrigger></FormControl>
                    <SelectContent>{sites.map(site => <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>)}</SelectContent>
                  </Select>
                </FormItem>
              )} />
              <FormField control={form.control} name="partyId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Vendor (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingParties}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Assign to a vendor" /></SelectTrigger></FormControl>
                    <SelectContent>{parties.filter(p => p.type === 'Vendor' || p.type === 'Supplier').map(party => <SelectItem key={party.id} value={party.id}>{party.name}</SelectItem>)}</SelectContent>
                  </Select>
                </FormItem>
              )} />
              <DialogFooter><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen} onConfirm={() => expenseToDelete && deleteMutation.mutate(expenseToDelete.id)} isPending={deleteMutation.isPending} itemName={`expense "${expenseToDelete?.description}"`} />
    </div>
  );
}