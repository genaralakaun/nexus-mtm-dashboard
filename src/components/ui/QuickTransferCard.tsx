import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Loader2, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Agent } from "@shared/types";
export function QuickTransferCard() {
  const queryClient = useQueryClient();
  const [agentId, setAgentId] = useState("");
  const [amount, setAmount] = useState("");
  const { data: agents = [] } = useQuery({
    queryKey: ['agents', 'transfer-list'],
    queryFn: () => api<Agent[]>('/api/agents')
  });
  const { mutate: transfer, isPending } = useMutation({
    mutationFn: (data: { receiverId: string; amount: number }) =>
      api('/api/transactions/transfer', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      toast.success("Transfer Successful");
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Transfer failed");
    }
  });
  const handleTransfer = () => {
    if (!agentId || !amount) return toast.error("Fill in all fields");
    transfer({ receiverId: agentId, amount: Number(amount) });
  };
  return (
    <Card className="shadow-soft border-primary/20 bg-gradient-to-br from-background to-secondary/30 relative overflow-hidden group">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="h-4 w-4 text-primary" /> Quick Transfer
        </CardTitle>
        <CardDescription>Instantly distribute credits</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase text-muted-foreground">Recipient</Label>
          <Select onValueChange={setAgentId} value={agentId}>
            <SelectTrigger className="h-11 bg-background/50">
              <SelectValue placeholder="Select agent..." />
            </SelectTrigger>
            <SelectContent>
              {agents.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase text-muted-foreground">Amount</Label>
          <div className="relative">
            <Input
              type="number"
              className="h-11 text-lg font-bold bg-background/50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">CR</div>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/10 flex gap-2">
          <Info className="h-4 w-4 text-indigo-500 shrink-0" />
          <p className="text-[10px] text-indigo-600 font-medium">Transfers are settled instantly across the DO network.</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full h-11 btn-gradient" disabled={isPending} onClick={handleTransfer}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Credits"}
        </Button>
      </CardFooter>
    </Card>
  );
}