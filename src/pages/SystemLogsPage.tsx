import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ClipboardList, Search, Filter, Shield, Clock, User, Info, Loader2,
  AlertTriangle, DollarSign, CheckCircle, XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from '@/lib/api-client';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { SystemLog } from '@shared/types';
export function SystemLogsPage() {
  const [search, setSearch] = useState("");
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['system-logs'],
    queryFn: () => api<SystemLog[]>('/api/system-logs'),
    refetchInterval: 15000
  });
  const filtered = logs.filter(log =>
    log.action.toLowerCase().includes(search.toLowerCase()) ||
    log.adminName.toLowerCase().includes(search.toLowerCase()) ||
    log.targetName.toLowerCase().includes(search.toLowerCase())
  );
  const getLogIcon = (action: SystemLog['action']) => {
    switch (action) {
      case 'Deposit Request': return <DollarSign className="h-3.5 w-3.5 text-amber-500" />;
      case 'Deposit Approval': return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
      case 'Deposit Rejection': return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      case 'Audit Verification': return <Shield className="h-3.5 w-3.5 text-primary" />;
      default: return <ClipboardList className="h-3.5 w-3.5 text-muted-foreground" />;
    }
  };
  const getActionStyles = (action: SystemLog['action']) => {
    if (action.includes('Deposit')) return "bg-primary/[0.05] border-l-2 border-l-primary";
    return "";
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <ClipboardList className="h-8 w-8 text-primary" />
              System Audit Trail
            </h1>
            <p className="text-muted-foreground mt-1">Immutable history of administrative operations and node security events.</p>
          </div>
          <div className="relative w-full md:w-[350px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              className="pl-9 bg-secondary/30 h-11 border-primary/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <Card className="glass-card border-primary/10 overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-primary/10 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white text-lg">Global Audit Log</CardTitle>
              <CardDescription>Recording {logs.length} distinct system state transitions</CardDescription>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-primary/10">
                  <TableHead className="text-xs uppercase font-bold">Event</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Admin Node</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Context</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Execution</TableHead>
                  <TableHead className="text-right text-xs uppercase font-bold">Audit Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No audit records found.</TableCell></TableRow>
                ) : filtered.map((log) => (
                  <TableRow key={log.id} className={cn("hover:bg-primary/[0.02] border-primary/5", getActionStyles(log.action))}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getLogIcon(log.action)}
                        <span className="text-sm font-black text-white uppercase tracking-tight">{log.action}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs font-bold text-white">{log.adminName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-primary">{log.targetName}</span>
                        <span className="text-[9px] text-muted-foreground font-mono">{log.targetId}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(log.timestamp, "MMM dd, HH:mm:ss")}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                       <p className="text-[11px] text-muted-foreground font-medium italic truncate max-w-[250px] ml-auto">
                         {log.details || "Administrative event processed without additional metadata."}
                       </p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}