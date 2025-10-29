import { StatsCard } from "../StatsCard";
import { Users } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Contacts"
        value="248"
        icon={Users}
        trend={{ value: "12%", isPositive: true }}
        description="from last month"
      />
    </div>
  );
}
