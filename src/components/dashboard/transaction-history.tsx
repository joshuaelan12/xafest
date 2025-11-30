"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { AlertCircle } from "lucide-react";


export function TransactionHistory() {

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
            <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-48 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center gap-4">
                      <AlertCircle className="h-10 w-10 text-destructive" />
                      <p className="font-medium">Transaction History Unavailable</p>
                      <p className="max-w-md text-sm">We are currently experiencing technical difficulties and cannot display your transaction history. Please check back later. We apologize for the inconvenience.</p>
                    </div>
                  </TableCell>
                </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
