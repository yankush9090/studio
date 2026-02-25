'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Stethoscope, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppData } from '@/context/app-data-context';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { employees, isDataLoaded } = useAppData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const employee = employees.find(
        (emp) => emp.email && emp.email.trim().toLowerCase() === email.trim().toLowerCase() && emp.password === password
      );

      if (employee) {
        toast({
          title: 'Login Successful',
          description: `Welcome back, ${employee.name}!`,
        });
        
        let redirectPath = `/dashboard?role=${employee.role}&id=${employee.id}`;
        // Special redirect for the shared nursing station login
        if (employee.name === 'Nursing Station') {
            redirectPath = `/nursing-station?role=${employee.role}&id=${employee.id}`;
        }
        
        router.push(redirectPath);

      } else {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'Invalid email or password.',
        });
        setIsLoading(false);
      }
    }, 1000);
  };

  const handleForgotPassword = () => {
    if (!email) {
      toast({
        variant: 'destructive',
        title: 'Email Required',
        description: 'Please enter your email address to reset your password.',
      });
      return;
    }
    toast({
      title: 'Password Reset',
      description: `A password reset link has been sent to ${email}.`,
    });
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2">
            <Stethoscope className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">MediTrack Pro</h1>
          </div>
          <p className="mt-2 text-muted-foreground">
            Advanced Hospital Management System Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="e.g., a.gupta@meditrack.pro"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading || !isDataLoaded}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Button
                type="button"
                variant="link"
                className="h-auto p-0 text-xs"
                onClick={handleForgotPassword}
                disabled={isLoading || !isDataLoaded}
              >
                Forgot password?
              </Button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading || !isDataLoaded}
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute inset-y-0 right-0 h-full w-10 text-muted-foreground"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isLoading || !isDataLoaded}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span className="sr-only">
                  {showPassword ? 'Hide password' : 'Show password'}
                </span>
              </Button>
            </div>
          </div>
          <div className="!mt-6">
            <Button type="submit" className="w-full" disabled={isLoading || !isDataLoaded}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Signing In...' : !isDataLoaded ? 'Loading...' : 'Sign In'}
            </Button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Don't have an account? Please contact your hospital administrator.
        </p>
        
        <div className="mt-8 text-center">
            <Button variant="link" asChild className="text-sm text-muted-foreground">
                <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to Website</Link>
            </Button>
        </div>
      </div>
    </div>
  );
}
