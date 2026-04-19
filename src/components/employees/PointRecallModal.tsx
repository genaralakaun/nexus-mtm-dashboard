import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";
import { Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { api } from "@/lib/api-client";
import type { Employee } from "@shared/types";
const recallSchema = z.object({
  amount: z.number().min(1, "Must recall at least 1 unit"),
  note: z.string().min(3, "Reason required for audit"),
});
type RecallFormValues = z.infer<typeof recallSchema>;
interface PointRecallModalProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function PointRecallModal({ employee, open, onOpenChange }: PointRecallModalProps) {
  const queryClient = useQueryClient();
  const form = useForm<RecallFormValues>({
    resolver: zodResolver(recallSchema),
    defaultValues: { amount: 0, note: "Administrative Point Recall" }
  });
  const { mutate: recall, isPending } = useMutation({
    mutationFn: (vals: RecallFormValues) =>
      api(`/api/employees/${employee?.id}/recall`, {
        method: 'POST',
        body: JSON.stringify(vals)
      }),
    onSuccess: () => {
      toast.success("Points recalled successfully");
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      onOpenChange(false);
      form.reset();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Recall failed")
  });
  if (!employee) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="h-10 w-10 bg-rose-500/10 rounded-full flex items-center justify-center mb-2">
            <RefreshCw className="h-5 w-5 text-rose-600" />
          </div>
          <DialogTitle>Recall Points</DialogTitle>
          <DialogDescription>
            Withdraw credits from <strong>{employee.nama_penuh}</strong> back to the Master account.
          </DialogDescription>
        </DialogHeader>
        <div className="bg-muted/50 p-4 rounded-lg flex items-center justify-between border border-border">
          <span className="text-sm font-medium">Current Balance:</span>
          <span className="text-lg font-bold text-primary tabular-nums">{employee.balance.toLocaleString()} CR</span>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => recall(v))} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recall Amount</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="0" 
                      className="text-xl font-bold h-12" 
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Audit Note</FormLabel>
                  <FormControl>
                    <Input placeholder="Reason for recall..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-md flex gap-3 text-xs text-amber-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              This action is atomic and irreversible. Credits will be removed from the employee's ledger immediately.
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm Recall"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}