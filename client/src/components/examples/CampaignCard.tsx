import { CampaignCard } from "../CampaignCard";

export default function CampaignCardExample() {
  const campaign = {
    id: "1",
    name: "Q1 Product Launch",
    status: "sent" as const,
    recipientCount: 145,
    openRate: 68,
    clickRate: 24,
    sentDate: "Feb 15, 2025",
    subject: "Introducing our latest innovation",
  };

  return (
    <div className="p-6 max-w-md">
      <CampaignCard
        campaign={campaign}
        onView={(c) => console.log("View campaign:", c)}
        onEdit={(c) => console.log("Edit campaign:", c)}
        onDelete={(c) => console.log("Delete campaign:", c)}
      />
    </div>
  );
}
