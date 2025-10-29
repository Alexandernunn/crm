import { useState } from "react";
import { CampaignCard, type Campaign } from "@/components/CampaignCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";

export default function Campaigns() {
  const [activeTab, setActiveTab] = useState("all");

  // todo: remove mock functionality
  const mockCampaigns: Campaign[] = [
    {
      id: "1",
      name: "Q1 Product Launch",
      status: "sent",
      recipientCount: 145,
      openRate: 68,
      clickRate: 24,
      sentDate: "Feb 15, 2025",
      subject: "Introducing our latest innovation",
    },
    {
      id: "2",
      name: "Summer Newsletter",
      status: "scheduled",
      recipientCount: 203,
      scheduledDate: "June 15, 2025",
      subject: "Your summer update is here",
    },
    {
      id: "3",
      name: "Customer Feedback Survey",
      status: "sent",
      recipientCount: 89,
      openRate: 72,
      clickRate: 45,
      sentDate: "May 20, 2025",
      subject: "We value your feedback",
    },
    {
      id: "4",
      name: "New Features Announcement",
      status: "draft",
      recipientCount: 0,
      subject: "Check out what's new",
    },
    {
      id: "5",
      name: "Holiday Special Offer",
      status: "scheduled",
      recipientCount: 312,
      scheduledDate: "July 4, 2025",
      subject: "Exclusive holiday savings inside",
    },
    {
      id: "6",
      name: "Product Update v2.0",
      status: "sent",
      recipientCount: 167,
      openRate: 65,
      clickRate: 31,
      sentDate: "April 10, 2025",
      subject: "Big improvements you'll love",
    },
  ];

  const filteredCampaigns = mockCampaigns.filter((campaign) => {
    if (activeTab === "all") return true;
    return campaign.status === activeTab;
  });

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Campaigns</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your email campaigns
            </p>
          </div>
          <Button data-testid="button-create-new-campaign">
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">
              All Campaigns
            </TabsTrigger>
            <TabsTrigger value="draft" data-testid="tab-draft">
              Drafts
            </TabsTrigger>
            <TabsTrigger value="scheduled" data-testid="tab-scheduled">
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="sent" data-testid="tab-sent">
              Sent
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onView={(c) => console.log("View campaign:", c)}
                  onEdit={(c) => console.log("Edit campaign:", c)}
                  onDelete={(c) => console.log("Delete campaign:", c)}
                />
              ))}
            </div>

            {filteredCampaigns.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No {activeTab !== "all" ? activeTab : ""} campaigns found
                </p>
                <Button variant="outline" className="mt-4" data-testid="button-create-first">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Campaign
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
