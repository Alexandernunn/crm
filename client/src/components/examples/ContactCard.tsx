import { ContactCard } from "../ContactCard";

export default function ContactCardExample() {
  const contact = {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.j@techcorp.com",
    company: "TechCorp",
    jobTitle: "Product Manager",
    tags: ["VIP", "Enterprise"],
    lastContact: "2 days ago",
  };

  return (
    <div className="p-6 max-w-md">
      <ContactCard
        contact={contact}
        onEmail={(c) => console.log("Email contact:", c)}
        onEdit={(c) => console.log("Edit contact:", c)}
        onDelete={(c) => console.log("Delete contact:", c)}
      />
    </div>
  );
}
