import { useState } from "react";
import { ContactCard, type Contact } from "@/components/ContactCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Filter } from "lucide-react";

export default function Contacts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");

  // todo: remove mock functionality
  const mockContacts: Contact[] = [
    {
      id: "1",
      name: "Sarah Johnson",
      email: "sarah.j@techcorp.com",
      company: "TechCorp",
      jobTitle: "Product Manager",
      tags: ["VIP", "Enterprise"],
      lastContact: "2 days ago",
    },
    {
      id: "2",
      name: "Michael Chen",
      email: "m.chen@startup.io",
      company: "StartupIO",
      jobTitle: "CTO",
      tags: ["Tech", "Startup"],
      lastContact: "1 week ago",
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      email: "emily@designco.com",
      company: "DesignCo",
      jobTitle: "Creative Director",
      tags: ["Design", "Agency"],
      lastContact: "3 days ago",
    },
    {
      id: "4",
      name: "David Park",
      email: "david.park@enterprise.com",
      company: "Enterprise Solutions",
      jobTitle: "VP of Sales",
      tags: ["VIP", "Enterprise", "Sales"],
      lastContact: "5 hours ago",
    },
    {
      id: "5",
      name: "Lisa Anderson",
      email: "l.anderson@marketing.agency",
      company: "Marketing Agency",
      jobTitle: "Marketing Director",
      tags: ["Marketing", "Agency"],
      lastContact: "1 week ago",
    },
    {
      id: "6",
      name: "James Wilson",
      email: "j.wilson@fintech.com",
      company: "FinTech Plus",
      jobTitle: "CEO",
      tags: ["VIP", "Finance", "Executive"],
      lastContact: "4 days ago",
    },
  ];

  const allTags = Array.from(
    new Set(mockContacts.flatMap((c) => c.tags))
  ).sort();

  const filteredContacts = mockContacts.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTag =
      selectedTag === "all" || contact.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Contacts</h1>
            <p className="text-muted-foreground mt-1">
              Manage and organize your contact relationships
            </p>
          </div>
          <Button data-testid="button-add-new-contact">
            <Plus className="h-4 w-4 mr-2" />
            Add Contact
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search contacts by name, email, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-contacts"
            />
          </div>
          <Select value={selectedTag} onValueChange={setSelectedTag}>
            <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-filter-tag">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tags</SelectItem>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedTag !== "all" && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Filtering by:</span>
            <Badge variant="secondary" className="gap-1">
              {selectedTag}
              <button
                onClick={() => setSelectedTag("all")}
                className="ml-1 hover:text-foreground"
              >
                ×
              </button>
            </Badge>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredContacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              onEmail={(c) => console.log("Email contact:", c)}
              onEdit={(c) => console.log("Edit contact:", c)}
              onDelete={(c) => console.log("Delete contact:", c)}
            />
          ))}
        </div>

        {filteredContacts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No contacts found matching your filters</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
