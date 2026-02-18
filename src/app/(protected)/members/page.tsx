"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Crown, Shield, User } from "lucide-react";

interface Member {
  name: string;
  role: "President" | "Vice President" | "Secretary" | "Member";
}

const members: Member[] = [
  { name: "Matheus Casillo", role: "President" },
];

const roleConfig = {
  President: { icon: Crown, variant: "default" as const, color: "bg-yellow-100 text-yellow-800" },
  "Vice President": { icon: Shield, variant: "secondary" as const, color: "bg-purple-100 text-purple-800" },
  Secretary: { icon: User, variant: "secondary" as const, color: "bg-blue-100 text-blue-800" },
  Member: { icon: User, variant: "outline" as const, color: "bg-gray-100 text-gray-800" },
};

export default function MembersPage() {
  return (
    <div className="min-h-screen bg-muted/40 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Users className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold">Club Members</h1>
        </div>
        <p className="text-muted-foreground mb-8">
          Horizon High School PSAT Study Club
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {members.map((member) => {
            const config = roleConfig[member.role];
            const Icon = config.icon;

            return (
              <Card key={member.name}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <Badge variant={config.variant} className="mt-1">
                      {member.role}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
