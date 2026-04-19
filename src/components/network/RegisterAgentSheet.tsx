import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";
import { api } from "@/lib/api-client";
const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  tier: z.enum(["Master", "Dealer", "Sub-Agent"]),
  initialLimit: z.number().min(0, "Limit must be positive"),
});
type FormValues = z.infer<typeof formSchema>;
interface RegisterAgentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}
export function RegisterAgentSheet({ open, onOpenChange, onSuccess }: RegisterAgentSheetProps) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      tier: "Sub-Agent",
      initialLimit: 0,
    },
  });
  const { mutate: register, isPending } = useMutation({
    mutationFn: (values: FormValues) => api('/api/agents', {
      method: 'POST',
      body: JSON.stringify({ ...values, balance: values.initialLimit })
    }),
    onSuccess: () => {
      toast.success("Agent Registered Successfully");
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    }
  });
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md border-l-border/50">
        <SheetHeader className="pb-6 border-b border-border/20">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
            <UserPlus className="h-5 w-5 text-primary" />
          </div>
          <SheetTitle className="text-2xl font-bold tracking-tight">Register New Agent</SheetTitle>
          <SheetDescription>Onboard a new distributor into your MTM hierarchy.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => register(v))} className="space-y-6 py-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Agent Name</FormLabel>
                  <FormControl><Input placeholder="Enter name" className="bg-secondary/30" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</FormLabel>
                  <FormControl><Input placeholder="agent@email.com" className="bg-secondary/30" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="tier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tier</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger className="bg-secondary/30"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Master">Master</SelectItem>
                        <SelectItem value="Dealer">Dealer</SelectItem>
                        <SelectItem value="Sub-Agent">Sub-Agent</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="initialLimit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Initial Limit</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        className="bg-secondary/30" 
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full h-12 text-md font-bold btn-gradient mt-4" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Register & Generate ID"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}