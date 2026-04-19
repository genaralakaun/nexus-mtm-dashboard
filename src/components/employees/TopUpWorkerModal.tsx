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
import { Loader2, Zap, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api-client";
import type { Employee } from "@shared/types";
const topupSchema = z.object({
  amount: z.number().min(10, "Minimum top-up is 10 CR"),
  note: z.string().optional(),
});
type TopUpFormValues = z.infer<typeof topupSchema>;
interface TopUpWorkerModalProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function TopUpWorkerModal({ employee, open, onOpenChange }: TopUpWorkerModalProps) {
  const queryClient = useQueryClient();
  const form = useForm<TopUpFormValues>({
    resolver: zodResolver(topupSchema),
    defaultValues: { amount: 1000, note: "Administrative Top-up" }
  });
  const { mutate: topup, isPending } = useMutation({
    mutationFn: (vals: TopUpFormValues) =>
      api(`/api/employees/${employee?.id}/topup`, {
        method: 'POST',
        body: JSON.stringify(vals)
      }),
    onSuccess: () => {
      toast.success("Credits distributed to worker");
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      queryClient.invalidateQueries({ queryKey: ['master'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      onOpenChange(false);
      form.reset();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Top-up failed")
  });
  if (!employee) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-primary/20">
        <DialogHeader>
          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center mb-2">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <DialogTitle>Worker Top-up</DialogTitle>
          <DialogDescription>
            Inject credits into <strong>{employee.nama_penuh}</strong>'s kiosk balance.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => topup(v))} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase text-muted-foreground">Amount (CR)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type="number"
                        placeholder="0"
                        className="text-2xl font-black h-14 bg-background/50 border-primary/20 pr-12"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-primary">CR</div>
                    </div>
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
                  <FormLabel className="text-xs font-bold uppercase text-muted-foreground">Internal Note</FormLabel>
                  <FormControl>
                    <Input placeholder="Batch distribution..." className="bg-background/50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex gap-3 text-xs text-muted-foreground italic">
              <ArrowUpRight className="h-4 w-4 text-primary shrink-0" />
              This distribution will be deducted from your Master Float atomically.
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" className="btn-teal px-8" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify & Send"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}