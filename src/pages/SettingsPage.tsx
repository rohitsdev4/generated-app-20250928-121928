import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { Settings } from "@shared/types";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, RefreshCw } from "lucide-react";
const settingsSchema = z.object({
  telegramApiKey: z.string().optional(),
  googleSheetsUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  webhookSecret: z.string().optional(),
  googleGeminiApiKey: z.string().optional(),
});
type SettingsFormData = z.infer<typeof settingsSchema>;
export function SettingsPage() {
  const queryClient = useQueryClient();
  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { telegramApiKey: "", googleSheetsUrl: "", webhookSecret: "", googleGeminiApiKey: "" },
  });
  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<Settings>("/api/settings"),
    staleTime: Infinity,
  });
  useEffect(() => {
    if (settings) {
      form.reset(settings);
    }
  }, [settings, form]);
  const updateMutation = useMutation({
    mutationFn: (updatedSettings: SettingsFormData) => api<Settings>("/api/settings", { method: "PUT", body: JSON.stringify(updatedSettings) }),
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      toast.success("Settings updated successfully!");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const onSubmit = (values: SettingsFormData) => {
    updateMutation.mutate(values);
  };
  const generateSecret = () => {
    const secret = `bf-sec-${crypto.randomUUID()}`;
    form.setValue("webhookSecret", secret);
  };
  const copyToClipboard = (text?: string) => {
    if (text) {
      navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard!");
    }
  };
  return (
    <div className="animate-fade-in">
      <PageHeader title="Settings" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }]} />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <h3 className="text-lg font-medium">Integrations</h3>
          <p className="text-sm text-muted-foreground">
            Configure external services like Telegram, Google Sheets, and AI models.
          </p>
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>API & Webhook Settings</CardTitle>
              <CardDescription>Manage your API keys and webhook configurations for integrations.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-6">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField control={form.control} name="googleGeminiApiKey" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Google Gemini API Key</FormLabel>
                        <FormControl><Input placeholder="Enter your Google Gemini API Key" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="telegramApiKey" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telegram Bot API Key</FormLabel>
                        <FormControl><Input placeholder="Enter your Telegram API Key" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="googleSheetsUrl" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Google Sheets URL</FormLabel>
                        <FormControl><Input placeholder="Enter your Google Sheets URL" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="webhookSecret" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Webhook Secret</FormLabel>
                        <div className="flex gap-2">
                          <FormControl><Input readOnly placeholder="Generate a secret for webhooks" {...field} /></FormControl>
                          <Button type="button" variant="secondary" onClick={() => copyToClipboard(field.value)}><Copy className="h-4 w-4" /></Button>
                          <Button type="button" variant="outline" onClick={generateSecret}><RefreshCw className="h-4 w-4" /></Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="flex justify-end">
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? "Saving..." : "Save Settings"}
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}