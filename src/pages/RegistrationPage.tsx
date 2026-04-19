import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Zap, ShieldCheck, CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
const regSchema = z.object({
  nama_penuh: z.string().min(3, "Full name required"),
  no_telefon_1: z.string().min(10, "Valid phone required"),
  no_waris: z.string().min(10, "Emergency contact required"),
  alamat_tetap: z.string().min(10, "Address required"),
  emel: z.string().email("Invalid email"),
  nama_bank: z.string().min(2, "Bank name required"),
  no_akaun_bank: z.string().min(5, "Account number required"),
  username: z.string().min(4, "Username too short"),
  password: z.string().min(6, "Password too short"),
});
type RegistrationFormValues = z.infer<typeof regSchema>;
export function RegistrationPage() {
  const [submitted, setSubmitted] = React.useState(false);
  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(regSchema),
  });
  const { mutate: register, isPending } = useMutation({
    mutationFn: (vals: RegistrationFormValues) => api('/api/employees/register', {
      method: 'POST',
      body: JSON.stringify(vals)
    }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Application submitted successfully");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Submission failed")
  });
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="max-w-md w-full glass animate-in zoom-in-95 duration-500">
          <CardContent className="pt-12 pb-12 flex flex-col items-center text-center">
            <div className="h-16 w-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Application Pending</h2>
            <p className="text-muted-foreground mb-8">
              Your details have been sent to the Nexus MTM Master for review. You will receive an update once approved.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/">Return to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="h-12 w-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow mb-4">
            <Zap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Join Nexus MTM</h1>
          <p className="text-muted-foreground mt-2 max-w-md">Become a part of our elite game coin distributor network.</p>
        </div>
        <Card className="glass border-primary/10 overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <CardTitle className="text-xl">Candidate Registration Form</CardTitle>
            <CardDescription>Fill in your accurate details for administrative verification.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => register(v))} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="nama_penuh" render={({ field }) => (
                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="no_telefon_1" render={({ field }) => (
                    <FormItem><FormLabel>WhatsApp No.</FormLabel><FormControl><Input placeholder="+60..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="emel" render={({ field }) => (
                    <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input type="email" placeholder="john@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="no_waris" render={({ field }) => (
                    <FormItem><FormLabel>Emergency Contact</FormLabel><FormControl><Input placeholder="Waris name & number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="alamat_tetap" render={({ field }) => (
                  <FormItem><FormLabel>Residential Address</FormLabel><FormControl><Input placeholder="Full mailing address" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="nama_bank" render={({ field }) => (
                    <FormItem><FormLabel>Bank Name</FormLabel><FormControl><Input placeholder="Maybank / CIMB" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="no_akaun_bank" render={({ field }) => (
                    <FormItem><FormLabel>Account Number</FormLabel><FormControl><Input placeholder="Account digits" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="border-t border-border pt-6 mt-8">
                  <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                    <ShieldCheck className="h-4 w-4" /> Account Credentials
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="username" render={({ field }) => (
                      <FormItem><FormLabel>Unique Username</FormLabel><FormControl><Input placeholder="johndoe_mtm" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 text-lg font-bold btn-gradient" disabled={isPending}>
                  {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Submit Application"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}