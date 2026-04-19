import React from 'react';
import { Construction } from 'lucide-react';
interface PlaceholderPageProps {
  title: string;
}
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-20 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Construction className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        <p className="text-muted-foreground mt-4 max-w-md">
          This module is part of the Nexus MTM v2.0 roadmap and is currently being audited for high-security transactions.
        </p>
      </div>
    </div>
  );
}