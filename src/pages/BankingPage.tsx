import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2, Wallet, Plus, ArrowUpRight, History, Download, Loader2,
  ShieldCheck, CreditCard, Image as ImageIcon, AlertTriangle, ShieldAlert,
  CheckCircle, XCircle, FileWarning
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from '@/lib/api-client';
import { cn, validateReceiptFile } from '@/lib/utils';
import { toast } from "sonner";
import { format } from "date-fns";
import type { MasterAccount, Bank, Receipt } from '@shared/types';
export function BankingPage() {
  const queryClient = useQueryClient();
  const [depositAmount, setDepositAmount] = useState("");
  const [receiptFile, setReceiptFile] = useState<string>("");
  const [newBank, setNewBank] = useState({ name: "", accountNumber: "", holderName: "" });
  const { data: master, isLoading } = useQuery({
    queryKey: ['master'],
    queryFn: () => api<MasterAccount>('/api/master'),
    refetchInterval: 5000
  });
  const { mutate: requestDeposit, isPending: isRequesting } = useMutation({
    mutationFn: (data: { amount: number; receiptFile: string }) => 
      api('/api/master/deposit', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      toast.success("Deposit Request Submitted for Audit");
      setDepositAmount("");
      setReceiptFile("");
      queryClient.invalidateQueries({ queryKey: ['master'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Request failed")
  });
  const { mutate: verifyDeposit, isPending: isVerifying } = useMutation({
    mutationFn: (data: { receiptId: string; action: 'approve' | 'reject' }) =>
      api('/api/master/verify-deposit', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: (_, variables) => {
      toast.success(`Deposit ${variables.action === 'approve' ? 'Approved' : 'Rejected'}`);
      queryClient.invalidateQueries({ queryKey: ['master'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    }
  });
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = await validateReceiptFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setReceiptFile(reader.result as string);
    reader.readAsDataURL(file);
  };
  const pendingReceipts = master?.receipts.filter(r => r.status === 'Pending' || r.status === 'Flagged') || [];
  const processedReceipts = master?.receipts.filter(r => r.status === 'Verified' || r.status === 'Rejected') || [];
  const pendingCredits = pendingReceipts.reduce((acc, curr) => acc + curr.amount, 0);
  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              Master Banking
            </h1>
            <p className="text-muted-foreground mt-1">Audit-driven liquidity management and point injection hub.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Audit Pipeline</span>
              <span className="text-xl font-black text-amber-500">+{pendingCredits.toLocaleString()} CR</span>
            </div>
            <Card className="glass-card px-6 py-4 border-primary/20 bg-primary/5 shadow-glow">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Master Balance</span>
                <span className="text-3xl font-black tabular-nums text-white">
                  {master?.balance.toLocaleString()} <span className="text-sm font-normal opacity-50">CR</span>
                </span>
              </div>
            </Card>
          </div>
        </div>
        <Tabs defaultValue="injection" className="w-full">
          <TabsList className="bg-muted/30 border border-primary/10 mb-8 p-1 h-12">
            <TabsTrigger value="injection" className="flex-1 h-10 gap-2"><ArrowUpRight className="h-4 w-4" /> Point Injection</TabsTrigger>
            <TabsTrigger value="queue" className="flex-1 h-10 gap-2 relative">
              <ShieldAlert className="h-4 w-4" /> Approval Queue
              {pendingReceipts.length > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-rose-500 h-5 w-5 p-0 flex items-center justify-center border-2 border-background animate-pulse">
                  {pendingReceipts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="banks" className="flex-1 h-10 gap-2"><CreditCard className="h-4 w-4" /> Bank Registry</TabsTrigger>
          </TabsList>
          <TabsContent value="injection" className="space-y-8 animate-in slide-up duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 glass-card border-primary/10">
                <CardHeader>
                  <CardTitle className="text-white">Request System Injection</CardTitle>
                  <CardDescription>Upload RM bank slip to request a credit top-up.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-muted-foreground">Deposit Amount (RM)</label>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          className="h-12 bg-background/50 text-xl font-black"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-muted-foreground">Upload Slip (Images only)</label>
                        <div className="flex flex-col gap-4">
                          <Input type="file" accept="image/*" onChange={handleFileChange} className="bg-background/50" />
                          {receiptFile && (
                            <div className="aspect-video rounded-xl bg-muted overflow-hidden border border-primary/20">
                              <img src={receiptFile} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs">
                          <ShieldCheck className="h-4 w-4" /> Security Protocol
                        </div>
                        <ul className="text-xs text-muted-foreground space-y-2 list-disc pl-4">
                          <li>Minimum injection: 100 CR</li>
                          <li>Amounts over 10,000 CR flagged for high-level audit</li>
                          <li>Base64 slip is encrypted and logged in DO</li>
                          <li>Manual verification required for all injections</li>
                        </ul>
                      </div>
                      <Button 
                        className="w-full h-12 btn-teal"
                        disabled={!depositAmount || !receiptFile || isRequesting}
                        onClick={() => requestDeposit({ amount: Number(depositAmount), receiptFile })}
                      >
                        {isRequesting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <><Plus className="h-4 w-4 mr-2" /> Submit Injection Request</>}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card border-primary/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2"><History className="h-5 w-5 text-primary" /> Recent History</CardTitle>
                </CardHeader>
                <div className="divide-y divide-primary/10">
                  {processedReceipts.slice(0, 5).map(r => (
                    <div key={r.id} className="p-4 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-black text-white">{r.amount.toLocaleString()} CR</div>
                        <div className="text-[10px] text-muted-foreground">{format(r.date, "MMM dd, HH:mm")}</div>
                      </div>
                      <Badge className={cn(
                        "text-[9px] font-black border-none h-5",
                        r.status === 'Verified' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                      )}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="queue" className="animate-in slide-up duration-300">
            <Card className="glass-card border-amber-500/20 bg-amber-500/[0.01]">
              <CardHeader className="bg-amber-500/5 border-b border-amber-500/10 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-amber-500" /> Pending Approval Queue
                  </CardTitle>
                  <CardDescription>Wait for slip verification before finalizing balance update.</CardDescription>
                </div>
                <Badge variant="outline" className="text-amber-500 border-amber-500/20">{pendingReceipts.length} Active Requests</Badge>
              </CardHeader>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-amber-500/5">
                    <TableRow className="border-amber-500/10">
                      <TableHead className="text-xs uppercase font-bold text-amber-500">Request ID</TableHead>
                      <TableHead className="text-xs uppercase font-bold text-amber-500">Amount</TableHead>
                      <TableHead className="text-xs uppercase font-bold text-amber-500">Timestamp</TableHead>
                      <TableHead className="text-xs uppercase font-bold text-amber-500 text-center">Audit Info</TableHead>
                      <TableHead className="text-right text-xs uppercase font-bold text-amber-500">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingReceipts.map((r) => (
                      <TableRow key={r.id} className="border-amber-500/5 hover:bg-amber-500/[0.02]">
                        <TableCell className="font-mono text-[10px] text-white uppercase">{r.id}</TableCell>
                        <TableCell className="font-black text-white text-lg tabular-nums">{r.amount.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span></TableCell>
                        <TableCell className="text-muted-foreground text-xs">{format(r.date, "MMM dd, HH:mm:ss")}</TableCell>
                        <TableCell className="text-center">
                          {r.status === 'Flagged' ? (
                            <Badge className="bg-rose-500 text-white animate-pulse border-none h-5 text-[9px] font-black">HIGH RISK</Badge>
                          ) : (
                            <Badge variant="outline" className="border-amber-500/20 text-amber-500 h-5 text-[9px]">PENDING</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" className="border-rose-500/20 text-rose-500 hover:bg-rose-500/10" onClick={() => verifyDeposit({ receiptId: r.id, action: 'reject' })} disabled={isVerifying}>
                              <XCircle className="h-4 w-4 mr-1" /> Reject
                            </Button>
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500" onClick={() => verifyDeposit({ receiptId: r.id, action: 'approve' })} disabled={isVerifying}>
                              <CheckCircle className="h-4 w-4 mr-1" /> Approve
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {pendingReceipts.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center py-20 italic text-muted-foreground">Queue is empty. No pending injections found.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="banks">
            <Card className="glass-card border-primary/10">
              <CardHeader>
                <CardTitle className="text-white">Global Bank Registry</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead>Bank Name</TableHead>
                    <TableHead>Account Details</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {master?.banks.map((bank) => (
                    <TableRow key={bank.id}>
                      <TableCell className="font-bold text-white">{bank.name}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-mono text-white">{bank.accountNumber}</span>
                          <span className="text-[10px] text-muted-foreground font-bold">{bank.holderName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge className="bg-emerald-500/10 text-emerald-500">ACTIVE</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}