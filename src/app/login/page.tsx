
'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useFirestore } from '@/firebase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent, useEffect, useCallback } from 'react';
import { useUser } from '@/firebase';
import { signInWithEmailAndPassword, getAuth, isSignInWithEmailLink, signInWithEmailLink, User } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { collection, query, where, getDocs, writeBatch, doc } from 'firebase/firestore';
import { UserRole } from '@/lib/types';


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessingLink, setIsProcessingLink] = useState(true);
  const [emailLinkMode, setEmailLinkMode] = useState(false);
  
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const updateUserRoleWithUID = async (user: User) => {
    if (!user.email || !firestore) return;

    // Find the user role document where email matches and UID is not yet set.
    const userRolesRef = collection(firestore, 'users');
    const q = query(userRolesRef, where('email', '==', user.email), where('uid', '==', null));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        const batch = writeBatch(firestore);
        querySnapshot.forEach(docSnap => {
            // Found a pre-created role document. Update it with the new UID.
            const userRoleRef = doc(firestore, 'users', docSnap.id);
            batch.update(userRoleRef, { uid: user.uid });
        });
        // A single user should only have one pre-created role, but we batch just in case.
        await batch.commit();
    }
  };


  const processSignInLink = useCallback(async () => {
    const auth = getAuth();
    if (isSignInWithEmailLink(auth, window.location.href)) {
      setEmailLinkMode(true);
      let emailFromStorage = window.localStorage.getItem('emailForSignIn');
      if (emailFromStorage) {
        try {
          const result = await signInWithEmailLink(auth, emailFromStorage, window.location.href);
          window.localStorage.removeItem('emailForSignIn');
          
          await updateUserRoleWithUID(result.user);

          toast({
            title: "Sign-in successful",
            description: "Welcome! Please create a password to secure your account.",
          });
          
          router.push('/reset-password');
          
        } catch (error: any) {
          setError("The sign-in link is invalid or has expired. Please try again.");
          toast({
            variant: "destructive",
            title: "Sign In Failed",
            description: "The sign-in link is invalid or has expired.",
          });
        } finally {
            setIsProcessingLink(false);
        }
      } else {
        // Email not found, prompt user to enter it in the form.
        setError("Please enter your email to complete the sign-in process.");
        setIsProcessingLink(false);
      }
    } else {
      setIsProcessingLink(false);
      setEmailLinkMode(false);
    }
  }, [router, toast, firestore]);


  useEffect(() => {
    if (user && !isUserLoading) {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, router]);
  
  useEffect(() => {
    processSignInLink();
  }, [processSignInLink]);


  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const auth = getAuth();

    if (emailLinkMode && email) {
       try {
        const result = await signInWithEmailLink(auth, email, window.location.href);
        window.localStorage.removeItem('emailForSignIn');
        
        await updateUserRoleWithUID(result.user);

        toast({
          title: "Sign-in successful",
          description: "Welcome! Please create a password to secure your account.",
        });
        
        router.push('/reset-password');

      } catch (error: any) {
        setError(error.message);
        toast({ variant: "destructive", title: "Sign In Failed", description: "The sign-in link is invalid or has expired."});
      }
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      setError(error.message);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Please check your email and password.",
      });
    }
  };

  if (isProcessingLink && emailLinkMode) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">Verifying...</CardTitle>
                    <CardDescription>
                        Please wait while we verify your sign-in link.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground">You will be redirected shortly.</div>
                </CardContent>
            </Card>
        </div>
    )
  }


  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Worker & Client Login</CardTitle>
          <CardDescription>
            {emailLinkMode
              ? "Confirm your email to complete sign-in from your invitation."
              : "Use this page to log in if you are a worker or client."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="grid gap-4">
             {emailLinkMode && (
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Magic Link Sign-In</AlertTitle>
                    <AlertDescription>
                        You've used a special sign-in link. Please confirm your email below to proceed.
                    </AlertDescription>
                </Alert>
            )}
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
            {!emailLinkMode && (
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
            )}
             <div className="text-sm">
              <Link
                href="/forgot-password"
                className="underline"
              >
                Forgot your password?
              </Link>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button className="w-full" type="submit">
              {emailLinkMode ? "Complete Sign-In" : "Sign in"}
            </Button>
             <div className="mt-4 text-center text-sm">
              Are you an agency?{' '}
              <Link href="/agency/login" className="underline">
                Agency Login
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
