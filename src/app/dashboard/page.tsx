'use client';

import { Overview } from "@/components/dashboard/overview";
import { ActiveInvestments } from "@/components/dashboard/active-investments";
import { useUser } from "@/firebase";
import { useUserProfiles } from "@/hooks/useUserProfiles";
import { useMemo, useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EarningsCard } from "@/components/dashboard/earnings-card";

export default function Dashboard() {
  const { user } = useUser();
  const userIds = useMemo(() => (user ? [user.uid] : []), [user]);
  const { profiles, isLoading } = useUserProfiles(userIds);
  const [greeting, setGreeting] = useState('');


  const currentUserProfile = profiles?.[0];

  useEffect(() => {
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };
    setGreeting(getGreeting());
  }, []);


  const userName = currentUserProfile ? `, ${currentUserProfile.firstName}` : "";

  return (
    <div className="flex-1 space-y-4">
       <div className="mb-8">
            {isLoading || !greeting ? (
              <Skeleton className="h-10 w-1/2" />
            ) : (
              <h1 className="text-3xl font-bold tracking-tight font-headline text-foreground">
                  {greeting}{userName}!
              </h1>
            )}
            <p className="mt-2 text-muted-foreground">Welcome back to your XAFest dashboard.</p>
        </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Overview />
        <EarningsCard />
      </div>
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight font-headline">My Active Investments</h2>
        <ActiveInvestments />
      </div>
    </div>
  );
}
