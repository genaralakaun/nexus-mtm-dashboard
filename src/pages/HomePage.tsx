import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  ArrowUpRight,
  Wallet,
  Clock,
  TrendingUp,
  Loader2,
  Zap,
  Activity,
  DollarSign
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { QuickTransferCard } from "@/components/ui/QuickTransferCard";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import type { Transaction } from '@shared/types';
const MOCK_CHART_DATA = [
  { name: 'Mon', value: 4000 }, { name: 'Tue', value: 3000 }, { name: 'Wed', value: 5000 },
  { name: 'Thu', value: 2780 }, { name: 'Fri', value: 1890 }, { name: 'Sat', value: 2390 },
  { name: 'Sun', value: 3490 },
];
export function HomePage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: () => api<{ totalRevenue: number; netProfit: number; activeAgents: number; creditsOut: number; pendingRequests: number; masterBalance: number; turnover: number }>('/api/stats'),
    refetchInterval: 5000
  });
  const { data: transactions, isLoading: txLoading } = useQuery({
    queryKey: ['transactions', 'recent'],
    queryFn: () => api<Transaction[]>('/api/transactions'),
    refetchInterval: 5000
  });
  const recentTx = transactions?.slice(0, 5) || [];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Activity className="h-8 w-8 text-primary" />
              Nexus HQ Command
            </h1>
            <p className="text-muted-foreground mt-1">Real-time oversight of MTM credit flows and network health.</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={cn(
              "h-10 px-4 border-emerald-500/30 text-emerald-500 bg-emerald-500/5 font-black flex gap-2 items-center transition-all duration-300",
              stats?.masterBalance && "animate-pulse"
            )}>
              <DollarSign className="h-4 w-4" /> MASTER BAKI: {stats?.masterBalance?.toLocaleString() || '---'}
            </Badge>
            <Badge variant="outline" className="h-10 px-4 border-primary/30 text-primary bg-primary/5 font-bold">
              <Zap className="h-3 w-3 mr-2 fill-primary" /> LIVE SYSTEM
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Net Profit', value: `${(stats?.netProfit ?? 0).toLocaleString()}`, icon: Wallet, color: 'text-emerald-500', sub: 'System Yield' },
            { label: 'System Turnover', value: `${((stats?.turnover || 0) / 1000).toFixed(1)}k`, icon: Activity, color: 'text-indigo-500', sub: 'Gross Volume' },
            { label: 'Credits Out', value: `${((stats?.creditsOut || 0) / 1000).toFixed(1)}k`, icon: TrendingUp, color: 'text-primary', sub: 'In Circulation' },
            { label: 'Network Alert', value: stats?.pendingRequests, icon: Clock, color: 'text-rose-500', sub: 'Action Required' },
          ].map((item, i) => (
            <Card key={i} className="glass-card border-primary/5 hover:border-primary/20 transition-all group">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{item.label}</CardTitle>
                <item.icon className={`h-4 w-4 ${item.color} group-hover:scale-110 transition-transform`} />
              </CardHeader>
              <CardContent>
                {statsLoading ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : (
                  <>
                    <div className="text-2xl font-black text-white">{item.value}</div>
                    <p className="text-[10px] mt-1 font-bold text-muted-foreground flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1 text-emerald-500" /> {item.sub}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 glass-card border-primary/10">
            <CardHeader>
              <CardTitle className="text-white text-lg font-bold">Credit Distribution Trend</CardTitle>
              <CardDescription>Daily volume of credits across the network</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full h-[350px] pt-0 min-h-[350px]">
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={MOCK_CHART_DATA}>
                    <defs>
                      <linearGradient id="colorHome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--primary) / 0.1)" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{fontSize: 11, fill: 'hsl(var(--muted-foreground))', fontWeight: 600}}
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#020617', border: '1px solid #134e4a', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: '#fff', fontSize: '12px' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorHome)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          <div className="hover:shadow-glow transition-all rounded-2xl">
            <QuickTransferCard />
          </div>
        </div>
        <Card className="glass-card overflow-hidden border-primary/10">
          <CardHeader className="bg-primary/[0.02]">
            <CardTitle className="text-white">Recent Network Activity</CardTitle>
            <CardDescription>Direct feed of global credit movements</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader className="bg-primary/5">
              <TableRow>
                <TableHead className="text-xs uppercase tracking-wider">Recipient</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Amount</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Type</TableHead>
                <TableHead className="text-right text-xs uppercase tracking-wider">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" /></TableCell></TableRow>
              ) : recentTx.map((txn) => (
                <TableRow key={txn.id} className="hover:bg-primary/[0.02] border-primary/5">
                  <TableCell>
                    <div className="font-bold text-white">{txn.receiverName}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{txn.id.split('-')[0]}</div>
                  </TableCell>
                  <TableCell className={txn.type === 'Withdraw' || txn.type === 'Recall' ? "text-rose-400 font-black tabular-nums" : "text-emerald-400 font-black tabular-nums"}>
                    {txn.type === 'Withdraw' || txn.type === 'Recall' ? '-' : '+'}{txn.amount.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] h-5 border-indigo-500/30 text-indigo-400 bg-indigo-500/5 uppercase">{txn.type}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-emerald-500">SETTLED</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}