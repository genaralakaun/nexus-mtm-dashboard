import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Search, Loader2, MessageSquare, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { getCredentialMessage, getWhatsAppUrl } from "@/lib/utils";
import type { Customer, Transaction } from "@shared/types";
const resetSchema = z.object({
  phone: z.string().min(10, "Phone number required"),
  platform: z.enum(["Mega888", "Kiss918", "PUBG"]),
  gameId: z.string().min(1, "New Game ID required"),
  idPass: z.string().min(1, "New Password required"),
});
type FormValues = z.infer<typeof resetSchema>;
interface ResetCredentialsFormProps {
  workerId: string;
  lang: string;
}
export function ResetCredentialsForm({ workerId, lang }: ResetCredentialsFormProps) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { phone: "", platform: "Mega888", gameId: "", idPass: "" }
  });
  const { mutate: reset, isPending } = useMutation({
    mutationFn: (vals: FormValues) =>
      api<{ customer: Customer; transaction: Transaction }>('/api/customers/reset-credentials', {
        method: 'POST',
        body: JSON.stringify({ ...vals, workerId })
      }),
    onSuccess: (data) => {
      const { customer } = data;
      toast.success(lang === 'EN' ? "Credentials Updated & Logged!" : "ID & Password Berjaya Dikemaskini & Direkodkan!");
      const message = getCredentialMessage({
        platform: customer.platform,
        gameId: customer.gameId,
        idPass: customer.idPass,
        balance: customer.balance,
        type: 'RESET',
        lang
      });
      window.open(getWhatsAppUrl(customer.phone, message), '_blank');
      queryClient.invalidateQueries({ queryKey: ['customers', workerId] });
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard', workerId] });
      form.reset({ phone: "", platform: "Mega888", gameId: "", idPass: "" });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Reset failed")
  });
  return (
    <Card className="glass-card border-primary/20 bg-primary/[0.03]">
      <CardHeader className="pb-4">
        <CardTitle className="text-white flex items-center gap-2 text-lg">
          <KeyRound className="h-5 w-5 text-primary" />
          {lang === 'EN' ? "Credential Recovery" : "Pemulihan Kredential"}
        </CardTitle>
        <CardDescription>
          {lang === 'EN'
            ? "Reset Game ID or Password for existing customers. All changes are logged atomically."
            : "Set semula ID Game atau Kata Laluan untuk pelanggan sedia ada. Semua perubahan direkodkan secara atomik."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => reset(v))} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold text-muted-foreground tracking-wider">
                      {lang === 'EN' ? "Find Customer (Phone)" : "Cari Pelanggan (No. Tel)"}
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="0123456789" className="pl-9 bg-background/50" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="platform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Platform</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background/50">
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                      </FormControl>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <FormField
                control={form.control}
                name="gameId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold text-primary tracking-wider">
                      {lang === 'EN' ? "New Game ID" : "ID Baru"}
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Nexus_Player_01" className="bg-background/80 border-primary/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="idPass"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold text-primary tracking-wider">
                      {lang === 'EN' ? "New Password" : "Password Baru"}
                    </FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="••••••••" className="bg-background/80 border-primary/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="pt-4 flex flex-col md:flex-row gap-4 items-center">
              <Button type="submit" className="w-full md:w-auto btn-teal h-12 px-8 flex items-center gap-2" disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
                {lang === 'EN' ? "UPDATE & SEND WHATSAPP" : "KEMASKINI & HANTAR KE WHATSAPP"}
              </Button>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                {lang === 'EN' ? "Atomic Reset Logged" : "Log Reset Atomik Direkodkan"}
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}