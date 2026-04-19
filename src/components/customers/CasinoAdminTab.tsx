import React, { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Gamepad2, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  MoreHorizontal,
  Zap,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { ResetCredentialsForm } from "./ResetCredentialsForm";
import { BulkActionPanel } from "./BulkActionPanel";
import type { Customer, GamePlatform } from '@shared/types';
interface CasinoAdminTabProps {
  customers: Customer[];
  workerId: string;
  workerBalance: number;
}
export function CasinoAdminTab({ customers, workerId, workerBalance }: CasinoAdminTabProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<GamePlatform | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  const filtered = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch = c.phone.includes(search) || c.gameId.toLowerCase().includes(search.toLowerCase());
      const matchesPlatform = platformFilter === 'all' || c.platform === platformFilter;
      return matchesSearch && matchesPlatform;
    });
  }, [customers, search, platformFilter]);
  const { mutate: toggleVerify } = useMutation({
    mutationFn: ({ id, verified }: { id: string; verified: boolean }) =>
      api(`/api/customers/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ verified }) }),
    onSuccess: () => {
      toast.success(lang === 'EN' ? "Verification updated" : "Pengesahan dikemaskini");
      queryClient.invalidateQueries({ queryKey: ['customers', workerId] });
    }
  });
  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? filtered.map(c => c.id) : []);
  };
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  const getThemeColor = () => {
    if (platformFilter === 'Mega888') return 'text-teal-500 border-teal-500/20';
    if (platformFilter === 'Kiss918') return 'text-purple-500 border-purple-500/20';
    return 'text-primary border-primary/20';
  };
  return (
    <div className="space-y-6">
      <ResetCredentialsForm workerId={workerId} lang={lang} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className={cn("glass-card border-l-4", platformFilter === 'Mega888' ? "border-l-teal-500" : "border-l-transparent")}>
          <Button 
            variant="ghost" 
            className="w-full h-full p-4 flex flex-col items-center justify-center gap-2 hover:bg-teal-500/5"
            onClick={() => setPlatformFilter(platformFilter === 'Mega888' ? 'all' : 'Mega888')}
          >
            <Zap className={cn("h-6 w-6", platformFilter === 'Mega888' ? "text-teal-500" : "text-muted-foreground")} />
            <span className="text-xs font-black">MEGA888</span>
          </Button>
        </Card>
        <Card className={cn("glass-card border-l-4", platformFilter === 'Kiss918' ? "border-l-purple-500" : "border-l-transparent")}>
           <Button 
            variant="ghost" 
            className="w-full h-full p-4 flex flex-col items-center justify-center gap-2 hover:bg-purple-500/5"
            onClick={() => setPlatformFilter(platformFilter === 'Kiss918' ? 'all' : 'Kiss918')}
          >
            <Gamepad2 className={cn("h-6 w-6", platformFilter === 'Kiss918' ? "text-purple-500" : "text-muted-foreground")} />
            <span className="text-xs font-black">KISS918</span>
          </Button>
        </Card>
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder={lang === 'EN' ? "Search IDs / Phones..." : "Cari ID / Telefon..."}
            className="pl-10 h-full bg-secondary/30 border-primary/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <Card className="glass-card overflow-hidden border-primary/10">
        <CardHeader className="bg-primary/5 border-b border-primary/10 flex flex-row items-center justify-between">
           <div>
             <CardTitle className="text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> 
                {lang === 'EN' ? "Kiosk Admin Casino" : "Pentadbir Kiosk Kasino"}
             </CardTitle>
             <CardDescription>
                {platformFilter === 'all' ? (lang === 'EN' ? "Managing all platform IDs" : "Mengurus semua ID platform") : `${lang === 'EN' ? 'Filtering' : 'Tapis'}: ${platformFilter}`}
             </CardDescription>
           </div>
           <div className="flex items-center gap-2">
              <Badge variant="outline" className="h-6 border-emerald-500/20 text-emerald-500 bg-emerald-500/5">
                {filtered.length} {lang === 'EN' ? "IDS" : "ID"}
              </Badge>
           </div>
        </CardHeader>
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={selectedIds.length === filtered.length && filtered.length > 0}
                  onCheckedChange={(v) => handleSelectAll(!!v)}
                />
              </TableHead>
              <TableHead className="text-xs font-bold uppercase">{lang === 'EN' ? "Player Node" : "Node Pemain"}</TableHead>
              <TableHead className="text-xs font-bold uppercase">{lang === 'EN' ? "Platform" : "Platform"}</TableHead>
              <TableHead className="text-xs font-bold uppercase">{lang === 'EN' ? "Balance" : "Baki"}</TableHead>
              <TableHead className="text-xs font-bold uppercase text-center">{lang === 'EN' ? "Verified" : "Disahkan"}</TableHead>
              <TableHead className="text-right text-xs font-bold uppercase">{lang === 'EN' ? "Actions" : "Tindakan"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id} className={cn("hover:bg-primary/[0.02] border-primary/5", selectedIds.includes(c.id) && "bg-primary/[0.05]")}>
                <TableCell>
                   <Checkbox 
                    checked={selectedIds.includes(c.id)}
                    onCheckedChange={() => toggleSelect(c.id)}
                   />
                </TableCell>
                <TableCell>
                   <div className="flex flex-col">
                      <span className="font-black text-white">{c.phone}</span>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">{c.gameId}</span>
                   </div>
                </TableCell>
                <TableCell>
                   <Badge variant="outline" className={cn(
                     "text-[9px] font-black h-5 border-none",
                     c.platform === 'Mega888' ? "bg-teal-500/10 text-teal-500" : "bg-purple-500/10 text-purple-500"
                   )}>
                     {c.platform}
                   </Badge>
                </TableCell>
                <TableCell className="font-black tabular-nums text-white">
                   {c.balance.toLocaleString()} <span className="text-[10px] font-normal opacity-50">CR</span>
                </TableCell>
                <TableCell className="text-center">
                   <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn("h-8 w-8 rounded-full transition-all", c.isVerified ? "text-emerald-500 bg-emerald-500/10" : "text-muted-foreground hover:bg-primary/10")}
                    onClick={() => toggleVerify({ id: c.id, verified: !c.isVerified })}
                   >
                     {c.isVerified ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4 opacity-30" />}
                   </Button>
                </TableCell>
                <TableCell className="text-right">
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-muted-foreground italic">
                        {lang === 'EN' ? "No IDs found for this criteria." : "Tiada ID ditemui untuk kriteria ini."}
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
      <BulkActionPanel 
        selectedIds={selectedIds} 
        onClear={() => setSelectedIds([])}
        workerId={workerId}
        workerBalance={workerBalance}
        onSuccess={() => {
            setSelectedIds([]);
            queryClient.invalidateQueries({ queryKey: ['customers', workerId] });
            queryClient.invalidateQueries({ queryKey: ['worker-dashboard', workerId] });
        }}
      />
    </div>
  );
}