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
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useState, FormEvent } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: 'Password Reset Email Sent',
        description: `If an account exists for ${email}, you will receive an email with instructions.`,
      });
      setIsSent(true);
    } catch (error: any) {
      // Don't reveal if the email exists or not for security reasons.
      // The toast message is intentionally vague.
      setError('Could not send password reset email. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An error occurred. Please try again later.',
      });
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            Enter your email address and we will send you a link to reset your
            password.
          </CardDescription>
        </CardHeader>
        {isSent ? (
          <CardContent>
            <p className="text-center text-muted-foreground">
                Please check your inbox for the password reset link.
            </p>
             <div className="mt-4 text-center">
                <Link href="/login" className="underline text-sm">
                    Back to Login
                </Link>
            </div>
          </CardContent>
        ) : (
          <form onSubmit={handlePasswordReset}>
            <CardContent className="grid gap-4">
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
              {error && <p className="text-destructive text-sm">{error}</p>}
            </CardContent>
            <CardFooter className="flex-col">
              <Button className="w-full" type="submit">
                Send Reset Link
              </Button>
               <div className="mt-4 text-center">
                <Link href="/login" className="underline text-sm">
                    Cancel
                </Link>
            </div>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
