import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Wallet, MessageSquare, Loader2, ShieldCheck, ShoppingBag, Share2, DollarSign, Copy, Activity, Lock, LayoutGrid, Users, ShieldAlert, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from '@/lib/api-client';
import { format } from 'date-fns';
import { toast } from "sonner";
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { RegisterCustomerModal } from "@/components/customers/RegisterCustomerModal";
import { CasinoAdminTab } from "@/components/customers/CasinoAdminTab";
import { cn, getWhatsAppUrl, getAlertMessage } from "@/lib/utils";
import type { Employee, Transaction, Customer } from '@shared/types';
export function AgentDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const workerId = searchParams.get('id');
  const activeTab = searchParams.get('tab') || 'overview';
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  // If no worker ID, redirect or show error
  useEffect(() => {
    if (!workerId) {
      toast.error("Access Link Invalid. Using Demo ID.");
      setSearchParams({ id: 'seed-worker-1', tab: 'overview' });
    }
  }, [workerId, setSearchParams]);
  const { data: dashboard, isLoading: isDashLoading } = useQuery({
    queryKey: ['worker-dashboard', workerId],
    queryFn: () => api<{ employee: Employee; recentTx: Transaction[]; volume: any[] }>(`/api/employees/${workerId}/dashboard`),
    refetchInterval: 5000,
    enabled: !!workerId
  });
  const { data: customers = [], isLoading: isCustLoading, refetch: refetchCustomers } = useQuery({
    queryKey: ['customers', workerId],
    queryFn: () => api<Customer[]>(`/api/customers?workerId=${workerId}`),
    enabled: !!workerId,
    refetchInterval: 10000
  });
  if (isDashLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground font-bold uppercase text-xs tracking-widest animate-pulse">Establishing Node Sync...</p>
    </div>
  );
  if (!dashboard?.employee) return (
    <div className="p-12 text-center max-w-md mx-auto">
      <div className="h-20 w-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <ShieldAlert className="h-10 w-10 text-rose-500" />
      </div>
      <h2 className="text-2xl font-black text-white">ACCESS DENIED</h2>
      <p className="text-muted-foreground mt-2 mb-6">This worker node has been terminated or the security token has expired.</p>
      <Button onClick={() => navigate('/')} className="w-full">Return to HQ</Button>
    </div>
  );
  const { employee, recentTx, volume } = dashboard;
  const isLocked = employee.status !== 'Active' || employee.kioskEnabled === false;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        {isLocked && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/95 backdrop-blur-xl">
            <Card className="max-w-md border-rose-500/30 bg-card/50 shadow-2xl p-4 text-center">
              <Lock className="h-16 w-16 text-rose-500 mx-auto mb-6" />
              <h2 className="text-3xl font-black text-rose-500 uppercase tracking-tighter">NODE SUSPENDED</h2>
              <p className="text-muted-foreground font-bold mt-4 px-4">
                {lang === 'EN' ? "Kiosk access is currently disabled by Master HQ." : "Akses kiosk telah dinyahaktifkan oleh Master HQ."}
              </p>
              <Button className="mt-8 bg-rose-600 hover:bg-rose-500 font-black h-12 w-full" onClick={() => navigate('/')}>RETURN HOME</Button>
            </Card>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass-card p-6 rounded-3xl border-primary/20">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary font-black text-2xl border border-primary/10">
              {employee.nama_penuh.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-white">{employee.nama_penuh}</h1>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[10px] font-black h-5 uppercase">Node Active</Badge>
              </div>
              <p className="text-xs text-muted-foreground font-mono mt-1 opacity-70">@{employee.username} | ID: {employee.id.slice(-8).toUpperCase()}</p>
            </div>
          </div>
          <Button className="btn-teal h-11 px-8 rounded-xl" onClick={() => setIsRegModalOpen(true)}>
            <ShoppingBag className="h-4 w-4 mr-2" /> {lang === 'EN' ? "Retail Top-up" : "Tambah Nilai Runcit"}
          </Button>
        </div>
        <Tabs value={activeTab} onValueChange={(v) => setSearchParams({ id: workerId!, tab: v })} className="w-full">
          <TabsList className="bg-muted/30 border border-primary/10 p-1 mb-8 h-12">
            <TabsTrigger value="overview" className="flex-1 h-10 gap-2 font-bold"><LayoutGrid className="h-4 w-4" /> {lang === 'EN' ? "Overview" : "Ringkasan"}</TabsTrigger>
            <TabsTrigger value="sales" className="flex-1 h-10 gap-2 font-bold"><Users className="h-4 w-4" /> {lang === 'EN' ? "Retail" : "Runcit"}</TabsTrigger>
            <TabsTrigger value="casino" className="flex-1 h-10 gap-2 font-bold"><Activity className="h-4 w-4" /> {lang === 'EN' ? "Casino" : "Kasino"}</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="space-y-8 animate-in slide-up duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="glass-card border-primary/20 bg-primary/[0.03] text-center flex flex-col items-center justify-center py-10">
                <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em] mb-2">{lang === 'EN' ? "Available Float" : "Baki Semasa"}</p>
                <div className="text-5xl font-black text-white tabular-nums drop-shadow-primary">{employee.balance.toLocaleString()}</div>
                <p className="text-[10px] text-muted-foreground mt-4 font-bold tracking-widest uppercase">System Credits (CR)</p>
              </Card>
              <Card className="md:col-span-2 glass-card border-primary/10 p-6">
                <CardHeader className="p-0 mb-6 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-black uppercase text-muted-foreground flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" /> {lang === 'EN' ? "Sales Performance" : "Prestasi Jualan"}
                  </CardTitle>
                </CardHeader>
                <div className="h-[140px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={volume}>
                      <defs>
                        <linearGradient id="colorNode" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} fill="url(#colorNode)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
            <Card className="glass-card border-primary/10">
              <CardHeader className="bg-primary/5 border-b border-primary/10"><CardTitle className="text-white text-lg font-black">{lang === 'EN' ? "Recent Activity" : "Aktiviti Terkini"}</CardTitle></CardHeader>
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow><TableHead className="text-xs font-black uppercase">Event</TableHead><TableHead className="text-xs font-black uppercase">Impact</TableHead><TableHead className="text-xs font-black uppercase">Time</TableHead><TableHead className="text-right text-xs font-black uppercase">Status</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {recentTx?.map((tx) => (
                    <TableRow key={tx.id} className="hover:bg-primary/[0.02]">
                      <TableCell className="font-bold text-white uppercase text-xs">{tx.type}</TableCell>
                      <TableCell className={cn("font-black tabular-nums", (tx.type === 'Credit' || tx.type === 'Deposit') ? "text-emerald-500" : "text-rose-500")}>
                        {tx.amount.toLocaleString()} CR
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">{format(tx.timestamp, "HH:mm, dd MMM")}</TableCell>
                      <TableCell className="text-right"><Badge variant="outline" className="text-[9px] border-emerald-500/20 text-emerald-500 h-5 px-2">SETTLED</Badge></TableCell>
                    </TableRow>
                  ))}
                  {(!recentTx || recentTx.length === 0) && (
                    <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic font-medium">No ledger events recorded in the last 24h.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
          <TabsContent value="sales" className="space-y-6 animate-in fade-in duration-300">
            <Card className="glass-card border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between border-b border-primary/10 pb-4 mb-4">
                <div><CardTitle className="text-white">Retail Buyer Network</CardTitle><CardDescription>Direct end-user nodes managed by this kiosk.</CardDescription></div>
                <Button variant="outline" size="sm" onClick={() => refetchCustomers()} disabled={isCustLoading} className="h-9 gap-2 border-primary/20"><Activity className={cn("h-4 w-4", isCustLoading && "animate-spin")} /> Refresh</Button>
              </CardHeader>
              <Table>
                <TableHeader className="bg-muted/20">
                  <TableRow><TableHead className="text-xs">Customer</TableHead><TableHead className="text-xs">Game Platform</TableHead><TableHead className="text-xs">Balance</TableHead><TableHead className="text-right text-xs">Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {isCustLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary opacity-20" /></TableCell></TableRow>
                  ) : customers.map((c) => (
                    <TableRow key={c.id} className="hover:bg-primary/5 transition-colors group border-primary/5">
                      <TableCell>
                        <div className="flex flex-col"><span className="font-black text-white group-hover:text-primary transition-colors">{c.phone}</span><span className="text-[10px] text-muted-foreground font-mono uppercase truncate max-w-[120px]">{c.gameId}</span></div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 text-[10px] font-black h-5 px-2 uppercase">{c.platform}</Badge></TableCell>
                      <TableCell className="font-black tabular-nums text-white">{c.balance.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-primary hover:bg-primary/20" onClick={() => window.open(getWhatsAppUrl(c.phone, "Nexus MTM ID Update..."), '_blank')}><Share2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {customers.length === 0 && !isCustLoading && (
                    <TableRow><TableCell colSpan={4} className="text-center py-16 text-muted-foreground italic">No buyer nodes registered.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
          <TabsContent value="casino" className="space-y-6 animate-in fade-in duration-300">
            <CasinoAdminTab customers={customers} workerId={workerId!} workerBalance={employee.balance} />
          </TabsContent>
        </Tabs>
      </div>
      <RegisterCustomerModal
        open={isRegModalOpen}
        onOpenChange={setIsRegModalOpen}
        workerId={workerId!}
        workerBalance={employee.balance}
      />
    </div>
  );
}