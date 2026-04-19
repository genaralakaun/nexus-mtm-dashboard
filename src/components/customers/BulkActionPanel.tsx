import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  X, 
  Loader2, 
  AlertTriangle,
  Zap,
  CheckCircle
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
interface BulkActionPanelProps {
  selectedIds: string[];
  onClear: () => void;
  workerId: string;
  workerBalance: number;
  onSuccess: () => void;
}
export function BulkActionPanel({ selectedIds, onClear, workerId, workerBalance, onSuccess }: BulkActionPanelProps) {
  const [amount, setAmount] = useState<string>("100");
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  const totalImpact = Number(amount) * selectedIds.length;
  const isOverBalance = totalImpact > workerBalance;
  const { mutate: executeBulk, isPending } = useMutation({
    mutationFn: (type: 'topup' | 'withdraw') => 
      api('/api/customers/bulk-action', {
        method: 'POST',
        body: JSON.stringify({
          customerIds: selectedIds,
          amount: Number(amount),
          type,
          workerId
        })
      }),
    onSuccess: (data: any) => {
      toast.success(lang === 'EN' 
        ? `Successfully processed ${data.processed} of ${data.total} IDs` 
        : `Berjaya memproses ${data.processed} daripada ${data.total} ID`);
      onSuccess();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Bulk action failed")
  });
  if (selectedIds.length === 0) return null;
  const presets = [50, 100, 500, 1000];
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 animate-in slide-in-from-bottom-10 duration-500 z-50">
      <div className="glass p-6 rounded-3xl border-primary/40 shadow-glow-lg flex flex-col md:flex-row items-center gap-6">
        <div className="flex items-center gap-4 border-r border-primary/10 pr-6 mr-2">
            <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary relative">
                <Zap className="h-6 w-6" />
                <Badge className="absolute -top-2 -right-2 h-6 w-6 p-0 flex items-center justify-center bg-primary text-white border-2 border-background">
                    {selectedIds.length}
                </Badge>
            </div>
            <div className="hidden lg:block">
                <div className="text-xs font-black uppercase text-muted-foreground tracking-widest">{lang === 'EN' ? "Bulk Selector" : "Pemilih Pukal"}</div>
                <Button variant="link" className="p-0 h-auto text-rose-500 text-[10px] font-bold uppercase" onClick={onClear}>
                   <X className="h-3 w-3 mr-1" /> {lang === 'EN' ? "Clear Selection" : "Kosongkan Pilihan"}
                </Button>
            </div>
        </div>
        <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2">
                {presets.map(p => (
                    <Button 
                        key={p} 
                        variant="outline" 
                        size="sm" 
                        className={cn("h-7 text-[10px] font-black border-primary/20", Number(amount) === p && "bg-primary text-white border-primary")}
                        onClick={() => setAmount(p.toString())}
                    >
                        {p} CR
                    </Button>
                ))}
            </div>
            <div className="relative">
                <Input 
                   type="number"
                   className="h-12 bg-background/50 border-primary/20 font-black text-xl pl-4 pr-12"
                   value={amount}
                   onChange={(e) => setAmount(e.target.value)}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-primary uppercase">CREDITS</div>
            </div>
        </div>
        <div className="flex flex-col gap-2 min-w-[200px]">
            <div className="flex items-center justify-between text-[10px] font-black uppercase mb-1">
                <span className="text-muted-foreground">{lang === 'EN' ? "Total Impact" : "Jumlah Impak"}</span>
                <span className={cn(isOverBalance ? "text-rose-500" : "text-white")}>{totalImpact.toLocaleString()} CR</span>
            </div>
            <div className="flex gap-2">
                <Button 
                    className="flex-1 h-12 btn-teal bg-emerald-600 hover:bg-emerald-500" 
                    disabled={isPending || isOverBalance}
                    onClick={() => executeBulk('topup')}
                >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ArrowUpCircle className="h-4 w-4 mr-2" /> {lang === 'EN' ? "TOPUP" : "TOPUP"}</>}
                </Button>
                <Button 
                    variant="outline" 
                    className="flex-1 h-12 border-rose-500/30 text-rose-500 hover:bg-rose-500/10 font-black"
                    disabled={isPending}
                    onClick={() => {
                        if (confirm(lang === 'EN' ? `Confirm Bulk CUCI for ${selectedIds.length} players?` : `Sahkan CUCI Pukal untuk ${selectedIds.length} pemain?`)) {
                            executeBulk('withdraw');
                        }
                    }}
                >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ArrowDownCircle className="h-4 w-4 mr-2" /> {lang === 'EN' ? "CUCI" : "CUCI"}</>}
                </Button>
            </div>
            {isOverBalance && (
                <div className="text-[9px] text-rose-500 font-bold flex items-center justify-center gap-1 animate-pulse">
                    <AlertTriangle className="h-3 w-3" /> {lang === 'EN' ? "INSUFFICIENT BALANCE" : "BAKI TIDAK MENCUKUPI"}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}