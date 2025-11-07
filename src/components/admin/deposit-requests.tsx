'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
  useFirestore,
  useCollection,
  useMemoFirebase,
  errorEmitter,
  FirestorePermissionError,
  addDocumentNonBlocking,
} from '@/firebase';
import {
  collectionGroup,
  query,
  where,
  doc,
  writeBatch,
  getDocs,
  collection,
  getDoc,
} from 'firebase/firestore';
import type { Deposit, UserProfile } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import { useUserProfiles } from '@/hooks/useUserProfiles';

type DepositWithUser = Deposit & { userName?: string; userEmail?: string };

const REFERRAL_BONUS_RATE = 0.3; // 30%

export function DepositRequests() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const depositsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collectionGroup(firestore, 'deposits'),
      where('status', '==', 'pending')
    );
  }, [firestore]);

  const { data: requests, isLoading } =
    useCollection<DepositWithUser>(depositsQuery);
  const userIds = useMemoFirebase(
    () => requests?.map((r) => r.userId) ?? [],
    [requests]
  );
  const { profiles, isLoading: profilesLoading } = useUserProfiles(userIds);

  const requestsWithUsers = useMemoFirebase(() => {
    return requests?.map((req) => {
      const profile = profiles.find((p) => p.id === req.userId);
      return {
        ...req,
        userName: profile
          ? `${profile.firstName} ${profile.lastName}`
          : 'Unknown User',
        userEmail: profile ? profile.email : 'N/A',
      };
    });
  }, [requests, profiles]);

  const handleAction = async (
    request: Deposit,
    action: 'completed' | 'failed'
  ) => {
    if (!firestore || !request.userId) return;

    const batch = writeBatch(firestore);

    // 1. Update deposit status
    const depositRef = doc(
      firestore,
      `users/${request.userId}/deposits/${request.id}`
    );
    batch.update(depositRef, { status: action });

    // 2. Find and update the corresponding transaction history
    const transactionQuery = query(
      collection(firestore, `users/${request.userId}/transactionHistory`),
      where('transactionType', '==', 'deposit'),
      where('transactionDate', '==', request.depositDate), // This link might be fragile
      where('status', '==', 'pending')
    );

    const transactionSnapshot = await getDocs(transactionQuery);
    if (!transactionSnapshot.empty) {
      const transactionDoc = transactionSnapshot.docs[0];
      const transactionRef = doc(
        firestore,
        `users/${request.userId}/transactionHistory/${transactionDoc.id}`
      );
      batch.update(transactionRef, {
        status: action,
        description:
          action === 'completed' ? 'Deposit completed' : 'Deposit failed',
      });
    }

    // 3. If completed, handle referral bonus
    if (action === 'completed') {
      try {
        const userRef = doc(firestore, `users/${request.userId}`);
        const userSnap = await getDoc(userRef);
        const userData = userSnap.data() as UserProfile;

        // Check if this is the user's first deposit and they were referred
        if (userData?.referredBy) {
          const userTransactions = await getDocs(
            query(
              collection(firestore, `users/${request.userId}/transactionHistory`),
              where('transactionType', '==', 'deposit'),
              where('status', '==', 'completed')
            )
          );
          
          // If there's only 1 completed deposit (the one in this batch), it's their first
          if (userTransactions.size === 0) {
            const referrerId = userData.referredBy;
            const bonusAmount = request.amount * REFERRAL_BONUS_RATE;

            // Create bonus transaction for referrer
            const bonusTransactionRef = doc(collection(firestore, `users/${referrerId}/transactionHistory`));
            batch.set(bonusTransactionRef, {
              id: bonusTransactionRef.id,
              userId: referrerId,
              transactionType: 'referral_bonus',
              amount: bonusAmount,
              transactionDate: new Date().toISOString(),
              description: `Referral bonus from ${userData.firstName} ${userData.lastName}`,
              status: 'completed',
            });

             // Update the referral document
             const referralsRef = collection(firestore, `users/${referrerId}/referrals`);
             const referralQuery = query(referralsRef, where("referredUserId", "==", request.userId));
             const referralSnapshot = await getDocs(referralQuery);
             if (!referralSnapshot.empty) {
                 const referralDoc = referralSnapshot.docs[0];
                 batch.update(referralDoc.ref, { bonusAwarded: true });
             }
          }
        }
      } catch (e) {
          console.error("Failed to process referral bonus:", e);
          // Don't block the main action for this
      }
    }


    batch
      .commit()
      .then(() => {
        toast({
          title: `Request ${action}`,
          description: `The deposit request has been successfully updated to ${action}.`,
        });
      })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: `users/${request.userId}/deposits/${request.id}`,
          operation: 'update',
          requestResourceData: { status: action },
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  if (isLoading || profilesLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Pending Deposits</CardTitle>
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
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-32" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Pending Deposits</CardTitle>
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
              {requestsWithUsers && requestsWithUsers.length > 0 ? (
                requestsWithUsers.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">
                      <div>{request.userName}</div>
                      <div className="text-xs text-muted-foreground">
                        {request.userEmail}
                      </div>
                    </TableCell>
                    <TableCell>{request.amount.toLocaleString()} XAF</TableCell>
                    <TableCell>
                      {new Date(request.depositDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          request.status === 'pending'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className="capitalize"
                      >
                        {request.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(request, 'completed')}
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleAction(request, 'failed')}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Decline
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center h-24 text-muted-foreground"
                  >
                    No pending deposit requests.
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
