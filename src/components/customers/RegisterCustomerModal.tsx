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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, ShoppingBag, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api-client";
import { getCredentialMessage, getWhatsAppUrl } from "@/lib/utils";
import type { Customer, Transaction } from "@shared/types";
const regSchema = z.object({
  phone: z.string().min(10, "Valid phone required"),
  platform: z.enum(["PUBG", "Mobile Legends", "Free Fire", "CODM", "Roblox", "Mega888", "Kiss918"]),
  amount: z.number().min(10, "Minimum top-up is 10 CR"),
  gameId: z.string().min(1, "Game ID is mandatory"),
  idPass: z.string().min(1, "Password is mandatory"),
});
type FormValues = z.infer<typeof regSchema>;
interface RegisterCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workerId: string;
  workerBalance: number;
}
export function RegisterCustomerModal({ open, onOpenChange, workerId, workerBalance }: RegisterCustomerModalProps) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(regSchema),
    defaultValues: { phone: "", platform: "Mega888", amount: 100, gameId: "", idPass: "" }
  });
  const { mutate: register, isPending } = useMutation({
    mutationFn: (vals: FormValues) =>
      api<{ customer: Customer; transaction: Transaction }>('/api/customers/register', {
        method: 'POST',
        body: JSON.stringify({ ...vals, workerId })
      }),
    onSuccess: (data) => {
      toast.success("Registration & Top-up successful!");
      const c = data.customer;
      const message = getCredentialMessage({
        platform: c.platform,
        gameId: c.gameId,
        idPass: c.idPass,
        balance: c.balance,
        type: 'NEW',
        lang: localStorage.getItem('lang') || 'EN'
      });
      window.open(getWhatsAppUrl(c.phone, message), '_blank');
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard', workerId] });
      queryClient.invalidateQueries({ queryKey: ['customers', workerId] });
      onOpenChange(false);
      form.reset();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Action failed")
  });
  const currentAmount = form.watch("amount");
  const isOverBalance = currentAmount > workerBalance;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-primary/20">
        <DialogHeader>
          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center mb-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
          </div>
          <DialogTitle className="text-white">Registration & Top-up</DialogTitle>
          <DialogDescription>Deduct from your balance to credit customer.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => register(v))} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Phone</FormLabel>
                    <FormControl><Input placeholder="012..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="platform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platform</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Mega888">Mega888</SelectItem>
                        <SelectItem value="Kiss918">Kiss918</SelectItem>
                        <SelectItem value="PUBG">PUBG</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="gameId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Game ID</FormLabel>
                    <FormControl><Input placeholder="Username" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="idPass"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Game Pass</FormLabel>
                    <FormControl><Input type="password" placeholder="PIN/Pass" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (CR)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isOverBalance && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2 text-xs text-destructive">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Insufficient balance ({workerBalance.toLocaleString()} CR)
              </div>
            )}
            <DialogFooter className="pt-4">
              <Button type="submit" className="w-full btn-teal" disabled={isPending || isOverBalance}>
                {isPending ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Confirm & Send"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}