import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { Mail, TrendingUp, Users, MousePointerClick } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Analytics() {
  // todo: remove mock functionality
  const monthlyData = [
    { month: "Jan", sent: 145, opened: 98, clicked: 42 },
    { month: "Feb", sent: 167, opened: 112, clicked: 51 },
    { month: "Mar", sent: 152, opened: 103, clicked: 46 },
    { month: "Apr", sent: 189, opened: 134, clicked: 63 },
    { month: "May", sent: 203, opened: 146, clicked: 71 },
    { month: "Jun", sent: 178, opened: 125, clicked: 58 },
  ];

  const engagementData = [
    { name: "Opened", value: 68, color: "hsl(var(--chart-1))" },
    { name: "Clicked", value: 24, color: "hsl(var(--chart-2))" },
    { name: "Not Opened", value: 8, color: "hsl(var(--muted))" },
  ];

  const topCampaigns = [
    { name: "Customer Feedback Survey", openRate: 72, clickRate: 45 },
    { name: "Q1 Product Launch", openRate: 68, clickRate: 24 },
    { name: "Product Update v2.0", openRate: 65, clickRate: 31 },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track your campaign performance and engagement metrics
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Sent"
            value="1,034"
            icon={Mail}
            trend={{ value: "156", isPositive: true }}
            description="this month"
          />
          <StatsCard
            title="Avg Open Rate"
            value="68%"
            icon={TrendingUp}
            trend={{ value: "5%", isPositive: true }}
            description="vs last month"
          />
          <StatsCard
            title="Avg Click Rate"
            value="24%"
            icon={MousePointerClick}
            trend={{ value: "2%", isPositive: true }}
            description="vs last month"
          />
          <StatsCard
            title="Active Recipients"
            value="248"
            icon={Users}
            description="engaged contacts"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Campaign Metrics Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={monthlyData}>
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
                  <Line type="monotone" dataKey="sent" stroke="hsl(var(--primary))" strokeWidth={2} name="Sent" />
                  <Line type="monotone" dataKey="opened" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Opened" />
                  <Line type="monotone" dataKey="clicked" stroke="hsl(var(--chart-3))" strokeWidth={2} name="Clicked" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Engagement Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={engagementData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {engagementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Performing Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCampaigns.map((campaign, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{campaign.name}</p>
                    <div className="flex gap-4 text-sm">
                      <span className="text-muted-foreground">
                        Open: <span className="text-foreground font-medium">{campaign.openRate}%</span>
                      </span>
                      <span className="text-muted-foreground">
                        Click: <span className="text-foreground font-medium">{campaign.clickRate}%</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${campaign.openRate}%` }}
                      />
                    </div>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-chart-2"
                        style={{ width: `${campaign.clickRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Monthly Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData}>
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
                  <Bar dataKey="sent" fill="hsl(var(--primary))" name="Sent" />
                  <Bar dataKey="opened" fill="hsl(var(--chart-2))" name="Opened" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Key Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-md bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">Improving Engagement</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your open rates have increased by 5% over the last month
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-md bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <Mail className="h-4 w-4 text-blue-600 dark:text-blue-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">Peak Send Time</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Tuesday at 10 AM shows the highest engagement rates
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-md bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-purple-600 dark:text-purple-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">Growing Audience</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    12% increase in active recipients this quarter
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
