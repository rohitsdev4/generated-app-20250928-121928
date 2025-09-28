import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Payment, PaymentMethod, Site, Party } from "@shared/types";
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
const paymentSchema = z.object({
  amount: z.coerce.number().positive("Amount must be a positive number"),
  date: z.date(),
  partyId: z.string().min(1, "A party must be selected"),
  siteId: z.string().optional(),
  method: z.enum(['Bank Transfer', 'Cash', 'Cheque', 'Online']),
  notes: z.string().optional(),
});
type PaymentFormData = z.infer<typeof paymentSchema>;
export function PaymentsReceivedPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);
  const queryClient = useQueryClient();
  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: 0, date: new Date(), partyId: "", method: "Bank Transfer", notes: "" },
  });
  const { data: sitesData, isLoading: isLoadingSites } = useQuery({ queryKey: ["sites"], queryFn: () => api<{ items: Site[] }>("/api/sites") });
  const { data: partiesData, isLoading: isLoadingParties } = useQuery({ queryKey: ["parties"], queryFn: () => api<{ items: Party[] }>("/api/parties") });
  const sites = sitesData?.items ?? [];
  const parties = partiesData?.items ?? [];
  const { data, isLoading } = useQuery({
    queryKey: ["payments"],
    queryFn: () => api<{ items: Payment[] }>("/api/payments"),
  });
  const payments = data?.items ?? [];
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      setDialogOpen(false);
      setEditingPayment(null);
      form.reset();
    },
    onError: (error: Error) => toast.error(error.message),
  };
  const createMutation = useMutation({
    mutationFn: (newPayment: Omit<Payment, 'id' | 'createdAt'>) => api<Payment>("/api/payments", { method: "POST", body: JSON.stringify(newPayment) }),
    ...mutationOptions,
    onSuccess: () => { toast.success("Payment created successfully!"); mutationOptions.onSuccess(); },
  });
  const updateMutation = useMutation({
    mutationFn: (updatedPayment: Partial<Omit<Payment, 'id' | 'createdAt'>>) => api<Payment>(`/api/payments/${editingPayment?.id}`, { method: "PUT", body: JSON.stringify(updatedPayment) }),
    ...mutationOptions,
    onSuccess: () => { toast.success("Payment updated successfully!"); mutationOptions.onSuccess(); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/payments/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Payment deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      setDeleteConfirmOpen(false);
      setPaymentToDelete(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const handleAdd = () => {
    form.reset({ amount: 0, date: new Date(), partyId: "", siteId: "", method: "Bank Transfer", notes: "" });
    setEditingPayment(null);
    setDialogOpen(true);
  };
  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment);
    form.reset({ ...payment, date: new Date(payment.date) });
    setDialogOpen(true);
  };
  const handleDelete = (payment: Payment) => {
    setPaymentToDelete(payment);
    setDeleteConfirmOpen(true);
  };
  const onSubmit = (values: PaymentFormData) => {
    const submissionData = { ...values, date: values.date.getTime() };
    if (editingPayment) {
      updateMutation.mutate(submissionData);
    } else {
      createMutation.mutate(submissionData);
    }
  };
  const getPartyName = (partyId: string) => parties.find(p => p.id === partyId)?.name || 'Unknown Party';
  return (
    <div className="animate-fade-in">
      <PageHeader title="Payments Received" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Payments" }]}>
        <Button size="sm" className="h-8 gap-1" onClick={handleAdd}>
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Payment</span>
        </Button>
      </PageHeader>
      <Card>
        <CardHeader><CardTitle>Manage Payments</CardTitle><CardDescription>A log of all payments received from clients.</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From Party</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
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
              ) : payments.length > 0 ? (
                payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{getPartyName(payment.partyId)}</TableCell>
                    <TableCell>{payment.method}</TableCell>
                    <TableCell>{format(new Date(payment.date), "PPP")}</TableCell>
                    <TableCell className="text-right">${payment.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /><span className="sr-only">Toggle menu</span></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(payment)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(payment)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">No payments found. Add one to get started!</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader><DialogTitle>{editingPayment ? "Edit Payment" : "Add Payment"}</DialogTitle><DialogDescription>{editingPayment ? "Update the details of the payment." : "Fill in the details for the new payment."}</DialogDescription></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="partyId" render={({ field }) => (
                <FormItem>
                  <FormLabel>From Party</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingParties}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a party" /></SelectTrigger></FormControl>
                    <SelectContent>{parties.filter(p => p.type === 'Client').map(party => <SelectItem key={party.id} value={party.id}>{party.name}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Amount ($)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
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
              <FormField control={form.control} name="method" render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a method" /></SelectTrigger></FormControl>
                    <SelectContent>{(['Bank Transfer', 'Cash', 'Cheque', 'Online'] as PaymentMethod[]).map(m => (<SelectItem key={m} value={m}>{m}</SelectItem>))}</SelectContent>
                  </Select>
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
              <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Notes (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
              <DialogFooter><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen} onConfirm={() => paymentToDelete && deleteMutation.mutate(paymentToDelete.id)} isPending={deleteMutation.isPending} itemName={`payment of ${paymentToDelete?.amount}`} />
    </div>
  );
}