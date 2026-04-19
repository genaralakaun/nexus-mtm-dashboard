import React, { useState } from 'react';
import {
  MessageSquare,
  Globe,
  HelpCircle,
  ShieldCheck,
  Zap,
  Phone,
  Mail,
  ExternalLink,
  ChevronDown,
  Activity,
  CheckCircle2
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
export function SupportPage() {
  const [lang] = useState(() => localStorage.getItem('lang') || 'EN');
  const isEn = lang === 'EN';
  const faqs = [
    {
      q: isEn ? "How do I distribute credits?" : "Bagaimana saya mahu agihkan kredit?",
      a: isEn 
        ? "Go to Employee Management, click the vertical menu (three dots) and select 'Top-up Credits'. Credits are deducted from your Master Float instantly." 
        : "Pergi ke Pengurusan Pekerja, klik menu menegak (tiga titik) dan pilih 'Tambah Nilai Kredit'. Kredit akan ditolak daripada Baki Master anda serta-merta."
    },
    {
      q: isEn ? "What is the 'Cuci' withdrawal limit?" : "Apakah had pengeluaran 'Cuci'?",
      a: isEn 
        ? "The default threshold is 2,000 CR. Any withdrawal above this will trigger a 'High-Alert' and must be manually verified in the Audit Console." 
        : "Had asal adalah 2,000 CR. Sebarang pengeluaran melebihi had ini akan mencetuskan 'Amaran Tinggi' dan perlu disahkan secara manual di Konsol Audit."
    },
    {
      q: isEn ? "How to reset player credentials?" : "Bagaimana cara set semula ID pemain?",
      a: isEn 
        ? "Agents can use the 'Credential Recovery' form inside their Agent Dashboard under the 'Casino Control' tab to generate new IDs or passwords." 
        : "Agen boleh menggunakan borang 'Pemulihan Kredential' dalam Dashboard Agen di bawah tab 'Kawalan Kasino' untuk menjana ID atau kata laluan baru."
    },
    {
      q: isEn ? "What happens during Maintenance Mode?" : "Apa berlaku semasa Mod Penyelenggaraan?",
      a: isEn 
        ? "Maintenance Mode locks all retail and agent transactions across the entire hierarchy to ensure ledger consistency during system audits." 
        : "Mod Penyelenggaraan akan mengunci semua transaksi runcit dan agen di seluruh rangkaian untuk memastikan ketekalan lejar semasa audit sistem."
    }
  ];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12 space-y-12 animate-in fade-in duration-700">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white">
            {isEn ? "Nexus HQ Support Center" : "Pusat Sokongan Nexus HQ"}
          </h1>
          <p className="text-muted-foreground font-medium text-lg">
            {isEn ? "Expert assistance and documentation for your MTM network." : "Bantuan pakar dan dokumentasi untuk rangkaian MTM anda."}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="glass-card border-primary/20 bg-primary/5 flex flex-col justify-between">
            <CardHeader>
              <div className="h-10 w-10 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-2">
                <Phone className="h-5 w-5 text-emerald-500" />
              </div>
              <CardTitle className="text-white">WhatsApp Support</CardTitle>
              <CardDescription>{isEn ? "Direct technical assistance via chat." : "Bantuan teknikal terus melalui sembang."}</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <Button className="w-full btn-teal bg-emerald-600 hover:bg-emerald-500 font-bold" onClick={() => window.open('https://wa.me/60123456789', '_blank')}>
                {isEn ? "Start Chat Now" : "Mula Sembang Sekarang"}
              </Button>
            </CardContent>
          </Card>
          <Card className="glass-card border-primary/20 bg-primary/5 flex flex-col justify-between">
            <CardHeader>
              <div className="h-10 w-10 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-2">
                <Mail className="h-5 w-5 text-indigo-500" />
              </div>
              <CardTitle className="text-white">{isEn ? "Email Desk" : "Meja E-mel"}</CardTitle>
              <CardDescription>{isEn ? "For formal inquiries and reports." : "Untuk pertanyaan rasmi dan laporan."}</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
              <Button variant="outline" className="w-full border-primary/20 text-white font-bold h-11" onClick={() => window.location.href = 'mailto:support@nexus.mtm'}>
                support@nexus.mtm
              </Button>
            </CardContent>
          </Card>
          <Card className="glass-card border-primary/20 bg-primary/5 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <CardHeader>
              <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-white">{isEn ? "System Health" : "Kesihatan Sistem"}</CardTitle>
              <CardDescription>{isEn ? "Real-time cluster status check." : "Semakan status kelompok real-time."}</CardDescription>
            </CardHeader>
            <CardContent className="pb-6">
               <div className="flex items-center gap-2 mb-4">
                 <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                 <span className="text-xs font-black text-white">ALL SYSTEMS OPERATIONAL</span>
               </div>
               <Badge className="bg-primary/20 text-primary border-none text-[10px] font-black">UPTIME: 99.99%</Badge>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <HelpCircle className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-white">{isEn ? "Frequently Asked Questions" : "Soalan Lazim"}</h2>
            </div>
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border border-primary/10 rounded-2xl px-6 bg-primary/[0.02]">
                  <AccordionTrigger className="text-sm font-bold text-white hover:no-underline py-5">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold text-white">{isEn ? "Resource Hub" : "Hab Sumber"}</h2>
            </div>
            <div className="grid gap-4">
              {[
                { title: isEn ? "Master Admin Guide" : "Panduan Master Admin", tag: "PDF", icon: Globe },
                { title: isEn ? "Kiosk Security Standards" : "Standard Keselamatan Kiosk", tag: "WEB", icon: ShieldCheck },
                { title: isEn ? "API Documentation" : "Dokumentasi API", tag: "DEV", icon: Zap }
              ].map((r, i) => (
                <Card key={i} className="glass border-primary/10 hover:border-primary/30 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                        <r.icon className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-white">{r.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-[10px] border-primary/20">{r.tag}</Badge>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}