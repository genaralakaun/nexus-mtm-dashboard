import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Wallet } from "lucide-react";
import { api } from "@/lib/api-client";
import type { Customer, Employee } from "@shared/types";
interface WorkerCustomersDialogProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function WorkerCustomersDialog({ employee, open, onOpenChange }: WorkerCustomersDialogProps) {
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['worker-customers', employee?.id],
    queryFn: () => api<Customer[]>(`/api/employees/${employee?.id}/customers`),
    enabled: !!employee?.id && open,
  });
  const totalLiabilities = customers.reduce((acc, curr) => acc + curr.balance, 0);
  if (!employee) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl glass-card border-primary/20 max-h-[80vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-white">Customer Portfolio: {employee.nama_penuh}</DialogTitle>
                <DialogDescription className="text-muted-foreground text-xs uppercase tracking-widest font-bold">
                  Managing {customers.length} retail buyer nodes
                </DialogDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-black text-muted-foreground uppercase">Total Node Liabilities</div>
              <div className="text-2xl font-black text-white tabular-nums">{totalLiabilities.toLocaleString()} <span className="text-xs font-normal opacity-50">CR</span></div>
            </div>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-6 pt-4">
          <div className="rounded-xl border border-primary/10 overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-primary/10">
                  <TableHead className="text-xs font-black uppercase">Customer Phone</TableHead>
                  <TableHead className="text-xs font-black uppercase">Platform</TableHead>
                  <TableHead className="text-xs font-black uppercase">Game ID</TableHead>
                  <TableHead className="text-right text-xs font-black uppercase">Live Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                ) : customers.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic font-medium">No customers found for this node.</TableCell></TableRow>
                ) : customers.map((c) => (
                  <TableRow key={c.id} className="border-primary/5 hover:bg-primary/[0.02]">
                    <TableCell className="font-bold text-white">{c.phone}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[9px] font-black h-5 border-primary/20 text-primary bg-primary/5">
                        {c.platform}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-[10px] text-muted-foreground uppercase">{c.gameId || 'UNLINKED'}</TableCell>
                    <TableCell className="text-right font-black tabular-nums text-white">
                      {c.balance.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        <div className="bg-primary/[0.03] p-4 px-6 border-t border-primary/10 flex justify-between items-center text-[11px] font-medium text-muted-foreground">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-primary" />
            Worker Balance: <span className="text-white font-bold">{employee.balance.toLocaleString()} CR</span>
          </div>
          <div className="italic opacity-70">Auditing Node: {employee.id}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}