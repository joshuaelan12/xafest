"use client"

import { useFirestore, useMemoFirebase } from "@/firebase";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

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

    useEffect(() => {
        if (!firestore || userIds.length === 0) {
            setProfiles([]);
            return;
        }

        const fetchProfiles = async () => {
            setIsLoading(true);
            try {
                // Firestore 'in' queries are limited to 30 elements.
                // We need to batch the requests if there are more.
                const batches = [];
                for (let i = 0; i < userIds.length; i += 30) {
                    const batchIds = userIds.slice(i, i + 30);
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
    }, [firestore, userIds]);

    return { profiles, isLoading };
}
