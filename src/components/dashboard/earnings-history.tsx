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
import type { TransactionHistory as TransactionHistoryType } from "@/lib/types";
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import { Skeleton } from "../ui/skeleton";

export function EarningsHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const earningsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/transactionHistory`),
      where("transactionType", "==", "profit"),
      orderBy("transactionDate", "desc")
    );
  }, [user, firestore]);

  const { data: earnings, isLoading } =
    useCollection<TransactionHistoryType>(earningsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Daily Earnings</CardTitle>
        <CardDescription>
          A log of daily profits from your investments.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-4 w-20 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading &&
                earnings &&
                earnings.length > 0 &&
                earnings.map((earning) => (
                  <TableRow key={earning.id}>
                    <TableCell className="font-medium">
                      {earning.description}
                    </TableCell>
                    <TableCell>
                      {new Date(earning.transactionDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right font-medium text-green-500">
                      +{earning.amount.toLocaleString()} XAF
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading && (!earnings || earnings.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    You have not earned any profits yet.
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
