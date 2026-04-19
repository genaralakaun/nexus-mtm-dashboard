import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Settings, ShieldCheck, Database, Server, RefreshCcw, Save, Loader2,
  AlertTriangle, Percent, Trash2, History, ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { SystemSettings } from "@shared/types";
const settingsSchema = z.object({
  withdrawThreshold: z.number().min(100, "Threshold must be at least 100 CR"),
  currency: z.string().min(1, "Currency code is required"),
  enableMaintenance: z.boolean(),
  autoAudit: z.boolean(),
  spreadMargin: z.number().min(0, "Margin cannot be negative").max(100, "Margin cannot exceed 100%"),
});
type SettingsValues = z.infer<typeof settingsSchema>;
export function MasterSettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<SystemSettings>('/api/settings')
  });
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    values: settings ? {
      withdrawThreshold: settings.withdrawThreshold,
      currency: settings.currency,
      enableMaintenance: settings.enableMaintenance ?? false,
      autoAudit: settings.autoAudit ?? true,
      spreadMargin: settings.spreadMargin ?? 10
    } : undefined
  });
  const { mutate: updateSettings, isPending } = useMutation({
    mutationFn: (vals: SettingsValues) => api('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(vals),
      headers: { 'X-Admin-Key': 'MASTER-HQ' }
    }),
    onSuccess: () => {
      toast.success("System configurations updated");
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    }
  });
  const { mutate: closeSession, isPending: isClosing } = useMutation({
    mutationFn: () => api('/api/master/close-session', { 
      method: 'POST', 
      headers: { 'X-Admin-Key': 'MASTER-HQ' } 
    }),
    onSuccess: () => {
      toast.success("Financial period closed and archived");
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    }
  });
  const { mutate: purgeLogs, isPending: isPurging } = useMutation({
    mutationFn: () => api('/api/master/clear-logs', { 
      method: 'POST', 
      headers: { 'X-Admin-Key': 'MASTER-HQ' } 
    }),
    onSuccess: () => {
      toast.success("Audit logs purged successfully");
      queryClient.invalidateQueries({ queryKey: ['system-logs'] });
    }
  });
  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            Master System Controls
          </h1>
          <p className="text-muted-foreground mt-1">Configure global MTM parameters and security thresholds.</p>
        </div>
        {form.watch("enableMaintenance") && (
          <div className="p-4 rounded-xl bg-rose-600/10 border border-rose-600/30 flex items-center gap-4 animate-pulse">
            <ShieldAlert className="h-6 w-6 text-rose-600" />
            <div>
              <p className="text-sm font-black text-rose-600 uppercase">Maintenance Mode Active</p>
              <p className="text-xs text-muted-foreground">All sub-agent and retail operations are currently locked globally.</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => updateSettings(v))} className="space-y-6">
                <Card className="glass-card border-primary/10">
                  <CardHeader><CardTitle>Financial & Security</CardTitle></CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="withdrawThreshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Withdrawal High-Alert (CR)</FormLabel>
                            <FormControl><Input type="number" className="bg-secondary/30" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="spreadMargin"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Spread Margin (%)</FormLabel>
                            <FormControl><Input type="number" className="bg-secondary/30" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="enableMaintenance"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border border-rose-500/20 p-4 bg-rose-500/[0.02]">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base text-rose-600">Global Lock (Maintenance)</FormLabel>
                            <FormDescription>Freeze the entire MTM network for auditing.</FormDescription>
                          </div>
                          <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter className="border-t border-primary/10 pt-6">
                    <Button type="submit" className="ml-auto btn-teal h-11" disabled={isPending}>
                      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Save Configurations
                    </Button>
                  </CardFooter>
                </Card>
              </form>
            </Form>
            <Card className="glass-card border-amber-500/20 bg-amber-500/[0.01]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2"><History className="h-5 w-5 text-amber-500" /> Operational Lifecycle</CardTitle>
                <CardDescription>Purge data and close financial periods.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="h-14 border-amber-500/20 text-amber-500 hover:bg-amber-500/10">
                      <History className="mr-2 h-4 w-4" /> Close Financial Session
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="glass">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Archive Current Session?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will archive current turnover/profit stats and clear all transaction logs. This action is irreversible.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => closeSession()} className="bg-amber-600">Confirm Archive</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="h-14 border-rose-500/20 text-rose-500 hover:bg-rose-500/10">
                      <Trash2 className="mr-2 h-4 w-4" /> Purge System Logs
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="glass">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Purge All Audit Logs?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the global system audit trail. Only do this for database maintenance.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => purgeLogs()} className="bg-rose-600">Delete Logs</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="glass-card border-primary/10">
              <CardHeader><CardTitle className="text-xs font-bold uppercase text-primary">Cluster Node Status</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-xs"><span>Liquidity Layer</span><Badge className="bg-emerald-500/10 text-emerald-500">SYNCED</Badge></div>
                <div className="flex justify-between text-xs"><span>P&L Precision</span><Badge className="bg-primary/10 text-primary">64-BIT</Badge></div>
                <div className="flex justify-between text-xs"><span>Audit Latency</span><span className="text-white font-mono">14ms</span></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}