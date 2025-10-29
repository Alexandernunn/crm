import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, AlertCircle, MailOpen } from "lucide-react";

export default function Settings() {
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
            <CardTitle className="text-lg">Outlook Integration</CardTitle>
            <CardDescription>
              Manage your Microsoft Outlook connection and sync preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <MailOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Microsoft Outlook</p>
                  <p className="text-sm text-muted-foreground">Connected as user@example.com</p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-sync">Automatic Sync</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically sync contacts every hour
                  </p>
                </div>
                <Switch id="auto-sync" defaultChecked data-testid="switch-auto-sync" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sync-calendar">Sync Calendar Events</Label>
                  <p className="text-sm text-muted-foreground">
                    Include calendar events in contact timeline
                  </p>
                </div>
                <Switch id="sync-calendar" data-testid="switch-sync-calendar" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="import-emails">Import Email History</Label>
                  <p className="text-sm text-muted-foreground">
                    Analyze past emails for contact insights
                  </p>
                </div>
                <Switch id="import-emails" defaultChecked data-testid="switch-import-emails" />
              </div>
            </div>

            <Separator />

            <div className="flex gap-2">
              <Button variant="outline" data-testid="button-reconnect-outlook">
                Reconnect Account
              </Button>
              <Button variant="outline" className="text-destructive" data-testid="button-disconnect-outlook">
                Disconnect
              </Button>
            </div>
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
