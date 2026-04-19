import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Zap, Gamepad2, History, Loader2, CheckCircle2, ShieldCheck, ShieldAlert, Smartphone, Copy, KeyRound, UserCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { api } from '@/lib/api-client';
import { cn, copyToClipboard } from '@/lib/utils';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { Customer, Transaction } from '@shared/types';
export function CustomerDashboardPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const { data, isLoading } = useQuery({
    queryKey: ['customer-dashboard', id],
    queryFn: () => api<{ customer: Customer; history: Transaction[] }>(`/api/customers/${id}/dashboard`),
    enabled: !!id
  });
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full p-8 text-center glass">
          <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h1 className="text-xl font-bold">Invalid Dashboard Link</h1>
          <p className="text-muted-foreground mt-2">Please contact your agent for a valid access URL.</p>
        </Card>
      </div>
    );
  }
  const { customer, history } = data;
  const handleCopy = (text: string, label: string) => {
    copyToClipboard(text);
    toast.success(`${label} copied to clipboard`);
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto py-12 md:py-20 animate-in fade-in duration-700">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="h-14 w-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow-lg mb-4">
            <Zap className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Nexus Retail Portal</h1>
          <p className="text-muted-foreground mt-2">Real-time credit verification for end-users</p>
        </div>
        <div className="grid gap-6">
          {/* SECURE CREDENTIAL VAULT */}
          <Card className="glass-card border-emerald-500/20 bg-emerald-500/[0.02] overflow-hidden">
            <CardHeader className="pb-4 border-b border-white/5">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-emerald-500">
                <KeyRound className="h-4 w-4" /> Game Credential Vault
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-white/5">
                <div className="p-5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <UserCircle className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">Game ID / Login</p>
                      <p className="text-xl font-black text-white tracking-tight">{customer.gameId || 'PENDING'}</p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-10 w-10 text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/10"
                    onClick={() => handleCopy(customer.gameId, "Game ID")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="p-5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">Access Password</p>
                      <p className="text-xl font-black text-white tracking-tight">••••••••</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10 font-bold"
                      onClick={() => handleCopy(customer.idPass, "Password")}
                    >
                      Show & Copy
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 to-transparent relative">
            <div className="absolute top-4 right-4">
               {customer.isVerified ? (
                   <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30 gap-1 animate-in zoom-in-75 duration-500">
                      <ShieldCheck className="h-3 w-3" /> VERIFIED
                   </Badge>
               ) : (
                   <Badge variant="outline" className="text-muted-foreground border-white/10 gap-1">
                      <ShieldAlert className="h-3 w-3" /> UNVERIFIED
                   </Badge>
               )}
            </div>
            <CardHeader className="text-center pb-2 pt-10">
              <div className="flex justify-center gap-2 mb-2">
                  {customer.platform === 'Mega888' && <Zap className="h-4 w-4 text-teal-500" />}
                  {customer.platform === 'Kiss918' && <Gamepad2 className="h-4 w-4 text-purple-500" />}
                  <Badge variant="outline" className="bg-background/50 border-primary/30 text-primary">
                      {customer.platform}
                  </Badge>
              </div>
              <CardTitle className="text-5xl font-black tracking-tighter tabular-nums text-white">
                {customer.balance.toLocaleString()}
              </CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Current Coin Balance (CR)
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-8 py-4 border-t border-primary/10 mt-4 bg-primary/5">
               <div className="flex flex-col items-center">
                 <span className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Status</span>
                 <Badge className="bg-emerald-500/10 text-emerald-600 border-none px-2 py-0 h-5 text-[10px]">ACTIVE</Badge>
               </div>
               <div className="flex flex-col items-center">
                 <span className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Node ID</span>
                 <span className="text-xs font-mono font-bold">{customer.id.slice(-6).toUpperCase()}</span>
               </div>
               <div className="flex flex-col items-center">
                 <span className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Platform</span>
                 <span className="text-xs font-black uppercase text-white">{customer.platform}</span>
               </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft border-border/50">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/10 pb-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-sm font-bold">Transaction History</CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] uppercase font-bold">{history.length} Events</Badge>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-xs font-bold uppercase">Event Type</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Impact</TableHead>
                    <TableHead className="text-xs font-bold uppercase text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-8 text-xs text-muted-foreground italic">No top-up history found.</TableCell></TableRow>
                  ) : history.map((tx) => (
                    <TableRow key={tx.id} className="hover:bg-muted/20">
                      <TableCell className="text-xs font-black uppercase tracking-tight">
                          {tx.type === 'Bulk Top-up' ? 'Top-up' : tx.type === 'Bulk Withdrawal' ? 'Cuci' : tx.type}
                      </TableCell>
                      <TableCell className={cn("text-xs font-black", tx.amount > 0 ? "text-emerald-500" : "text-rose-500")}>
                          {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground text-right font-medium">
                        {format(tx.timestamp, "MMM dd, HH:mm")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}