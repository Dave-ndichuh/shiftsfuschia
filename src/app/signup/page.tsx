'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getAuth } from 'firebase/auth';
import { useFirestore } from '@/firebase';
import { doc, setDoc, writeBatch } from 'firebase/firestore';
import { Agency, UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Step, Stepper } from '@/components/ui/stepper';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { Steps as TourSteps } from 'intro.js-react';
import { tourOptions, isTourRunning, endTour } from '@/lib/tour';
import { createUserWithEmailAndPassword } from 'firebase/auth';

const accountSchema = z
  .object({
    email: z.string().email({ message: 'Please enter a valid email address.' }),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long.' }),
    confirmPassword: z.string(),
  });

const detailsSchema = z.object({
  ownerFirstName: z.string().min(1, { message: 'First name is required.' }),
  ownerLastName: z.string().min(1, { message: 'Last name is required.' }),
  agencyName: z.string().min(1, { message: 'Agency name is required.' }),
  businessAddress: z.string().min(1, { message: 'Address is required.' }),
  phone: z.string().min(1, { message: 'Phone number is required.' }),
  industry: z.string().min(1, { message: 'Industry is required.' }),
  website: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});

const combinedSchema = accountSchema.merge(detailsSchema).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SignupForm = z.infer<typeof combinedSchema>;

const steps = [
  { label: 'Account Details' },
  { label: 'Agency Information' },
];

export default function SignupPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const methods = useForm<SignupForm>({
    resolver: zodResolver(combinedSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      ownerFirstName: '',
      ownerLastName: '',
      agencyName: '',
      businessAddress: '',
      phone: '',
      industry: '',
      website: '',
    },
  });

  const {
    handleSubmit,
    trigger,
    formState: { errors },
  } = methods;

  const handleNextStep = async () => {
    const fieldsToValidate: (keyof SignupForm)[] = currentStep === 0 
      ? ['email', 'password', 'confirmPassword'] 
      : ['ownerFirstName', 'ownerLastName', 'agencyName', 'businessAddress', 'phone', 'industry'];

    const isValid = await trigger(fieldsToValidate);
    
    if (isValid) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const processSignup = async (data: SignupForm) => {
    setIsSubmitting(true);
    const auth = getAuth();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      const batch = writeBatch(firestore);

      // 1. Create the Agency document
      const agencyRef = doc(firestore, 'agencies', user.uid);
      const agencyData: Agency = {
        id: user.uid,
        name: data.agencyName,
        email: data.email,
        phone: data.phone,
        address: data.businessAddress,
        ownerFirstName: data.ownerFirstName,
        ownerLastName: data.ownerLastName,
        industry: data.industry,
        website: data.website || '',
      };
      batch.set(agencyRef, agencyData);

      // 2. Create the UserRole document
      const userRoleRef = doc(firestore, 'users', user.uid);
      const userRoleData: UserRole = {
        uid: user.uid,
        email: user.email!,
        role: 'agency',
        agencyId: user.uid,
        entityId: user.uid,
      }
      batch.set(userRoleRef, userRoleData);

      await batch.commit();
      
      toast({
        title: 'Account Created!',
        description: 'Your agency has been successfully registered.',
      });

      router.push('/dashboard');

    } catch (error: any) {
      setIsSubmitting(false);
      let errorMessage = "An unexpected error occurred. Please try again.";
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already in use. Please use a different email or log in.';
        setCurrentStep(0); // Go back to the email step
      }
      
      if (error instanceof FirestorePermissionError) {
          errorEmitter.emit('permission-error', error);
          errorMessage = 'You do not have permission to create an agency. Please contact support.'
      }

      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: errorMessage,
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <TourSteps enabled={isTourRunning()} steps={tourOptions.steps} initialStep={tourOptions.initialStep} onExit={endTour} options={tourOptions.options} />
      <Card className="w-full max-w-2xl" data-tour="step-2">
        <CardHeader>
          <Stepper initialStep={0} steps={steps} activeStep={currentStep} className="mb-4" />
          <CardTitle className="text-2xl">Create an Agency Account</CardTitle>
          <CardDescription>
            {currentStep === 0
              ? 'Start by creating your login credentials.'
              : 'Tell us a bit about your agency.'}
          </CardDescription>
        </CardHeader>
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(processSignup)}>
            <CardContent>
              {currentStep === 0 && (
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" {...methods.register('email')} />
                    {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" {...methods.register('password')} />
                    {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input id="confirmPassword" type="password" {...methods.register('confirmPassword')} />
                    {errors.confirmPassword && <p className="text-destructive text-sm">{errors.confirmPassword.message}</p>}
                  </div>
                </div>
              )}
              {currentStep === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="ownerFirstName">Owner First Name</Label>
                    <Input id="ownerFirstName" {...methods.register('ownerFirstName')} />
                    {errors.ownerFirstName && <p className="text-destructive text-sm">{errors.ownerFirstName.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ownerLastName">Owner Last Name</Label>
                    <Input id="ownerLastName" {...methods.register('ownerLastName')} />
                    {errors.ownerLastName && <p className="text-destructive text-sm">{errors.ownerLastName.message}</p>}
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="agencyName">Agency Name</Label>
                    <Input id="agencyName" {...methods.register('agencyName')} />
                    {errors.agencyName && <p className="text-destructive text-sm">{errors.agencyName.message}</p>}
                  </div>
                  <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="businessAddress">Business Address</Label>
                    <Input id="businessAddress" {...methods.register('businessAddress')} />
                    {errors.businessAddress && <p className="text-destructive text-sm">{errors.businessAddress.message}</p>}
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" {...methods.register('phone')} />
                    {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input id="industry" placeholder="e.g. Healthcare, Construction" {...methods.register('industry')} />
                    {errors.industry && <p className="text-destructive text-sm">{errors.industry.message}</p>}
                  </div>
                   <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="website">Website (Optional)</Label>
                    <Input id="website" {...methods.register('website')} />
                    {errors.website && <p className="text-destructive text-sm">{errors.website.message}</p>}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              <div>
                {currentStep === 0 && (
                  <div className="text-center text-sm">
                    Already have an account?{' '}
                    <Link href="/login" className="underline">Login</Link>
                  </div>
                )}
                {currentStep > 0 && (
                  <Button type="button" variant="outline" onClick={handlePreviousStep}>
                    Previous
                  </Button>
                )}
              </div>
              <div data-tour={currentStep < steps.length - 1 ? "step-2-next" : "step-2-submit"}>
                {currentStep < steps.length - 1 ? (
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
        </FormProvider>
      </Card>
    </div>
  );
}
