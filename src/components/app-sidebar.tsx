import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  Shield,
  Zap,
  Globe,
  MessageSquare,
  ShoppingBag,
  ShieldAlert,
  Languages,
  Building2,
  BarChart3,
  UserSearch,
  ClipboardList
} from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarSeparator,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
interface NavItem {
  title: string;
  icon: React.ElementType;
  url: string;
  params?: string;
  badgeKey?: keyof StatsData;
}
interface StatsData {
  totalRevenue: number;
  activeAgents: number;
  creditsOut: number;
  pendingRequests: number;
  highAlertCount: number;
  masterBalance: number;
}
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'EN');
  const isAgentMode = location.pathname.includes('/agent-dashboard');
  const workerId = searchParams.get('id');
  const toggleLang = () => {
    const next = lang === 'EN' ? 'BM' : 'EN';
    setLang(next);
    localStorage.setItem('lang', next);
  };
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: () => api<StatsData>('/api/stats'),
    refetchInterval: 5000,
    enabled: !isAgentMode
  });
  const { data: workerStats } = useQuery({
    queryKey: ['worker-sidebar', workerId],
    queryFn: () => api<{ employee: { balance: number } }>(`/api/employees/${workerId}/dashboard`),
    refetchInterval: 5000,
    enabled: isAgentMode && !!workerId
  });
  const adminNav: NavItem[] = React.useMemo(() => [
    { title: lang === 'EN' ? "Dashboard" : "Papan Utama", icon: LayoutDashboard, url: "/" },
    { title: lang === 'EN' ? "Agent Network" : "Rangkaian Agen", icon: Users, url: "/network" },
    { title: lang === 'EN' ? "Banking" : "Perbankan", icon: Building2, url: "/banking" },
    { title: lang === 'EN' ? "Transaction Ledger" : "Lejar Transaksi", icon: Activity, url: "/ledger" },
    { title: lang === 'EN' ? "Audit Queue" : "Giliran Audit", icon: ShieldAlert, url: "/audit", badgeKey: 'highAlertCount' as keyof StatsData },
  ], [lang]);
  const agentNav: NavItem[] = React.useMemo(() => [
    { title: lang === 'EN' ? "My Overview" : "Ringkasan Saya", icon: LayoutDashboard, url: "/agent-dashboard", params: "tab=overview" },
    { title: lang === 'EN' ? "Customer Sales" : "Jualan Pelanggan", icon: ShoppingBag, url: "/agent-dashboard", params: "tab=sales" },
    { title: lang === 'EN' ? "Casino Control" : "Kawalan Kasino", icon: Activity, url: "/agent-dashboard", params: "tab=casino" },
    { title: lang === 'EN' ? "Support" : "Sokongan", icon: MessageSquare, url: "/support" },
  ], [lang]);
  const currentBalance = isAgentMode
    ? (workerStats?.employee?.balance ?? 0)
    : (stats?.masterBalance ?? 0);
  return (
    <Sidebar className="border-r border-primary/10 bg-sidebar transition-all duration-300 ease-in-out">
      <SidebarHeader className="p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shadow-primary ring-2 ring-primary/20">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tight uppercase text-white leading-none">Nexus MTM</span>
              <span className="text-[10px] text-primary font-bold tracking-widest uppercase mt-1">
                {isAgentMode ? (lang === 'EN' ? "Agent Portal" : "Portal Agen") : (lang === 'EN' ? "Master Panel" : "Panel Master")}
              </span>
            </div>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex flex-col gap-1 shadow-inner relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-1 opacity-20">
            <Globe className="h-10 w-10 text-primary -mr-3 -mt-3" />
          </div>
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider flex items-center gap-1 relative z-10">
            {isAgentMode ? (lang === 'EN' ? "My Balance" : "Baki Saya") : (lang === 'EN' ? "Master Float" : "Baki Master")}
          </span>
          <div className="flex items-center justify-between relative z-10">
            <span key={currentBalance} className="text-xl font-black tabular-nums text-white animate-in zoom-in-95 duration-300">
              {currentBalance.toLocaleString()}
            </span>
            <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 text-[9px] px-2 py-0 h-4 font-black">
              LIVE
            </Badge>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <ScrollArea className="h-full">
          <SidebarGroup className="px-3">
            <SidebarGroupLabel className="px-3 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
              {lang === 'EN' ? "Main Navigation" : "Navigasi Utama"}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1">
              {(isAgentMode ? agentNav : adminNav).map((item) => {
                const baseParams = isAgentMode && workerId ? `id=${workerId}` : '';
                const finalUrl = item.params
                  ? `${item.url}?${[baseParams, item.params].filter(Boolean).join('&')}`
                  : `${item.url}${baseParams ? `?${baseParams}` : ''}`;
                const isActive = location.pathname === item.url && (!item.params || searchParams.get('tab') === item.params.split('=')[1]);
                const badgeValue = item.badgeKey && stats ? Number(stats[item.badgeKey as keyof StatsData]) : 0;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        "transition-all duration-300 h-11 rounded-xl px-4",
                        isActive
                          ? "bg-primary/20 text-white font-black border-l-4 border-primary shadow-sm"
                          : "text-muted-foreground hover:bg-primary/5 hover:text-primary hover:translate-x-1"
                      )}
                    >
                      <Link to={finalUrl}>
                        <item.icon className={cn("size-4 mr-3 shrink-0", isActive && "text-primary")} />
                        <span className="flex-1">{item.title}</span>
                        {badgeValue > 0 && (
                          <span className="relative flex h-5 w-5 items-center justify-center">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75"></span>
                            <Badge className="relative h-4 min-w-4 p-0 flex items-center justify-center bg-destructive text-[10px] font-black border-none">
                              {badgeValue}
                            </Badge>
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
          {!isAgentMode && (
            <>
              <SidebarSeparator className="mx-6 opacity-10 my-4" />
              <SidebarGroup className="px-3">
                <SidebarGroupLabel className="px-3 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                  {lang === 'EN' ? "System Management" : "Pengurusan Sistem"}
                </SidebarGroupLabel>
                <SidebarMenu className="px-1 mt-3 gap-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/employees"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/employees">
                        <Shield className="size-4 mr-3" />
                        <span className="flex-1">{lang === 'EN' ? "Workforce" : "Tenaga Kerja"}</span>
                        {stats && stats.pendingRequests > 0 && (
                          <Badge className="bg-amber-500 h-4 min-w-4 p-0 flex items-center justify-center text-[10px] border-none font-black">{stats.pendingRequests}</Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/fraud-check"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/fraud-check">
                        <UserSearch className="size-4 mr-3" />
                        <span>{lang === 'EN' ? "Fraud Check" : "Semak Penipuan"}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/system-logs"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/system-logs">
                        <ClipboardList className="size-4 mr-3" />
                        <span>{lang === 'EN' ? "System Logs" : "Log Sistem"}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/reports"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/reports">
                        <BarChart3 className="size-4 mr-3" />
                        <span>{lang === 'EN' ? "Analytics" : "Analisis"}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/settings"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/settings">
                        <Settings className="size-4 mr-3" />
                        <span>{lang === 'EN' ? "Config" : "Konfig"}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.pathname === "/support"} className="hover:bg-primary/5 rounded-xl h-11">
                      <Link to="/support">
                        <MessageSquare className="size-4 mr-3" />
                        <span>{lang === 'EN' ? "Support" : "Sokongan"}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </>
          )}
        </ScrollArea>
      </SidebarContent>
      <SidebarFooter className="p-4 bg-primary/[0.02] border-t border-primary/5">
        <Button
          variant="outline"
          onClick={toggleLang}
          className="w-full h-10 border-primary/10 bg-background/40 hover:bg-primary/5 hover:text-primary transition-all flex items-center justify-center gap-2 mb-3 rounded-xl font-bold text-xs"
        >
          <Languages className="h-4 w-4" />
          {lang === 'EN' ? "Language: English" : "Bahasa: Melayu"}
        </Button>
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
          <p className="text-[10px] text-primary font-black leading-tight uppercase tracking-[0.15em] flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {lang === 'EN' ? "System Operational" : "Sistem Aktif"}
          </p>
          <p className="text-[9px] text-muted-foreground mt-2 font-medium opacity-60">
            Nexus v2.0-Command
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}