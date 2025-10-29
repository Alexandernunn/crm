import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, MoreVertical, Building2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Contact {
  id: string;
  name: string;
  email: string;
  company?: string;
  jobTitle?: string;
  tags: string[];
  lastContact?: string;
  avatarUrl?: string;
}

interface ContactCardProps {
  contact: Contact;
  onEmail?: (contact: Contact) => void;
  onEdit?: (contact: Contact) => void;
  onDelete?: (contact: Contact) => void;
}

export function ContactCard({ contact, onEmail, onEdit, onDelete }: ContactCardProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card
      className="hover-elevate"
      data-testid={`card-contact-${contact.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={contact.avatarUrl} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-sm" data-testid={`text-contact-name-${contact.id}`}>
                {contact.name}
              </h3>
              {contact.jobTitle && (
                <p className="text-xs text-muted-foreground">{contact.jobTitle}</p>
              )}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                data-testid={`button-contact-menu-${contact.id}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit?.(contact)}>
                Edit Contact
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(contact)} className="text-destructive">
                Delete Contact
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-2 mb-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="h-3 w-3" />
            <span data-testid={`text-contact-email-${contact.id}`}>{contact.email}</span>
          </div>
          {contact.company && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Building2 className="h-3 w-3" />
              <span>{contact.company}</span>
            </div>
          )}
        </div>

        {contact.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {contact.tags.map((tag) => (
              <Badge
                key={tag}
                className="text-xs bg-accent/20 text-accent hover:bg-accent/30 border-0"
                data-testid={`badge-tag-${tag.toLowerCase()}`}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t">
          <span className="text-xs text-muted-foreground">
            {contact.lastContact ? `Last contact: ${contact.lastContact}` : "No recent contact"}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onEmail?.(contact)}
            data-testid={`button-email-${contact.id}`}
          >
            <Mail className="h-3 w-3 mr-1" />
            Email
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
