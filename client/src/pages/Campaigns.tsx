import { useState } from "react";
import { CampaignCard, type Campaign } from "@/components/CampaignCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

export default function Campaigns() {
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();

  const { data: allCampaigns = [], isLoading } = useQuery<Campaign[]>({
    queryKey: ['/api/campaigns'],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/campaigns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/campaigns'] });
      toast({
        title: "Campaign deleted",
        description: "The campaign has been removed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredCampaigns = allCampaigns.filter((campaign) => {
    if (activeTab === "all") return true;
    return campaign.status === activeTab;
  });

  const formattedCampaigns = filteredCampaigns.map(campaign => ({
    ...campaign,
    scheduledDate: campaign.scheduledDate 
      ? new Date(campaign.scheduledDate).toLocaleDateString()
      : undefined,
    sentDate: campaign.sentDate
      ? new Date(campaign.sentDate).toLocaleDateString()
      : undefined,
  }));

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
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90" data-testid="button-create-new-campaign">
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
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading campaigns...</p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {formattedCampaigns.map((campaign) => (
                    <CampaignCard
                      key={campaign.id}
                      campaign={campaign}
                      onView={(c) => console.log("View campaign:", c)}
                      onEdit={(c) => console.log("Edit campaign:", c)}
                      onDelete={(c) => deleteMutation.mutate(c.id)}
                    />
                  ))}
                </div>

                {formattedCampaigns.length === 0 && (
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
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
