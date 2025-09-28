import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from 'date-fns';
import { Party, Payment, Site } from "@shared/types";
import { HandCoins, UserPlus, Building2 } from "lucide-react";
import React from "react";
type ActivityItem = {
  type: 'payment' | 'new_client' | 'site_completed';
  timestamp: number;
  content: React.ReactNode;
  icon: React.ElementType;
};
interface RecentActivityProps {
  payments?: Payment[];
  parties?: Party[];
  sites?: Site[];
  isLoading: boolean;
}
export function RecentActivity({ payments = [], parties = [], sites = [], isLoading }: RecentActivityProps) {
  const activities: ActivityItem[] = React.useMemo(() => {
    const paymentActivities: ActivityItem[] = (payments || []).map(p => ({
      type: 'payment',
      timestamp: p.createdAt,
      content: (
        <p className="text-sm font-medium leading-none">
          Payment of <span className="font-bold">${p.amount.toFixed(2)}</span> received from "{parties?.find(party => party.id === p.partyId)?.name || 'a client'}".
        </p>
      ),
      icon: HandCoins,
    }));
    const newClientActivities: ActivityItem[] = (parties || []).filter(p => p.type === 'Client').map(p => ({
      type: 'new_client',
      timestamp: p.createdAt,
      content: <p className="text-sm font-medium leading-none">New client added: "{p.name}".</p>,
      icon: UserPlus,
    }));
    const siteCompletedActivities: ActivityItem[] = (sites || []).filter(s => s.status === 'Completed').map(s => ({
        type: 'site_completed',
        timestamp: s.createdAt, // Use createdAt for a consistent timestamp
        content: <p className="text-sm font-medium leading-none">Site "{s.name}" marked as Completed.</p>,
        icon: Building2,
    }));
    return [...paymentActivities, ...newClientActivities, ...siteCompletedActivities]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);
  }, [payments, parties, sites]);
  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A log of recent activities across your business.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))
        ) : activities.length > 0 ? (
          activities.map((activity, index) => (
            <div key={`${activity.type}-${activity.timestamp}-${index}`} className="flex items-center gap-4">
              <div className="p-2 bg-muted rounded-full">
                <activity.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                {activity.content}
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-sm text-muted-foreground py-8">
            No recent activity to display.
          </div>
        )}
      </CardContent>
    </Card>
  );
}