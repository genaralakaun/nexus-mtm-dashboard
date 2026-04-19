import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Gamepad2,
  Download,
  Loader2,
  Calendar,
  DollarSign,
  Activity
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api-client';
import type { DashboardStats } from '@shared/types';
const PLATFORM_COLORS = ['#0d9488', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6'];
export function ReportsPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: () => api<DashboardStats>('/api/stats')
  });
  const profitHistory = [
    { name: 'Mon', profit: 450 }, { name: 'Tue', profit: 320 }, { name: 'Wed', profit: 600 },
    { name: 'Thu', profit: 890 }, { name: 'Fri', profit: 1200 }, { name: 'Sat', profit: 2100 },
    { name: 'Sun', profit: 1800 },
  ];
  const platformData = [
    { name: 'Mega888', value: stats?.retailVolume ? stats.retailVolume * 0.45 : 450000 },
    { name: 'Kiss918', value: stats?.retailVolume ? stats.retailVolume * 0.32 : 320000 },
    { name: 'PUBG', value: stats?.retailVolume ? stats.retailVolume * 0.12 : 120000 },
    { name: 'Mobile Legends', value: stats?.retailVolume ? stats.retailVolume * 0.11 : 85000 },
  ];
  const topWorkers = [
    { name: 'SkyWalker', ratio: 0.85, topup: 50000, withdraw: 42500 },
    { name: 'PixelPro', ratio: 0.72, topup: 30000, withdraw: 21600 },
    { name: 'EliteCoins', ratio: 0.45, topup: 80000, withdraw: 36000 },
    { name: 'NexusSub01', ratio: 0.92, topup: 12000, withdraw: 11040 },
  ];
  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
  const customTooltipStyle = { 
    backgroundColor: '#020617', 
    border: '1px solid #134e4a', 
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-primary" />
              P&L Intelligence
            </h1>
            <p className="text-muted-foreground mt-1">Net profit analysis and worker efficiency metrics.</p>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" className="border-primary/20 text-primary">
               <Calendar className="h-4 w-4 mr-2" /> Current Session
             </Button>
             <Button className="btn-teal">
               <Download className="h-4 w-4 mr-2" /> Download Report
             </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-card border-emerald-500/20 bg-emerald-500/5">
            <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Net System Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-white">RM {(stats?.netProfit ?? 0).toLocaleString()}</div>
              <p className="text-[10px] text-muted-foreground mt-1">Real-time yield from margins</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-primary">Aggregate Turnover</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-white">{(stats?.turnover ?? 0).toLocaleString()} <span className="text-xs">CR</span></div>
              <p className="text-[10px] text-muted-foreground mt-1">Total buy/sell volume</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-indigo-500/20 bg-indigo-500/5">
            <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-indigo-500">Retail Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-white">{(stats?.retailVolume ?? 0).toLocaleString()} <span className="text-xs">CR</span></div>
              <p className="text-[10px] text-muted-foreground mt-1">Direct end-user sales</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-rose-500/20 bg-rose-500/5">
            <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-rose-500">System Outflow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-white">{(stats?.creditsOut ?? 0).toLocaleString()} <span className="text-xs">CR</span></div>
              <p className="text-[10px] text-muted-foreground mt-1">Floating across workforce</p>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="glass-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-500" /> Net Profit Yield Trend
              </CardTitle>
              <CardDescription>Daily profit accruals from retail margins (RM)</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 h-[350px] min-h-[350px]">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={profitHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--primary) / 0.1)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={customTooltipStyle}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={4} dot={{ r: 4, fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-white">Platform Weight</CardTitle>
              <CardDescription>Volume distribution by game platform</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] min-h-[350px]">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={platformData}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {platformData.map((_, index) => <Cell key={index} fill={PLATFORM_COLORS[index % PLATFORM_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} itemStyle={{ color: '#fff' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        <Card className="glass-card overflow-hidden border-primary/10">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Worker Recycling Efficiency
            </CardTitle>
            <CardDescription>Ratio of withdrawals back into the system vs sales</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="text-xs uppercase font-bold">Node Name</TableHead>
                <TableHead className="text-xs uppercase font-bold">Total Topups</TableHead>
                <TableHead className="text-xs uppercase font-bold">Total Withdrawals</TableHead>
                <TableHead className="text-right text-xs uppercase font-bold">Recycle Ratio</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topWorkers.map((w, i) => (
                <TableRow key={i} className="hover:bg-primary/[0.02]">
                  <TableCell className="font-bold text-white">{w.name}</TableCell>
                  <TableCell className="text-indigo-400 font-mono text-sm">{w.topup.toLocaleString()}</TableCell>
                  <TableCell className="text-emerald-400 font-mono text-sm">{w.withdraw.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end">
                      <span className="font-black text-white">{(w.ratio * 100).toFixed(1)}%</span>
                      <div className="w-20 h-1 bg-muted rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${w.ratio * 100}%` }} />
                      </div>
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