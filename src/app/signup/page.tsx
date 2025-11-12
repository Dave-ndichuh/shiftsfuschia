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
import { useAuth, initiateEmailSignUp, useFirestore, useUser } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, FormEvent, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Agency } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Step, Stepper, Steps } from '@/components/ui/stepper';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const accountSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string()
});

const detailsSchema = z.object({
    ownerFirstName: z.string().min(1, "First name is required"),
    ownerLastName: z.string().min(1, "Last name is required"),
    agencyName: z.string().min(1, "Agency name is required"),
    phone: z.string().min(1, "Phone number is required"),
    address: z.string().min(1, "Address is required"),
    industry: z.string().min(1, "Industry is required"),
    website: z.string().optional(),
})

const signupSchema = accountSchema.merge(detailsSchema).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
type SignupForm = z.infer<typeof signupSchema>;


export default function SignupPage() {
    const [step, setStep] = useState(0);
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { user } = useUser();
    const { toast } = useToast();
    
    const {
        register,
        handleSubmit,
        trigger,
        formState: { errors, isSubmitting },
    } = useForm<SignupForm>({
        resolver: zodResolver(signupSchema),
    });

    useEffect(() => {
        if (user) {
            router.replace('/dashboard');
        }
    }, [user, router]);

    const handleNextStep = async () => {
        const isValid = await trigger(["email", "password", "confirmPassword"]);
        if (isValid) {
            setStep(1);
        }
    };

    const handlePreviousStep = () => {
        setStep(0);
    };

    const onSubmit: SubmitHandler<SignupForm> = async (data) => {
        if (!firestore) return;

        try {
            // Step 1: Create user in Firebase Auth
            const userCredential = await initiateEmailSignUp(auth, data.email, data.password);
            const user = userCredential.user;

            // Step 2: Create agency document in Firestore
            const agencyData: Omit<Agency, 'id'> = {
                name: data.agencyName,
                email: data.email,
                phone: data.phone,
                address: data.address,
                ownerFirstName: data.ownerFirstName,
                ownerLastName: data.ownerLastName,
                website: data.website,
                industry: data.industry,
            };
            
            const agencyDocRef = doc(firestore, 'agencies', user.uid);
            
            await setDoc(agencyDocRef, {
                id: user.uid,
                ...agencyData,
            });

            // This will trigger the useEffect to redirect to the dashboard
            // No need to manually push, onAuthStateChanged will handle it.
            toast({
                title: 'Account Created!',
                description: 'Welcome to Active Shifts. Redirecting you now...',
            });

        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'Sign Up Failed',
                description: error.message || 'An unexpected error occurred.',
            });
             if (error.code === 'auth/email-already-in-use') {
                setStep(0);
            }
            console.error("Signup error:", error);
        }
    };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Create an Agency Account</CardTitle>
          <CardDescription>
            Join our platform and start managing your workforce efficiently.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent>
                <Stepper initialStep={0} activeStep={step}>
                    <Step label="Account Details">
                        <div className="grid gap-4 mt-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" placeholder="m@example.com" {...register("email")} />
                                    {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input id="password" type="password" {...register("password")} />
                                    {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                                    <Input id="confirmPassword" type="password" {...register("confirmPassword")} />
                                    {errors.confirmPassword && <p className="text-destructive text-sm">{errors.confirmPassword.message}</p>}
                                </div>
                            </div>
                        </div>
                    </Step>
                     <Step label="Agency Information">
                         <div className="grid gap-4 mt-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="ownerFirstName">Owner First Name</Label>
                                    <Input id="ownerFirstName" {...register("ownerFirstName")} />
                                    {errors.ownerFirstName && <p className="text-destructive text-sm">{errors.ownerFirstName.message}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="ownerLastName">Owner Last Name</Label>
                                    <Input id="ownerLastName" {...register("ownerLastName")} />
                                    {errors.ownerLastName && <p className="text-destructive text-sm">{errors.ownerLastName.message}</p>}
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="agencyName">Agency Name</Label>
                                <Input id="agencyName" {...register("agencyName")} />
                                {errors.agencyName && <p className="text-destructive text-sm">{errors.agencyName.message}</p>}
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="address">Business Address</Label>
                                <Input id="address" {...register("address")} />
                                {errors.address && <p className="text-destructive text-sm">{errors.address.message}</p>}
                            </div>
                             <div className="grid md:grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input id="phone" type="tel" {...register("phone")} />
                                    {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="industry">Industry</Label>
                                    <Input id="industry" placeholder="e.g., Healthcare, Security" {...register("industry")} />
                                    {errors.industry && <p className="text-destructive text-sm">{errors.industry.message}</p>}
                                </div>
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="website">Website URL (Optional)</Label>
                                <Input id="website" {...register("website")} />
                            </div>
                        </div>
                    </Step>
                </Stepper>
            </CardContent>
            <CardFooter>
                <div className="flex w-full justify-between">
                    {step === 0 ? (
                         <div className="text-center text-sm">
                            Already have an account?{' '}
                            <Link href="/login" className="underline">
                                Login
                            </Link>
                        </div>
                    ) : (
                         <Button type="button" variant="outline" onClick={handlePreviousStep}>
                            Previous
                        </Button>
                    )}

                    {step === 0 ? (
                        <Button type="button" onClick={handleNextStep}>
                           Next
                        </Button>
                    ) : (
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating Account...' : 'Create Account'}
                        </Button>
                    )}
                </div>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
