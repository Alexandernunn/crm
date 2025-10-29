import { StatsCard } from "@/components/StatsCard";
import { ActivityTimeline } from "@/components/ActivityTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Mail, TrendingUp, Calendar, Plus, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery } from "@tanstack/react-query";
import type { Activity, Campaign } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface Stats {
  totalContacts: number;
  activeCampaigns: number;
  avgOpenRate: number;
  avgClickRate: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['/api/stats'],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/activities'],
  });

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ['/api/campaigns'],
  });

  // todo: remove mock functionality - using static chart data for demo
  const chartData = [
    { month: "Jan", sent: 45, opened: 32 },
    { month: "Feb", sent: 52, opened: 38 },
    { month: "Mar", sent: 48, opened: 35 },
    { month: "Apr", sent: 61, opened: 44 },
    { month: "May", sent: 55, opened: 40 },
    { month: "Jun", sent: 67, opened: 50 },
  ];

  const formattedActivities = (activities?.map(activity => ({
    id: activity.id,
    type: activity.type as "email_sent" | "contact_added" | "campaign_scheduled" | "sync_completed",
    title: activity.title,
    description: activity.description,
    timestamp: formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true }),
  })) || []) as Array<{
    id: string;
    type: "email_sent" | "contact_added" | "campaign_scheduled" | "sync_completed";
    title: string;
    description: string;
    timestamp: string;
  }>;

  const nextScheduled = campaigns?.find((c) => c.status === 'scheduled');

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back! Here's your CRM overview
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" data-testid="button-sync-dashboard">
              <RefreshCw className="h-4 w-4 mr-2" />
              Sync Now
            </Button>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90" data-testid="button-new-campaign">
              <Plus className="h-4 w-4 mr-2" />
              New Campaign
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Contacts"
            value={statsLoading ? "..." : stats?.totalContacts || 0}
            icon={Users}
            trend={{ value: "12%", isPositive: true }}
            description="from last month"
          />
          <StatsCard
            title="Active Campaigns"
            value={statsLoading ? "..." : stats?.activeCampaigns || 0}
            icon={Mail}
            trend={{ value: "3", isPositive: true }}
            description="new this week"
          />
          <StatsCard
            title="Avg Open Rate"
            value={statsLoading ? "..." : `${stats?.avgOpenRate || 0}%`}
            icon={TrendingUp}
            trend={{ value: "5%", isPositive: true }}
            description="vs last month"
          />
          <StatsCard
            title="Next Scheduled"
            value={nextScheduled?.name || "None"}
            icon={Calendar}
            description={nextScheduled?.scheduledDate ? new Date(nextScheduled.scheduledDate).toLocaleDateString() : "No upcoming campaigns"}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Campaign Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Bar dataKey="sent" fill="hsl(var(--chart-1))" name="Sent" />
                    <Bar dataKey="opened" fill="hsl(var(--chart-3))" name="Opened" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {activitiesLoading ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Loading...</p>
              </CardContent>
            </Card>
          ) : (
            <ActivityTimeline activities={formattedActivities} />
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="justify-start h-auto p-4" data-testid="button-add-contact">
                <Users className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">Add Contact</p>
                  <p className="text-xs text-muted-foreground">Manually create</p>
                </div>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" data-testid="button-create-campaign">
                <Mail className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">Create Campaign</p>
                  <p className="text-xs text-muted-foreground">New email blast</p>
                </div>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" data-testid="button-view-analytics">
                <TrendingUp className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">View Analytics</p>
                  <p className="text-xs text-muted-foreground">Performance data</p>
                </div>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" data-testid="button-sync-contacts">
                <RefreshCw className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <p className="font-medium">Sync Outlook</p>
                  <p className="text-xs text-muted-foreground">Update contacts</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
