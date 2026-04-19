import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Filter, MoreHorizontal, UserPlus, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { api } from '@/lib/api-client';
import { RegisterAgentSheet } from "@/components/network/RegisterAgentSheet";
import type { Agent } from '@shared/types';
export function AgentNetworkPage() {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { data: agents = [], isLoading, refetch } = useQuery({
    queryKey: ['agents'],
    queryFn: () => api<Agent[]>('/api/agents')
  });
  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(search.toLowerCase()) ||
    agent.id.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Agent Network</h1>
            <p className="text-muted-foreground">Manage your distributor hierarchy.</p>
          </div>
          <Button className="btn-gradient" onClick={() => setIsRegisterOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" /> Register New Agent
          </Button>
        </div>
        <Card className="shadow-soft border-border/50">
          <CardHeader className="pb-3 border-b border-border/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:w-[350px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search agents..."
                  className="pl-9 bg-secondary/50"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                Total: {agents.length} Agents
              </div>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead>Agent Profile</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                ) : filteredAgents.map((agent) => (
                  <TableRow key={agent.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">{agent.name.charAt(0)}</div>
                        <div className="flex flex-col">
                          <span className="font-medium">{agent.name}</span>
                          <span className="text-2xs text-muted-foreground font-mono">{agent.id.slice(0, 8)}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{agent.tier}</Badge></TableCell>
                    <TableCell className="font-bold tabular-nums">{agent.balance.toLocaleString()} <span className="text-2xs text-muted-foreground font-normal">CR</span></TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "px-2 py-0.5 border-none text-[10px] uppercase font-semibold",
                        agent.status === 'Active' ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                      )}>{agent.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
      <RegisterAgentSheet open={isRegisterOpen} onOpenChange={setIsRegisterOpen} onSuccess={() => refetch()} />
    </div>
  );
}