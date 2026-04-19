import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert, CheckCircle, Loader2, Filter, AlertTriangle, Eye, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { api } from '@/lib/api-client';
import { format } from 'date-fns';
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Transaction } from '@shared/types';
export function AuditPage() {
  const queryClient = useQueryClient();
  const [expandedTx, setExpandedTx] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['transactions', 'audit'],
    queryFn: () => api<Transaction[]>('/api/transactions?highAlert=true'),
    refetchInterval: 10000
  });
  const { mutate: verifyTx, isPending } = useMutation({
    mutationFn: (id: string) => api(`/api/transactions/${id}/verify`, { method: 'POST' }),
    onSuccess: () => {
      toast.success("Transaction verified");
      queryClient.invalidateQueries({ queryKey: ['transactions', 'audit'] });
    }
  });
  const { mutate: batchVerify, isPending: isBatchPending } = useMutation({
    mutationFn: (ids: string[]) => api('/api/transactions/batch-verify', {
      method: 'POST',
      body: JSON.stringify({ transactionIds: ids })
    }),
    onSuccess: (data: any) => {
      toast.success(`Successfully verified ${data.processed} transactions`);
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['transactions', 'audit'] });
    }
  });
  const THRESHOLD = 2000;
  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? alerts.map(t => t.id) : []);
  };
  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-white flex items-center gap-3">
              <ShieldAlert className="h-8 w-8 text-destructive animate-pulse" />
              High-Alert Audit Console
            </h1>
            <p className="text-muted-foreground mt-1">Reviewing withdrawals and transfers exceeding system risk thresholds.</p>
          </div>
          <Button variant="outline" className="border-primary/20 text-primary bg-primary/5 h-11">
            <Filter className="h-4 w-4 mr-2" /> Download Audit Log
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-destructive/[0.03] border border-destructive/20 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{alerts.length}</div>
              <div className="text-[10px] font-bold text-destructive uppercase tracking-widest">Pending Reviews</div>
            </div>
          </div>
          <div className="md:col-span-2 p-6 rounded-2xl bg-primary/[0.03] border border-primary/20 flex items-center gap-4">
             <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
               <ShieldAlert className="h-6 w-6 text-primary" />
             </div>
             <p className="text-xs text-muted-foreground font-medium leading-relaxed">
               System is monitoring all clusters for "Cuci" (Withdrawals) above the established threshold.
               All flagged transactions require manual verification before final ledger settlement.
             </p>
          </div>
        </div>
        <Card className="glass-card border-destructive/20 bg-destructive/[0.01]">
          <CardHeader className="border-b border-destructive/10 bg-destructive/[0.02] flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Security Review Queue</CardTitle>
              <CardDescription>Items exceeding 200% threshold are highlighted with critical glow.</CardDescription>
            </div>
            {selectedIds.length > 0 && (
              <Button
                className="bg-emerald-600 hover:bg-emerald-500 font-bold gap-2 animate-in slide-in-from-right-4"
                disabled={isBatchPending}
                onClick={() => batchVerify(selectedIds)}
              >
                {isBatchPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                Verify Selected ({selectedIds.length})
              </Button>
            )}
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-destructive/5">
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={selectedIds.length === alerts.length && alerts.length > 0}
                      onCheckedChange={(v) => handleSelectAll(!!v)}
                    />
                  </TableHead>
                  <TableHead className="text-xs uppercase font-bold">Node Interaction</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Risk Level</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Gross Amount</TableHead>
                  <TableHead className="text-right text-xs uppercase font-bold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                ) : alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic flex flex-col items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <CheckCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-lg font-bold text-white">Queue Clear!</p>
                        <p className="text-sm">All high-value transactions have been audited and settled.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : alerts.map((txn) => {
                  const isCritical = txn.amount >= (THRESHOLD * 2);
                  return (
                    <React.Fragment key={txn.id}>
                      <TableRow className={cn(
                        "group transition-all duration-300 border-destructive/10",
                        isCritical ? "bg-destructive/[0.08] shadow-[inset_0_0_20px_rgba(239,68,68,0.1)]" : "hover:bg-destructive/[0.04]",
                        selectedIds.includes(txn.id) && "bg-destructive/[0.12]"
                      )}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={selectedIds.includes(txn.id)}
                              onCheckedChange={() => toggleSelect(txn.id)}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-white"
                              onClick={() => setExpandedTx(expandedTx === txn.id ? null : txn.id)}
                            >
                              <ChevronRight className={cn("h-4 w-4 transition-transform", expandedTx === txn.id && "rotate-90")} />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white leading-none mb-1">{txn.senderName}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">Recipient: {txn.receiverName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn(
                            "border-none text-[10px] font-black h-5 px-2",
                            isCritical ? "bg-destructive text-white animate-pulse" : "bg-amber-500/10 text-amber-500"
                          )}>
                            {isCritical ? 'CRITICAL RISK' : 'HIGH VOLUME'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={cn(
                            "text-xl font-black tabular-nums tracking-tighter",
                            isCritical ? "text-destructive" : "text-amber-500"
                          )}>
                            {txn.amount.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span>
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-8 px-4"
                            onClick={() => verifyTx(txn.id)}
                            disabled={isPending}
                          >
                            {isPending ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <CheckCircle className="h-3.5 w-3.5 mr-2" />}
                            Verify
                          </Button>
                        </TableCell>
                      </TableRow>
                      {expandedTx === txn.id && (
                        <TableRow className="bg-destructive/[0.02] border-none">
                          <TableCell colSpan={5} className="p-4">
                            <div className="grid grid-cols-3 gap-6 text-[11px]">
                              <div className="space-y-1">
                                <span className="text-muted-foreground uppercase font-bold">Transaction Note</span>
                                <p className="text-white font-medium">{txn.note || "System-generated withdrawal request."}</p>
                              </div>
                              <div className="space-y-1">
                                <span className="text-muted-foreground uppercase font-bold">Timestamp</span>
                                <p className="text-white font-mono">{format(txn.timestamp, "yyyy-MM-dd HH:mm:ss.SSS")}</p>
                              </div>
                              <div className="space-y-1">
                                <span className="text-muted-foreground uppercase font-bold">Audit ID</span>
                                <p className="text-white font-mono uppercase">{txn.id}</p>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}