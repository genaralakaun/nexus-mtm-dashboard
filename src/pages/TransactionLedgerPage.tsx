import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Filter,
  Search,
  Key,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  AlertCircle,
  TrendingDown,
  Gift
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from '@/lib/api-client';
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Transaction } from '@shared/types';
export function TransactionLedgerPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => api<Transaction[]>('/api/transactions')
  });
  const filteredTransactions = useMemo(() => {
    return transactions.filter(txn => {
      const matchesSearch =
        txn.receiverName.toLowerCase().includes(search.toLowerCase()) ||
        txn.senderName.toLowerCase().includes(search.toLowerCase()) ||
        txn.id.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === 'all' || txn.type === typeFilter;
      return matchesSearch && matchesType;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [search, typeFilter, transactions]);
  const getAmountColor = (type: Transaction['type']) => {
    switch (type) {
      case 'Credit':
      case 'Deposit':
      case 'Withdraw':
      case 'Bulk Withdrawal':
      case 'Bonus':
        return "text-emerald-500";
      case 'Debit':
      case 'Recall':
      case 'Top-up Sale':
      case 'Bulk Top-up':
        return "text-rose-500";
      case 'ID Reset':
        return "text-blue-400";
      default:
        return "text-white";
    }
  };
  const getIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'Credit':
      case 'Deposit':
      case 'Withdraw':
      case 'Bulk Withdrawal':
        return <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />;
      case 'Recall':
      case 'Top-up Sale':
      case 'Bulk Top-up':
      case 'Debit':
        return <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />;
      case 'ID Reset':
        return <Key className="h-3.5 w-3.5 text-blue-400" />;
      case 'Bonus':
        return <Gift className="h-3.5 w-3.5 text-emerald-500" />;
      default:
        return <FileText className="h-3.5 w-3.5 text-muted-foreground" />;
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-white">Transaction Ledger</h1>
            <p className="text-muted-foreground mt-1">Audit-ready historical view of all credit movements.</p>
          </div>
          <Button variant="outline" className="h-10 gap-2 border-primary/20 hover:bg-primary/5">
            <Download className="h-4 w-4" /> Export Ledger
          </Button>
        </div>
        <Card className="shadow-soft border-primary/10 glass-card">
          <CardHeader className="pb-3 border-b border-primary/5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:w-[400px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Filter by Recipient, Sender or TxID..."
                  className="pl-9 bg-secondary/30 h-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px] bg-secondary/30 h-10">
                  <Filter className="h-3 w-3 mr-2 text-primary" />
                  <SelectValue placeholder="All Operations" />
                </SelectTrigger>
                <SelectContent className="glass">
                  <SelectItem value="all">All Operations</SelectItem>
                  <SelectItem value="Credit">Credits Sent</SelectItem>
                  <SelectItem value="Debit">Manual Debits</SelectItem>
                  <SelectItem value="Bonus">Credit Bonuses</SelectItem>
                  <SelectItem value="Top-up Sale">Retail Sales</SelectItem>
                  <SelectItem value="Bulk Top-up">Bulk Top-ups</SelectItem>
                  <SelectItem value="Withdraw">Withdrawals (Cuci)</SelectItem>
                  <SelectItem value="Bulk Withdrawal">Bulk Cuci</SelectItem>
                  <SelectItem value="Recall">Point Recalls</SelectItem>
                  <SelectItem value="Deposit">Manual Deposits</SelectItem>
                  <SelectItem value="ID Reset">ID Reset Events</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-primary/[0.02]">
                <TableRow className="border-primary/10">
                  <TableHead className="text-xs uppercase font-bold">Operation</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Node Interaction</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Timestamp</TableHead>
                  <TableHead className="text-right text-xs uppercase font-bold">Amount</TableHead>
                  <TableHead className="text-center text-xs uppercase font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="mx-auto h-10 w-10 animate-spin text-primary opacity-20" /></TableCell></TableRow>
                ) : filteredTransactions.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No matching transactions found.</TableCell></TableRow>
                ) : filteredTransactions.map((txn) => (
                  <TableRow key={txn.id} className="hover:bg-primary/[0.01] border-primary/5">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getIcon(txn.type)}
                        <span className="text-sm font-bold text-white uppercase tracking-tight">{txn.type}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5 uppercase">{txn.id.slice(0, 12)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">{txn.receiverName}</span>
                        <span className="text-[10px] text-muted-foreground">From: {txn.senderName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs font-medium">
                      {format(txn.timestamp, "MMM dd, HH:mm:ss")}
                    </TableCell>
                    <TableCell className={cn("text-right font-black tabular-nums", getAmountColor(txn.type))}>
                      {txn.type === 'Recall' || txn.type === 'Top-up Sale' || txn.type === 'Bulk Top-up' || txn.type === 'Debit' ? '-' : '+'}{txn.amount.toLocaleString()}
                      <span className="text-[10px] font-normal text-muted-foreground ml-1">CR</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Badge variant="outline" className={cn(
                          "gap-1 h-5 text-[10px] font-bold uppercase border-none px-2",
                          txn.status === 'Success' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                        )}>
                          {txn.status === 'Success' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />} {txn.status}
                        </Badge>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
        <div className="flex items-center gap-2 p-4 bg-primary/[0.02] border border-primary/10 rounded-xl">
           <AlertCircle className="h-4 w-4 text-primary" />
           <p className="text-[11px] text-muted-foreground font-medium">
             This ledger contains immutable records managed by the Nexus Durable Object cluster. High-value transactions (CUCI) marked with risk flags must be reviewed in the Audit Console.
           </p>
        </div>
      </div>
    </div>
  );
}