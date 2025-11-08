'use client';

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle, User, Calendar, CircleDollarSign } from 'lucide-react';
import {
  useFirestore,
  useCollection,
  useMemoFirebase,
  FirestorePermissionError,
  errorEmitter,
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

  const userIds = useMemo(
    () => requests?.map((r) => r.userId) ?? [],
    [requests]
  );
  const { profiles, isLoading: profilesLoading } = useUserProfiles(userIds);

  const requestsWithUsers = useMemo(() => {
    if (!requests || profilesLoading) return [];
    return requests.map((req) => {
      const profile = profiles.find((p) => p.id === req.userId);
      return {
        ...req,
        userName: profile
          ? `${profile.firstName} ${profile.lastName}`
          : 'Unknown User',
        userEmail: profile ? profile.email : 'N/A',
      };
    });
  }, [requests, profiles, profilesLoading]);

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
      where('status', '==', 'pending'),
      where('amount', '==', request.amount)
    );
    
    try {
        const transactionSnapshot = await getDocs(transactionQuery);
        if (!transactionSnapshot.empty) {
          const transactionDoc = transactionSnapshot.docs[0];
          batch.update(transactionDoc.ref, {
            status: action,
            description:
              action === 'completed' ? 'Deposit completed' : 'Deposit failed',
          });
        }

        // 3. If completed, handle referral bonus
        if (action === 'completed') {
            const userRef = doc(firestore, `users/${request.userId}`);
            const userSnap = await getDoc(userRef);
            const userData = userSnap.data() as UserProfile;

            if (userData?.referredBy) {
                const userDeposits = await getDocs(
                    query(
                        collection(firestore, `users/${request.userId}/deposits`),
                        where('status', '==', 'completed')
                    )
                );
                
                if (userDeposits.empty) { // This is their first completed deposit
                    const referrerId = userData.referredBy;
                    const bonusAmount = request.amount * REFERRAL_BONUS_RATE;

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

                    const referralsRef = collection(firestore, `users/${referrerId}/referrals`);
                    const referralQuery = query(referralsRef, where("referredUserId", "==", request.userId));
                    const referralSnapshot = await getDocs(referralQuery);
                    if (!referralSnapshot.empty) {
                        const referralDoc = referralSnapshot.docs[0];
                        batch.update(referralDoc.ref, { bonusAwarded: true });
                    }
                }
            }
        }

        await batch.commit();

        toast({
          title: `Request ${action}`,
          description: `The deposit request has been successfully updated to ${action}.`,
        });

    } catch(error) {
        console.error("Error processing deposit action:", error);
        const permissionError = new FirestorePermissionError({
          path: `batch write for deposit ${request.id}`,
          operation: 'update',
          requestResourceData: { status: action },
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
          variant: "destructive",
          title: "Action failed",
          description: "Could not update the deposit status. Check permissions.",
        });
    }
  };

  const showLoading = isLoading || (requests && requests.length > 0 && profilesLoading);

  if (showLoading) {
    return (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
             {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2">
                        <Skeleton className="h-10 w-24" />
                        <Skeleton className="h-10 w-24" />
                    </CardFooter>
                </Card>
             ))}
        </div>
    )
  }

  if (requestsWithUsers.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center h-[400px]">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <CircleDollarSign className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-6 text-xl font-semibold">No Pending Deposits</h3>
            <p className="mt-2 text-sm text-muted-foreground">When new users submit deposits for approval, they will appear here.</p>
        </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {requestsWithUsers.map((request) => (
            <Card key={request.id} className="flex flex-col">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{request.amount.toLocaleString()} XAF</CardTitle>
                    <CardDescription>
                        <Badge variant="secondary" className="capitalize">{request.status}</Badge>
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow space-y-3">
                     <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-muted-foreground"/>
                        <div className="flex flex-col">
                            <span className="font-medium">{request.userName}</span>
                            <span className="text-xs text-muted-foreground">{request.userEmail}</span>
                        </div>
                     </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground"/>
                        <span>{new Date(request.depositDate).toLocaleDateString()}</span>
                     </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                     <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleAction(request, 'failed')}
                        >
                        <XCircle className="mr-2 h-4 w-4" />
                        Decline
                    </Button>
                     <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAction(request, 'completed')}
                        >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Approve
                    </Button>
                </CardFooter>
            </Card>
        ))}
    </div>
  );
}
