"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "../ui/button";
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collectionGroup, query, where, doc, writeBatch, getDocs, collection } from "firebase/firestore";
import type { WithdrawalRequest } from "@/lib/types";
import { Skeleton } from "../ui/skeleton";
import { useUserProfiles } from "@/hooks/useUserProfiles";

type WithdrawalRequestWithUser = WithdrawalRequest & { userName?: string; userEmail?: string };

export function WithdrawalRequests() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const withdrawalsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collectionGroup(firestore, 'withdrawalRequests'),
            where("status", "==", "pending")
        );
    }, [firestore]);

    const { data: requests, isLoading } = useCollection<WithdrawalRequestWithUser>(withdrawalsQuery);
    const userIds = useMemoFirebase(() => requests?.map(r => r.userId) ?? [], [requests]);
    const { profiles, isLoading: profilesLoading } = useUserProfiles(userIds);

    const requestsWithUsers = useMemoFirebase(() => {
        return requests?.map(req => {
            const profile = profiles.find(p => p.id === req.userId);
            return {
                ...req,
                userName: profile ? `${profile.firstName} ${profile.lastName}` : 'Unknown User',
                userEmail: profile ? profile.email : 'N/A'
            }
        })
    }, [requests, profiles]);

    const handleAction = async (request: WithdrawalRequest, action: 'approved' | 'rejected') => {
        if (!firestore || !request.userId) return;

        const batch = writeBatch(firestore);

        const requestRef = doc(firestore, `users/${request.userId}/withdrawalRequests/${request.id}`);
        const updateData = { status: action, processedDate: new Date().toISOString() };
        batch.update(requestRef, updateData);

        if (action === 'approved') {
            const transactionRef = doc(collection(firestore, `users/${request.userId}/transactionHistory`));
            const transactionData = {
                id: transactionRef.id,
                userId: request.userId,
                transactionType: 'withdrawal',
                amount: request.amount,
                transactionDate: new Date().toISOString(),
                description: 'Withdrawal processed',
                status: 'completed'
            };
            batch.set(transactionRef, transactionData);
        }
        
        batch.commit()
            .then(() => {
                toast({
                    title: `Request ${action}`,
                    description: `The withdrawal request has been successfully ${action}.`,
                });
            })
            .catch((error) => {
                const permissionError = new FirestorePermissionError({
                    path: `users/${request.userId}/withdrawalRequests/${request.id}`,
                    operation: 'update',
                    requestResourceData: updateData
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    if (isLoading || profilesLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Pending Requests</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Array.from({ length: 3 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-8 w-32" /></TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        )
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Pending Requests</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requestsWithUsers && requestsWithUsers.length > 0 ? requestsWithUsers.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">
                    <div>{request.userName}</div>
                    <div className="text-xs text-muted-foreground">{request.userEmail}</div>
                </TableCell>
                <TableCell>{request.amount.toLocaleString()} XAF</TableCell>
                <TableCell>{new Date(request.requestDate).toLocaleDateString()}</TableCell>
                <TableCell>
                    <Badge variant={request.status === 'pending' ? 'secondary' : request.status === 'approved' ? 'default' : 'destructive'} className="capitalize">
                        {request.status}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">
                    {request.status === 'pending' ? (
                        <div className="space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleAction(request, 'approved')}>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleAction(request, 'rejected')}>
                                <XCircle className="mr-2 h-4 w-4" />
                                Decline
                            </Button>
                        </div>
                    ) : (
                        <span>Processed</span>
                    )}
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No pending withdrawal requests.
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
