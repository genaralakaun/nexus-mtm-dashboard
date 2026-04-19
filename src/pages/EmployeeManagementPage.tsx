import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Search, Loader2, MoreVertical, RefreshCw, Copy, Trash2,
  AlertCircle, Zap, ZapOff, PlusCircle, MessageSquare, ShieldCheck, Share2,
  ListTodo, UserSearch
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api } from '@/lib/api-client';
import { PointRecallModal } from "@/components/employees/PointRecallModal";
import { TopUpWorkerModal } from "@/components/employees/TopUpWorkerModal";
import { BulkSharePanel } from "@/components/employees/BulkSharePanel";
import { WorkerCustomersDialog } from "@/components/employees/WorkerCustomersDialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn, getWhatsAppUrl } from "@/lib/utils";
import type { Employee, Transaction } from '@shared/types';
export function EmployeeManagementPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedEmpForRecall, setSelectedEmpForRecall] = useState<Employee | null>(null);
  const [selectedEmpForTopup, setSelectedEmpForTopup] = useState<Employee | null>(null);
  const [auditEmp, setAuditEmp] = useState<Employee | null>(null);
  const [killEmp, setKillEmp] = useState<Employee | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: () => api<Employee[]>('/api/employees')
  });
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => api<Transaction[]>('/api/transactions'),
    refetchInterval: 10000
  });
  const { mutate: updateStatus, isPending: isUpdating } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Employee['status'] }) =>
      api(`/api/employees/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      toast.success("Worker status updated");
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setKillEmp(null);
    }
  });
  const { mutate: toggleKiosk } = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      api(`/api/employees/${id}/kiosk`, { method: 'PATCH', body: JSON.stringify({ enabled }) }),
    onMutate: ({ id }) => setTogglingId(id),
    onSuccess: () => {
      toast.success("Kiosk access updated");
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onSettled: () => setTogglingId(null)
  });
  const handleSingleShare = (emp: Employee) => {
    const link = `${window.location.origin}/agent-dashboard?id=${emp.id}`;
    const message = `*Kiosk Anda*\nLink: ${link}\nLogin: ${emp.username}/[PASSWORD]\nSales/Topup/Withdraw Mega888/Kiss918 ready!`;
    window.open(getWhatsAppUrl(emp.no_telefon_1, message), '_blank');
  };
  const copyAgentPortal = (id: string) => {
    const url = `${window.location.origin}/agent-dashboard?id=${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Worker dashboard link copied!");
  };
  const filtered = employees.filter(e =>
    e.nama_penuh.toLowerCase().includes(search.toLowerCase()) ||
    e.username.toLowerCase().includes(search.toLowerCase())
  );
  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? filtered.map(e => e.id) : []);
  };
  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  const getHighCuciCount = (empId: string) => {
    const last24h = Date.now() - 24 * 60 * 60 * 1000;
    return transactions.filter(t => 
      t.isHighAlert && 
      t.receiverId === empId && 
      t.type === 'Withdraw' && 
      t.timestamp > last24h
    ).length;
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              Master Control Center
            </h1>
            <p className="text-muted-foreground mt-1">Regulate employee access, credit flows, and security protocols.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <Button className="btn-teal h-11" onClick={() => navigate('/fraud-check')}>
              <UserSearch className="h-4 w-4 mr-2" /> {lang === 'EN' ? "Check Fraud ID" : "Cek ID Penipuan"}
            </Button>
            <div className="relative w-full md:w-[350px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter workforce by name/username..."
                className="pl-9 bg-secondary/30 h-11 border-primary/10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
        <Card className="shadow-soft overflow-hidden border-primary/10 glass-card">
          <CardHeader className="bg-primary/[0.02] border-b border-primary/10">
            <CardTitle className="text-white">Active Workforce Hierarchy</CardTitle>
            <CardDescription>Managing {employees.length} registered nodes in the MTM network.</CardDescription>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedIds.length === filtered.length && filtered.length > 0}
                      onCheckedChange={(v) => toggleSelectAll(!!v)}
                    />
                  </TableHead>
                  <TableHead className="text-xs uppercase font-bold">Node Profile</TableHead>
                  <TableHead className="text-xs uppercase font-bold text-center">Kiosk (Casino)</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Float Balance</TableHead>
                  <TableHead className="text-xs uppercase font-bold text-center">Audit Status</TableHead>
                  <TableHead className="text-xs uppercase font-bold">Status</TableHead>
                  <TableHead className="text-right text-xs uppercase font-bold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-20"><Loader2 className="mx-auto h-10 w-10 animate-spin text-primary opacity-20" /></TableCell></TableRow>
                ) : filtered.map((emp) => {
                  const highCuciCount = getHighCuciCount(emp.id);
                  return (
                  <TableRow key={emp.id} className={cn(
                    "group border-primary/5 hover:bg-primary/[0.02] transition-colors",
                    selectedIds.includes(emp.id) && "bg-primary/[0.05]"
                  )}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(emp.id)}
                        onCheckedChange={() => toggleSelect(emp.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-black text-white group-hover:text-primary transition-colors">{emp.nama_penuh}</span>
                        <span className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase">@{emp.username}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                       <div className="flex flex-col items-center gap-1.5">
                        <Switch
                          checked={emp.kioskEnabled}
                          onCheckedChange={(v) => toggleKiosk({ id: emp.id, enabled: v })}
                          disabled={togglingId === emp.id}
                        />
                        <div className="flex items-center gap-1 text-[9px] font-black uppercase">
                           {emp.kioskEnabled ? (
                             <><Zap className="h-2.5 w-2.5 text-primary" /> ENABLED</>
                           ) : (
                             <><ZapOff className="h-2.5 w-2.5 text-rose-500" /> DISABLED</>
                           )}
                        </div>
                       </div>
                    </TableCell>
                    <TableCell className="font-black tabular-nums text-white">
                      {emp.balance.toLocaleString()} <span className="text-[10px] font-normal text-muted-foreground">CR</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {highCuciCount > 3 ? (
                        <Badge className="bg-rose-500/20 text-rose-500 border-none px-2 h-5 text-[9px] font-black animate-pulse">
                          HIGH CUCI ALERT ({highCuciCount})
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 bg-emerald-500/5 h-5 text-[9px] font-bold">
                          CLEAR
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={
                        emp.status === 'Active' ? "bg-emerald-500/10 text-emerald-500 border-none" :
                        emp.status === 'Pending' ? "bg-amber-500/10 text-amber-500 border-none" :
                        "bg-rose-500/10 text-rose-500 border-none font-bold"
                      }>
                        {emp.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-white" disabled={isUpdating}>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 glass border-primary/20">
                          <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">Management Ops</DropdownMenuLabel>
                          <DropdownMenuItem className="text-primary font-bold" onClick={() => setAuditEmp(emp)}>
                            <ListTodo className="mr-2 h-4 w-4" /> Audit Customers
                          </DropdownMenuItem>
                          {emp.status === 'Pending' && (
                            <DropdownMenuItem className="text-emerald-500 font-bold" onClick={() => updateStatus({ id: emp.id, status: 'Active' })}>
                              <ShieldCheck className="mr-2 h-4 w-4" /> Approve Account
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-primary font-bold" onClick={() => setSelectedEmpForTopup(emp)}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Top-up Credits
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSelectedEmpForRecall(emp)}>
                            <RefreshCw className="mr-2 h-4 w-4" /> Recall Credits
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleSingleShare(emp)}>
                            <Share2 className="mr-2 h-4 w-4" /> Share WhatsApp
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => copyAgentPortal(emp.id)}>
                            <Copy className="mr-2 h-4 w-4" /> Copy Access Link
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-primary/10" />
                          <DropdownMenuItem className="text-rose-500 font-bold" onClick={() => setKillEmp(emp)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Terminate Node
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
      <BulkSharePanel
        selectedIds={selectedIds}
        employees={employees}
        onClear={() => setSelectedIds([])}
      />
      <PointRecallModal
        employee={selectedEmpForRecall}
        open={!!selectedEmpForRecall}
        onOpenChange={(open) => !open && setSelectedEmpForRecall(null)}
      />
      <TopUpWorkerModal
        employee={selectedEmpForTopup}
        open={!!selectedEmpForTopup}
        onOpenChange={(open) => !open && setSelectedEmpForTopup(null)}
      />
      <WorkerCustomersDialog
        employee={auditEmp}
        open={!!auditEmp}
        onOpenChange={(open) => !open && setAuditEmp(null)}
      />
      <AlertDialog open={!!killEmp} onOpenChange={() => setKillEmp(null)}>
        <AlertDialogContent className="glass border-destructive/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" /> Confirm Account Termination
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to terminate the account for <strong>{killEmp?.nama_penuh}</strong>.
              This will freeze their credit balance and revoke all system access immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-white/10 hover:bg-white/10">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90 text-white"
              onClick={() => killEmp && updateStatus({ id: killEmp.id, status: 'Terminated' })}
            >
              Terminate Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}