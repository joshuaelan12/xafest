'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useAuth,
  useFirestore,
  addDocumentNonBlocking,
  setDocumentNonBlocking,
  FirestorePermissionError,
  errorEmitter
} from '@/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { adminUser } from '@/lib/data';
import { Check, Loader2 } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    if (!auth || !firestore) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Authentication service not available.",
      });
      setLoading(false);
      return;
    }
    
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (userCredential.user.email === adminUser.email) {
        // Ensure the admin role document exists
        const adminRoleRef = doc(firestore, 'roles_admin', userCredential.user.uid);
        const adminRoleData = { isAdmin: true };
        
        // Use non-blocking write and handle permission errors centrally
        setDoc(adminRoleRef, adminRoleData).catch((error) => {
            const permissionError = new FirestorePermissionError({
                path: adminRoleRef.path,
                operation: 'create',
                requestResourceData: adminRoleData,
            });
            errorEmitter.emit('permission-error', permissionError);
        });

        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      console.error('Login failed with error code:', error.code);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Invalid email or password. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="m@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center">
          <Label htmlFor="password">Password</Label>
          <Link href="#" className="ml-auto inline-block text-sm underline">
            Forgot your password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [loading, setLoading] = useState(false);

  // States for referral verification
  const [referralCode, setReferralCode] = useState('');
  const [referrerId, setReferrerId] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [referralMessage, setReferralMessage] = useState<string | null>(null);
  const [isReferralVerified, setIsReferralVerified] = useState(false);


  const handleVerifyReferral = async () => {
    if (!referralCode || !firestore) {
      setReferralMessage('Please enter a code to verify.');
      return;
    }
    setIsVerifying(true);
    setReferralMessage(null);
    setIsReferralVerified(false);
    setReferrerId(null);

    const usersRef = collection(firestore, 'users');
    const q = query(usersRef, where('referralCode', '==', referralCode.trim().toUpperCase()));
    
    try {
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        setReferralMessage('This referral code is not valid.');
      } else {
        const referrerDoc = querySnapshot.docs[0];
        setReferrerId(referrerDoc.id);
        const referrerData = referrerDoc.data();
        setReferralMessage(`Code verified for: ${referrerData.firstName} ${referrerData.lastName}`);
        setIsReferralVerified(true);
      }
    } catch (error) {
      console.error("Referral verification failed:", error);
      setReferralMessage('Could not verify code. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    if (!auth || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: 'Database service is not available.',
      });
      setLoading(false);
      return;
    }

    if (referralCode && !isReferralVerified) {
        toast({
            variant: 'destructive',
            title: 'Unverified Referral Code',
            description: 'Please verify the referral code before creating an account.',
        });
        setLoading(false);
        return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      const userDocRef = doc(firestore, 'users', user.uid);
      const userDocData = {
        id: user.uid,
        email: user.email,
        firstName: firstName,
        lastName: lastName,
        phone: phone,
        dateOfBirth: dateOfBirth,
        signupDate: new Date().toISOString(),
        isAdmin: false,
        referralCode: user.uid.substring(0, 8).toUpperCase(), // Unique referral code
        referredBy: referrerId,
        firstDepositCompleted: false, // Initialize this flag
      };

      await setDoc(userDocRef, userDocData);

      toast({
        title: 'Account Created',
        description: 'You have successfully created an account.',
      });
      router.push('/dashboard');
    } catch (error: any) {
        if (error.code && error.code.startsWith('auth/')) {
            let description = 'An unexpected error occurred. Please try again.';
            if (error.code === 'auth/email-already-in-use') {
                description = 'This email address is already in use. Please use a different email or log in.';
            } else if (error.message) {
                description = error.message;
            }
            toast({
                variant: 'destructive',
                title: 'Signup Failed',
                description: description,
            });
        } else {
            // This is likely a Firestore permission error
            const userDocData = {
                id: 'new-user-placeholder-id',
                email: email,
                firstName: firstName,
                lastName: lastName,
                phone: phone,
                dateOfBirth: dateOfBirth,
                signupDate: new Date().toISOString(),
                isAdmin: false,
                referralCode: 'TEMPCODE',
                referredBy: referrerId,
                firstDepositCompleted: false,
            };

            const permissionError = new FirestorePermissionError({
                path: 'users/new-user-placeholder-id',
                operation: 'create',
                requestResourceData: userDocData,
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSignup} className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="first-name">First name</Label>
          <Input
            id="first-name"
            placeholder="Max"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="last-name">Last name</Label>
          <Input
            id="last-name"
            placeholder="Robinson"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="m@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+237 6XX XXX XXX"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="date-of-birth">Date of Birth</Label>
          <Input
            id="date-of-birth"
            type="date"
            required
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="referral-code">Referral Code (Optional)</Label>
        <div className="flex items-center gap-2">
            <Input
            id="referral-code"
            type="text"
            placeholder="Enter referral code"
            value={referralCode}
            onChange={(e) => {
              setReferralCode(e.target.value);
              setIsReferralVerified(false);
              setReferralMessage(null);
            }}
            />
            <Button type="button" variant="outline" onClick={handleVerifyReferral} disabled={isVerifying || !referralCode}>
                {isVerifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                <span className="ml-2 hidden sm:inline">Verify</span>
            </Button>
        </div>
        {referralMessage && (
            <p className={`text-sm ${isReferralVerified ? 'text-green-500' : 'text-destructive'}`}>
                {referralMessage}
            </p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={loading || (!!referralCode && !isReferralVerified)}>
        {loading ? 'Creating account...' : 'Create an account'}
      </Button>
    </form>
  );
}
