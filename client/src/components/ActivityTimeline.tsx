import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, UserPlus, Calendar, RefreshCw } from "lucide-react";

export interface Activity {
  id: string;
  type: "email_sent" | "contact_added" | "campaign_scheduled" | "sync_completed";
  title: string;
  description: string;
  timestamp: string;
}

const activityIcons = {
  email_sent: Mail,
  contact_added: UserPlus,
  campaign_scheduled: Calendar,
  sync_completed: RefreshCw,
};

const activityColors = {
  email_sent: "text-blue-600 dark:text-blue-500",
  contact_added: "text-green-600 dark:text-green-500",
  campaign_scheduled: "text-purple-600 dark:text-purple-500",
  sync_completed: "text-orange-600 dark:text-orange-500",
};

interface ActivityTimelineProps {
  activities: Activity[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activityIcons[activity.type];
          const colorClass = activityColors[activity.type];

          return (
            <div
              key={activity.id}
              className="flex gap-3"
              data-testid={`activity-${activity.id}`}
            >
              <div className="relative">
                <div className={`h-8 w-8 rounded-md bg-muted flex items-center justify-center ${colorClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                {index < activities.length - 1 && (
                  <div className="absolute left-1/2 top-8 w-px h-6 bg-border -translate-x-1/2" />
                )}
              </div>
              <div className="flex-1 pb-4">
                <p className="font-medium text-sm">{activity.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
