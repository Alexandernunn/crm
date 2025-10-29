import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Mail, TrendingUp, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Campaign {
  id: string;
  name: string;
  status: "draft" | "scheduled" | "sent" | "active";
  recipientCount: number;
  openRate?: number;
  clickRate?: number;
  scheduledDate?: string;
  sentDate?: string;
  subject: string;
}

interface CampaignCardProps {
  campaign: Campaign;
  onView?: (campaign: Campaign) => void;
  onEdit?: (campaign: Campaign) => void;
  onDelete?: (campaign: Campaign) => void;
}

const statusVariants: Record<string, "secondary" | "accent"> = {
  draft: "secondary",
  scheduled: "accent",
  sent: "secondary",
  active: "accent",
};

export function CampaignCard({ campaign, onView, onEdit, onDelete }: CampaignCardProps) {
  return (
    <Card
      className="hover-elevate"
      data-testid={`card-campaign-${campaign.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg mb-1" data-testid={`text-campaign-name-${campaign.id}`}>
              {campaign.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground truncate">{campaign.subject}</p>
          </div>
          <div className="flex items-center gap-2">
            {statusVariants[campaign.status] === "accent" ? (
              <Badge 
                className="bg-accent/20 text-accent hover:bg-accent/30 border-0"
                data-testid={`badge-status-${campaign.id}`}
              >
                {campaign.status}
              </Badge>
            ) : (
              <Badge 
                variant={statusVariants[campaign.status]} 
                data-testid={`badge-status-${campaign.id}`}
              >
                {campaign.status}
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  data-testid={`button-campaign-menu-${campaign.id}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView?.(campaign)}>
                  View Campaign
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(campaign)}>
                  Edit Campaign
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(campaign)} className="text-destructive">
                  Delete Campaign
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Recipients</p>
              <p className="text-sm font-semibold">{campaign.recipientCount}</p>
            </div>
          </div>
          {campaign.status === "sent" && campaign.openRate !== undefined && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Open Rate</p>
                <p className="text-sm font-semibold">{campaign.openRate}%</p>
              </div>
            </div>
          )}
          {campaign.status === "sent" && campaign.clickRate !== undefined && (
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Click Rate</p>
                <p className="text-sm font-semibold">{campaign.clickRate}%</p>
              </div>
            </div>
          )}
        </div>

        {(campaign.scheduledDate || campaign.sentDate) && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-3 border-t">
            <Calendar className="h-3 w-3" />
            <span>
              {campaign.sentDate
                ? `Sent: ${campaign.sentDate}`
                : `Scheduled: ${campaign.scheduledDate}`}
            </span>
          </div>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={() => onView?.(campaign)}
          data-testid={`button-view-campaign-${campaign.id}`}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}
