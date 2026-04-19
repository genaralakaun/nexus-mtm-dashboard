import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  UserSearch, Search, Loader2, ShieldAlert, AlertTriangle, 
  History, User, Activity, CheckCircle2, Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
export function FraudCheckPage() {
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const { data: results = [], isLoading, isFetching } = useQuery({
    queryKey: ['fraud-lookup', searchTerm],
    queryFn: () => api<any[]>(`/api/fraud/lookup?query=${searchTerm}`),
    enabled: searchTerm.length >= 3,
  });
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(query);
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-700">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <UserSearch className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">Cek ID Penipuan</h1>
          <p className="text-muted-foreground font-medium">
            Search for suspicious Game IDs, Phone Numbers, or Customer IDs across the entire global MTM network.
          </p>
        </div>
        <Card className="glass-card border-primary/20 bg-primary/[0.02] max-w-3xl mx-auto">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Enter Phone or Game ID (Min. 3 chars)..." 
                  className="pl-10 h-14 text-lg bg-background/50 font-bold border-primary/10 focus:border-primary/50"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Button type="submit" className="h-14 px-8 btn-teal" disabled={isLoading || query.length < 3}>
                {isFetching ? <Loader2 className="h-5 w-5 animate-spin" /> : "Search Node"}
              </Button>
            </form>
          </CardContent>
        </Card>
        {searchTerm.length >= 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-primary" />
                Audit Results for "{searchTerm}"
              </h2>
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 px-3 py-1 font-black">
                {results.length} MATCHES FOUND
              </Badge>
            </div>
            {results.length === 0 && !isLoading && (
              <Card className="glass-card p-20 text-center flex flex-col items-center">
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mb-4 opacity-50" />
                <h3 className="text-lg font-bold text-white">ID Not Found</h3>
                <p className="text-muted-foreground text-sm">No suspicious activity or registered accounts found with these credentials.</p>
              </Card>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {results.map((res, i) => (
                  <Card key={i} className="glass-card border-primary/10 hover:border-primary/30 group overflow-hidden">
                    <CardHeader className="bg-primary/5 border-b border-primary/10 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-background border border-primary/10 flex items-center justify-center font-black text-primary text-xl shadow-inner">
                          {res.phone.slice(-1)}
                        </div>
                        <div>
                          <CardTitle className="text-white text-lg">{res.phone}</CardTitle>
                          <CardDescription className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-widest text-muted-foreground">
                            <Activity className="h-3 w-3" /> Managed by: <span className="text-primary">{res.workerName}</span>
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className={cn(
                        "h-6 border-none px-3 font-black text-[10px]",
                        res.highAlertCount > 0 ? "bg-rose-500 text-white animate-pulse" : "bg-emerald-500/20 text-emerald-500"
                      )}>
                        {res.highAlertCount > 0 ? `RISK FLAG (${res.highAlertCount})` : 'LOW RISK'}
                      </Badge>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="grid grid-cols-3 divide-x divide-primary/10 bg-muted/20">
                        <div className="p-4 flex flex-col items-center">
                          <span className="text-[10px] font-black uppercase text-muted-foreground mb-1">Live Balance</span>
                          <span className="text-lg font-black text-white">{res.balance.toLocaleString()} CR</span>
                        </div>
                        <div className="p-4 flex flex-col items-center">
                          <span className="text-[10px] font-black uppercase text-muted-foreground mb-1">Platform</span>
                          <span className="text-sm font-black text-primary uppercase">{res.platform}</span>
                        </div>
                        <div className="p-4 flex flex-col items-center">
                          <span className="text-[10px] font-black uppercase text-muted-foreground mb-1">Game ID</span>
                          <span className="text-xs font-mono font-bold text-white truncate max-w-full">{res.gameId}</span>
                        </div>
                      </div>
                      <div className="p-4 border-t border-primary/10">
                        <div className="flex items-center gap-2 mb-3 text-[10px] font-black uppercase text-muted-foreground">
                          <History className="h-3.5 w-3.5 text-primary" /> Transaction Audit Trail
                        </div>
                        <div className="space-y-2">
                          {res.history.map((h: any) => (
                            <div key={h.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-background/30 border border-primary/5">
                              <span className="font-bold text-white uppercase">{h.type}</span>
                              <span className="text-muted-foreground font-medium">{format(h.timestamp, 'MMM dd, HH:mm')}</span>
                              <span className={cn("font-black tabular-nums", h.isHighAlert ? "text-rose-500" : "text-emerald-500")}>
                                {h.amount.toLocaleString()} CR
                              </span>
                            </div>
                          ))}
                          {res.history.length === 0 && (
                            <div className="text-center py-4 text-muted-foreground italic text-xs">No recent transaction records.</div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="space-y-6">
                <Card className="glass-card border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4" /> Risk Analysis Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">High Alert Density</span>
                        <span className="text-white font-bold">{results.reduce((acc, r) => acc + r.highAlertCount, 0)} Flags</span>
                      </div>
                      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-rose-500" style={{ width: '40%' }} />
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                       <div className="flex items-center gap-2 text-amber-500 font-bold text-xs">
                         <AlertTriangle className="h-4 w-4" /> Multi-Accounting Check
                       </div>
                       <p className="text-[10px] text-amber-600 font-medium leading-relaxed">
                         If multiple results appear for the same ID across different worker nodes, this may indicate organized fraud or account sharing.
                       </p>
                    </div>
                    <Button variant="outline" className="w-full border-primary/10 h-10 text-xs font-black uppercase">
                       Export Intelligence Log
                    </Button>
                  </CardContent>
                </Card>
                <Card className="glass-card border-primary/10 bg-primary/5">
                  <CardContent className="p-6 text-center space-y-4">
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto text-primary">
                      <Info className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">Audit Protocol</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      All searches are recorded in the Master Audit log. Misuse of the search utility for private data access is strictly monitored.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}