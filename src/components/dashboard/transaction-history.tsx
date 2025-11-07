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
import type { TransactionHistory as TransactionHistoryType } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Skeleton } from "../ui/skeleton";

function getStatusColor(status?: string) {
  switch (status) {
    case "completed":
      return "default";
    case "pending":
      return "secondary";
    case "failed":
      return "destructive";
    default:
      return "outline";
  }
}

function getTypeInfo(type: TransactionHistoryType["transactionType"]) {
  switch (type) {
    case "investment":
      return { className: "text-red-500", sign: "-" };
    case "withdrawal":
      return { className: "text-blue-500", sign: "-" };
    case "deposit":
      return { className: "text-green-500", sign: "+" };
    case "profit":
      return { className: "text-green-500", sign: "+" };
    case "referral_bonus":
        return { className: "text-yellow-500", sign: "+" };
    default:
      return { className: "", sign: "" };
  }
}

export function TransactionHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const transactionsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/transactionHistory`),
      orderBy("transactionDate", "desc")
    );
  }, [user, firestore]);

  const { data: transactions, isLoading } =
    useCollection<TransactionHistoryType>(transactionsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">All Transactions</CardTitle>
        <CardDescription>
          A complete log of your account activity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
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
                transactions &&
                transactions.map((transaction) => {
                  const typeInfo = getTypeInfo(transaction.transactionType);
                  return (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div
                          className={cn(
                            "font-medium capitalize",
                            typeInfo.className
                          )}
                        >
                          {transaction.transactionType.replace("_", " ")}
                        </div>
                      </TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell className={cn(typeInfo.className)}>
                        {typeInfo.sign}
                        {transaction.amount.toLocaleString()} XAF
                      </TableCell>
                      <TableCell>
                        {new Date(
                          transaction.transactionDate
                        ).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {transaction.status && (
                          <Badge
                            variant={getStatusColor(transaction.status)}
                            className="capitalize"
                          >
                            {transaction.status}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              {!isLoading && (!transactions || transactions.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    You have no transactions yet.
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
