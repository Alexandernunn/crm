import { ActivityTimeline } from "../ActivityTimeline";

export default function ActivityTimelineExample() {
  const activities = [
    {
      id: "1",
      type: "email_sent" as const,
      title: "Campaign email sent",
      description: "Q1 Product Launch sent to 145 recipients",
      timestamp: "2 hours ago",
    },
    {
      id: "2",
      type: "contact_added" as const,
      title: "New contact added",
      description: "Sarah Johnson from TechCorp",
      timestamp: "5 hours ago",
    },
    {
      id: "3",
      type: "sync_completed" as const,
      title: "Outlook sync completed",
      description: "12 contacts updated, 3 new contacts added",
      timestamp: "1 day ago",
    },
  ];

  return (
    <div className="p-6 max-w-md">
      <ActivityTimeline activities={activities} />
    </div>
  );
}
