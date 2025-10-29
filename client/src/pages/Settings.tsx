import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, AlertCircle, MailOpen, RefreshCw, Key } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";

export default function Settings() {
  const { toast } = useToast();

  // Query to get OAuth config
  const { data: configData, refetch: refetchConfig } = useQuery<{
    configured: boolean;
    id?: string;
    clientId?: string;
    tenantId?: string;
    clientSecret?: string;
  }>({
    queryKey: ['/api/oauth/config'],
  });

  const isConfigured = configData?.configured || false;

  // Form for OAuth credentials
  const form = useForm({
    defaultValues: {
      clientId: '',
      clientSecret: '',
      tenantId: 'common',
    },
  });

  // Update form when config data changes
  useEffect(() => {
    if (configData?.configured && configData.clientId) {
      form.setValue('clientId', configData.clientId);
      if (configData.tenantId) {
        form.setValue('tenantId', configData.tenantId);
      }
    }
  }, [configData, form]);

  // Mutation to save OAuth config
  const saveConfigMutation = useMutation({
    mutationFn: async (data: { clientId: string; clientSecret: string; tenantId: string }) => {
      return await apiRequest('POST', '/api/oauth/config', data);
    },
    onSuccess: () => {
      refetchConfig();
      toast({
        title: "Credentials Saved",
        description: "Your Microsoft OAuth credentials have been saved successfully.",
      });
      form.reset({ clientId: '', clientSecret: '', tenantId: 'common' });
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed",
        description: error.message || "Could not save credentials. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmitConfig = (data: { clientId: string; clientSecret: string; tenantId: string }) => {
    if (!data.clientId || !data.clientSecret) {
      toast({
        title: "Missing Information",
        description: "Please provide both Client ID and Client Secret.",
        variant: "destructive",
      });
      return;
    }
    saveConfigMutation.mutate(data);
  };

  // Query to check OAuth connection status
  const { data: statusData, refetch: refetchStatus } = useQuery<{
    connected: boolean;
  }>({
    queryKey: ['/api/auth/microsoft/status'],
  });

  const outlookConnected = statusData?.connected || false;

  useEffect(() => {
    // Listen for OAuth callback message with origin validation
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from our own origin
      if (event.origin !== window.location.origin) {
        return;
      }

      if (event.data.type === 'MICROSOFT_AUTH_SUCCESS') {
        refetchStatus();
        toast({
          title: "Outlook Connected!",
          description: "Your Microsoft account has been connected successfully.",
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [toast, refetchStatus]);

  const connectOutlook = async () => {
    try {
      const response = await fetch('/api/auth/microsoft');
      const { authUrl } = await response.json();
      
      // Open OAuth window
      window.open(authUrl, 'Microsoft Login', 'width=600,height=700');
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Could not connect to Microsoft. Please check that Azure credentials are configured.",
        variant: "destructive",
      });
    }
  };

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/auth/microsoft/disconnect', {});
    },
    onSuccess: () => {
      refetchStatus();
      toast({
        title: "Outlook Disconnected",
        description: "Your Microsoft account has been disconnected.",
      });
    },
    onError: () => {
      toast({
        title: "Disconnect Failed",
        description: "Could not disconnect. Please try again.",
        variant: "destructive",
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/outlook/sync-contacts', {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
      toast({
        title: "Sync Complete!",
        description: `Imported ${data.imported} contacts, updated ${data.updated} contacts.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Sync Failed",
        description: error.message || "Could not sync contacts. Please try reconnecting.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure your CRM preferences and integrations
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Microsoft OAuth Credentials</CardTitle>
            <CardDescription>
              Configure your Azure app credentials to enable Outlook integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isConfigured && (
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md mb-4">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />
                <p className="text-sm text-green-800 dark:text-green-200">
                  OAuth credentials are configured
                </p>
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitConfig)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client ID</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="00000000-0000-0000-0000-000000000000"
                          data-testid="input-client-id"
                        />
                      </FormControl>
                      <FormDescription>
                        Your Azure application (client) ID
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="clientSecret"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Secret</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="password"
                          placeholder="Enter your client secret"
                          data-testid="input-client-secret"
                        />
                      </FormControl>
                      <FormDescription>
                        Your Azure application client secret value
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tenantId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tenant ID</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="common (or your tenant ID)"
                          data-testid="input-tenant-id"
                        />
                      </FormControl>
                      <FormDescription>
                        Use "common" for multi-tenant or your specific tenant ID
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={saveConfigMutation.isPending}
                  data-testid="button-save-credentials"
                >
                  {saveConfigMutation.isPending ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Key className="h-4 w-4 mr-2" />
                      Save Credentials
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <Separator />

            <div className="text-xs text-muted-foreground space-y-1">
              <p>📚 <strong>Need help?</strong> See OUTLOOK_SETUP.md for complete Azure app registration instructions.</p>
              <p>🔒 <strong>Security:</strong> Credentials are stored securely in your Supabase database.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Outlook Integration</CardTitle>
            <CardDescription>
              Manage your Microsoft Outlook connection and sync preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {outlookConnected ? (
              <>
                <div className="flex items-center justify-between p-4 border rounded-md">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <MailOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Microsoft Outlook</p>
                      <p className="text-sm text-muted-foreground">Connected and ready to sync</p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />
                </div>

                <Separator />

                <div className="space-y-4">
                  <Button 
                    onClick={() => syncMutation.mutate()}
                    disabled={syncMutation.isPending}
                    data-testid="button-sync-now"
                    className="w-full"
                  >
                    {syncMutation.isPending ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Syncing Contacts...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Sync Contacts Now
                      </>
                    )}
                  </Button>
                </div>

                <Separator />

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={connectOutlook}
                    data-testid="button-reconnect-outlook"
                  >
                    Reconnect Account
                  </Button>
                  <Button 
                    variant="outline" 
                    className="text-destructive"
                    onClick={() => disconnectMutation.mutate()}
                    disabled={disconnectMutation.isPending}
                    data-testid="button-disconnect-outlook"
                  >
                    {disconnectMutation.isPending ? 'Disconnecting...' : 'Disconnect'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <MailOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Connect Your Outlook Account</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Sync contacts and send campaigns through Microsoft Outlook
                </p>
                <Button onClick={connectOutlook} data-testid="button-connect-outlook">
                  Connect to Outlook
                </Button>
                <p className="text-xs text-muted-foreground mt-4">
                  You'll need to complete Azure app registration first.
                  <br />
                  See OUTLOOK_SETUP.md for instructions.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Email Campaign Settings</CardTitle>
            <CardDescription>
              Configure default settings for your email campaigns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="from-name">Default From Name</Label>
              <Input
                id="from-name"
                placeholder="Your Company Name"
                defaultValue="CRM Platform"
                data-testid="input-from-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="from-email">Default From Email</Label>
              <Input
                id="from-email"
                type="email"
                placeholder="noreply@example.com"
                defaultValue="hello@crmplatform.com"
                data-testid="input-from-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reply-to">Reply-To Email</Label>
              <Input
                id="reply-to"
                type="email"
                placeholder="support@example.com"
                defaultValue="support@crmplatform.com"
                data-testid="input-reply-to"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="track-opens">Track Email Opens</Label>
                <p className="text-sm text-muted-foreground">
                  Monitor when recipients open your emails
                </p>
              </div>
              <Switch id="track-opens" defaultChecked data-testid="switch-track-opens" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="track-clicks">Track Link Clicks</Label>
                <p className="text-sm text-muted-foreground">
                  Monitor link engagement in your campaigns
                </p>
              </div>
              <Switch id="track-clicks" defaultChecked data-testid="switch-track-clicks" />
            </div>

            <Button data-testid="button-save-campaign-settings">Save Campaign Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notifications</CardTitle>
            <CardDescription>
              Manage how you receive updates about your campaigns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notify-campaign">Campaign Completion</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when a campaign finishes sending
                </p>
              </div>
              <Switch id="notify-campaign" defaultChecked data-testid="switch-notify-campaign" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notify-sync">Sync Updates</Label>
                <p className="text-sm text-muted-foreground">
                  Alerts when Outlook sync completes
                </p>
              </div>
              <Switch id="notify-sync" data-testid="switch-notify-sync" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notify-weekly">Weekly Summary</Label>
                <p className="text-sm text-muted-foreground">
                  Receive weekly performance reports
                </p>
              </div>
              <Switch id="notify-weekly" defaultChecked data-testid="switch-notify-weekly" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Danger Zone
            </CardTitle>
            <CardDescription>
              Irreversible actions that affect your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-destructive/30 rounded-md">
              <div>
                <p className="font-medium">Delete All Campaigns</p>
                <p className="text-sm text-muted-foreground">
                  Permanently remove all campaign data
                </p>
              </div>
              <Button variant="destructive" data-testid="button-delete-campaigns">
                Delete
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border border-destructive/30 rounded-md">
              <div>
                <p className="font-medium">Clear All Contacts</p>
                <p className="text-sm text-muted-foreground">
                  Remove all contacts from the system
                </p>
              </div>
              <Button variant="destructive" data-testid="button-clear-contacts">
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
