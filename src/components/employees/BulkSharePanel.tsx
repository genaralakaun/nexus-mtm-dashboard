import React, { useState } from 'react';
import { 
  Share2, 
  Copy, 
  X, 
  MessageSquare, 
  CheckCircle2, 
  Zap 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn, getWhatsAppUrl } from "@/lib/utils";
import type { Employee } from "@shared/types";
interface BulkSharePanelProps {
  selectedIds: string[];
  employees: Employee[];
  onClear: () => void;
}
export function BulkSharePanel({ selectedIds, employees, onClear }: BulkSharePanelProps) {
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  const selectedEmployees = employees.filter(e => selectedIds.includes(e.id));
  if (selectedIds.length === 0) return null;
  const generateShareText = (emp: Employee) => {
    const link = `${window.location.origin}/agent-dashboard?id=${emp.id}`;
    return `*Nexus Kiosk Share*\n\n*Kiosk Anda*\nLink: ${link}\nLogin: ${emp.username}/[KATA LALUAN]\n\nSales/Topup/Withdraw Mega888/Kiss918 ready!\n\n_Powered by Nexus MTM_`;
  };
  const handleBulkCopy = () => {
    const allText = selectedEmployees.map(generateShareText).join('\n\n---\n\n');
    navigator.clipboard.writeText(allText);
    toast.success(lang === 'EN' ? "All links copied to clipboard!" : "Semua pautan disalin ke papan klip!");
  };
  const handleBulkWhatsApp = () => {
    // Since browser security prevents multiple tabs opening at once reliably without user interaction,
    // we offer to copy the summary or notify that we'll open the first one.
    if (selectedEmployees.length === 1) {
      window.open(getWhatsAppUrl(selectedEmployees[0].no_telefon_1, generateShareText(selectedEmployees[0])), '_blank');
    } else {
      toast.info(lang === 'EN' ? "Bulk sharing: Copying summary text to clipboard for manual forwarding." : "Perkongsian pukal: Menyalin teks ringkasan untuk dihantar secara manual.");
      handleBulkCopy();
    }
  };
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 animate-in slide-in-from-bottom-10 duration-500 z-[100]">
      <div className="glass p-5 rounded-3xl border-primary/40 shadow-glow-lg flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary relative shadow-inner">
            <Share2 className="h-6 w-6" />
            <Badge className="absolute -top-2 -right-2 h-6 w-6 p-0 flex items-center justify-center bg-primary text-white border-2 border-background animate-in scale-in duration-300">
              {selectedIds.length}
            </Badge>
          </div>
          <div className="hidden sm:block">
            <h4 className="text-xs font-black uppercase text-white tracking-widest">{lang === 'EN' ? "Bulk Share Kiosks" : "Kongsi Kiosk Pukal"}</h4>
            <p className="text-[10px] text-muted-foreground font-medium">
              {lang === 'EN' ? "Send access credentials to nodes" : "Hantar kredential akses ke node"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="h-11 border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary font-bold px-6 rounded-xl hidden md:flex"
            onClick={handleBulkCopy}
          >
            <Copy className="h-4 w-4 mr-2" />
            {lang === 'EN' ? "Copy All" : "Salin Semua"}
          </Button>
          <Button 
            className="h-11 btn-teal px-6 flex items-center gap-2 rounded-xl"
            onClick={handleBulkWhatsApp}
          >
            <MessageSquare className="h-4 w-4" />
            {lang === 'EN' ? "Send WhatsApp" : "Hantar WhatsApp"}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-11 w-11 text-rose-500 hover:bg-rose-500/10 rounded-xl"
            onClick={onClear}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}