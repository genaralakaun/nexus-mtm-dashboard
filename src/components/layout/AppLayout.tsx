import React from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarProvider, SidebarInset, SidebarTrigger, SidebarOverlay } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { cn } from "@/lib/utils";
import { ShieldAlert, Zap } from "lucide-react";
import { api } from "@/lib/api-client";
import type { SystemSettings } from "@shared/types";
type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};
export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  const isMobileInitial = typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false;
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<SystemSettings>('/api/settings'),
    refetchInterval: 30000
  });
  return (
    <SidebarProvider defaultOpen={!isMobileInitial}>
      <AppSidebar />
      <SidebarOverlay />
      <SidebarInset className={cn("transition-all duration-300 ease-in-out", className)}>
        <div className="flex flex-col flex-1 w-full">
          {/* Global Maintenance Banner */}
          {settings?.enableMaintenance && (
            <div className="w-full bg-rose-600 py-2 px-4 flex items-center justify-center gap-3 animate-in slide-in-from-top-full duration-500 z-[150] sticky top-0">
              <ShieldAlert className="h-4 w-4 text-white animate-pulse" />
              <p className="text-[11px] font-black text-white uppercase tracking-widest">
                System Under Maintenance: Restricted Read-Only Protocol Active
              </p>
            </div>
          )}
          {/* Fixed Control Bar */}
          <div className={cn(
            "fixed z-[100] px-4 py-3 pointer-events-none flex items-center justify-between w-full",
            settings?.enableMaintenance ? "top-10" : "top-0"
          )}>
            <div className="pointer-events-auto rounded-xl border border-primary/20 bg-background/60 backdrop-blur-xl shadow-glow-lg p-1.5">
              <SidebarTrigger className="h-9 w-9 text-primary hover:scale-110 transition-transform" />
            </div>
            <div className="pointer-events-auto rounded-xl border border-primary/20 bg-background/60 backdrop-blur-xl px-4 py-1.5 flex items-center gap-2">
              <Zap className="h-3 w-3 text-emerald-500 fill-emerald-500" />
              <span className="text-[10px] font-black text-white uppercase tracking-tighter">Session Active</span>
            </div>
          </div>
          <main className="relative flex-1">
            {container ? (
              <div className={cn(
                "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 lg:py-8 min-h-screen",
                contentClassName
              )}>
                {children}
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}