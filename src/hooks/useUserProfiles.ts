"use client"

import { useFirestore } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState, useMemo } from "react";

type UserProfile = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}

export function useUserProfiles(userIds: string[]) {
    const firestore = useFirestore();
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Memoize the userIds array to prevent unnecessary re-fetches
    const stableUserIds = useMemo(() => userIds, [JSON.stringify(userIds)]);

    useEffect(() => {
        if (!firestore || stableUserIds.length === 0) {
            setProfiles([]);
            return;
        }

        const fetchProfiles = async () => {
            setIsLoading(true);
            try {
                // Firestore 'in' queries are limited to 30 elements.
                // We batch the requests to handle more than 30 userIds.
                const batches = [];
                for (let i = 0; i < stableUserIds.length; i += 30) {
                    const batchIds = stableUserIds.slice(i, i + 30);
                    const q = query(collection(firestore, "users"), where("id", "in", batchIds));
                    batches.push(getDocs(q));
                }

                const allSnapshots = await Promise.all(batches);
                const userProfiles: UserProfile[] = [];

                allSnapshots.forEach(snapshot => {
                    snapshot.forEach(doc => {
                        userProfiles.push(doc.data() as UserProfile);
                    });
                });
                
                setProfiles(userProfiles);
            } catch (error) {
                console.error("Error fetching user profiles:", error);
                setProfiles([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfiles();
    }, [firestore, stableUserIds]);

    return { profiles, isLoading };
}
