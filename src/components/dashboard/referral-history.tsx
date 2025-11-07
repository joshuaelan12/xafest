"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Referral } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Skeleton } from "../ui/skeleton";

export function ReferralHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const referralsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/referrals`),
      orderBy("signupDate", "desc")
    );
  }, [user, firestore]);

  const { data: referrals, isLoading } = useCollection<Referral>(referralsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Referral History</CardTitle>
        <CardDescription>
          A log of users you have referred and your bonus status.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Referred User</TableHead>
              <TableHead>Signup Date</TableHead>
              <TableHead className="text-right">Bonus Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-6 w-20" />
                  </TableCell>
                </TableRow>
              ))}
            {!isLoading &&
              referrals &&
              referrals.map((referral) => (
                <TableRow key={referral.id}>
                  <TableCell className="font-medium">
                    {referral.referredUserEmail}
                  </TableCell>
                  <TableCell>
                    {new Date(referral.signupDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        referral.bonusAwarded ? "default" : "secondary"
                      }
                    >
                      {referral.bonusAwarded ? "Awarded" : "Pending Deposit"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            {!isLoading && (!referrals || referrals.length === 0) && (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="h-24 text-center text-muted-foreground"
                >
                  You have not referred any users yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </div>
      </CardContent>
    </Card>
  );
}
