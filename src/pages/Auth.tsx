import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { SpotifyLogo } from '@/components/SpotifyLogo';
import { Eye, EyeOff } from 'lucide-react';

interface ValidationErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function Auth() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const [isLogin, setIsLogin] = useState(mode === 'login'); // Default based on URL param
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetEmailError, setResetEmailError] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Sync mode with URL param
  useEffect(() => {
    setIsLogin(mode === 'login');
    setShowForgotPassword(false);
  }, [mode]);

  // Validate reset email with detailed error messages
  const validateResetEmail = (email: string): string | null => {
    const trimmedEmail = email.trim();
    
    // Check if empty
    if (!trimmedEmail) {
      return 'Email address is required';
    }
    
    // Check for @ symbol
    if (!trimmedEmail.includes('@')) {
      return 'Email must contain @ symbol';
    }
    
    // Check for domain
    const parts = trimmedEmail.split('@');
    if (parts.length !== 2 || !parts[1].includes('.')) {
      return 'Please enter a valid email domain (e.g., gmail.com)';
    }
    
    // Full email validation
    if (!validateEmail(trimmedEmail)) {
      return 'Please enter a valid email address';
    }
    
    return null; // Valid
  };

  // Handle reset email input change with real-time validation
  const handleResetEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setResetEmail(value);
    
    // Clear error when user starts typing
    if (resetEmailError) {
      setResetEmailError(null);
    }
  };

  // Handle forgot password form submission
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email
    const emailError = validateResetEmail(resetEmail);
    if (emailError) {
      setResetEmailError(emailError);
      return;
    }

    setResetLoading(true);
    setResetEmailError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
        redirectTo: `${window.location.origin}/auth?mode=login`,
      });

      if (error) throw error;

      toast({
        title: 'Check your email ✉️',
        description: 'We sent you a password reset link. Please check your inbox and spam folder.',
      });
      setShowForgotPassword(false);
      setResetEmail('');
      setResetEmailError(null);
    } catch (error: any) {
      // Handle specific error cases
      if (error.message.includes('rate limit')) {
        setResetEmailError('Too many requests. Please wait a few minutes and try again.');
      } else if (error.message.includes('not found')) {
        setResetEmailError('No account found with this email address.');
      } else {
        setResetEmailError(error.message || 'Failed to send reset email. Please try again.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  // Close forgot password modal and reset state
  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setResetEmail('');
    setResetEmailError(null);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): string[] => {
    const issues: string[] = [];
    if (password.length < 8) issues.push('At least 8 characters');
    if (!/[A-Z]/.test(password)) issues.push('One uppercase letter');
    if (!/[a-z]/.test(password)) issues.push('One lowercase letter');
    if (!/[0-9]/.test(password)) issues.push('One number');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) issues.push('One special character');
    return issues;
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!isLogin) {
      const passwordIssues = validatePassword(password);
      if (passwordIssues.length > 0) {
        newErrors.password = `Password must have: ${passwordIssues.join(', ')}`;
      }
    }

    if (!isLogin && password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/app');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
        toast({
          title: 'Success!',
          description: 'Account created successfully. You can now log in.',
        });
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-900 to-black">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/">
            <SpotifyLogo size="sm" />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link to="/premium" className="text-zinc-300 hover:text-white transition">Premium</Link>
            <Link to="/support" className="text-zinc-300 hover:text-white transition">Support</Link>
            <Link to="/download" className="text-zinc-300 hover:text-white transition">Download</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth?mode=signup">
              <Button variant="ghost" className={`text-zinc-300 hover:text-white ${!isLogin ? 'text-white font-semibold' : ''}`}>
                Sign up
              </Button>
            </Link>
            <Link to="/auth?mode=login">
              <Button className={`rounded-full px-8 ${isLogin ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-white hover:bg-zinc-700'}`}>
                Log in
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="flex min-h-screen items-center justify-center p-4 pt-24">
        <Card className="w-full max-w-md bg-zinc-900 border-zinc-800">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto">
            <SpotifyLogo size="lg" showText={false} />
          </div>
          <div>
            <CardTitle className="text-3xl text-white">
              {isLogin ? 'Log in to Spotify Clone' : 'Sign up for Spotify Clone'}
            </CardTitle>
            <CardDescription className="text-zinc-400 mt-2">
              {isLogin
                ? 'Enter your credentials to access your music'
                : 'Create an account to start streaming music'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white font-semibold">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                className={`bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 ${errors.email ? 'border-red-500' : ''}`}
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white font-semibold">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  className={`bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm">{errors.password}</p>
              )}
              {!isLogin && !errors.password && (
                <p className="text-zinc-500 text-xs">
                  Password must be at least 8 characters with uppercase, lowercase, number, and special character.
                </p>
              )}
              {isLogin && (
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-sm text-zinc-400 hover:text-[#1DB954] underline transition"
                >
                  Forgot your password?
                </button>
              )}
            </div>
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-white font-semibold">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
                    }}
                    className={`bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm">{errors.confirmPassword}</p>
                )}
              </div>
            )}
            <Button 
              type="submit" 
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-3 rounded-full mt-6" 
              disabled={loading}
            >
              {loading ? 'Loading...' : isLogin ? 'Log In' : 'Sign Up'}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <div className="border-t border-zinc-800 pt-6">
              <span className="text-zinc-400">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
              </span>
              <Link
                to={isLogin ? '/auth?mode=signup' : '/auth?mode=login'}
                className="text-white underline hover:text-[#1DB954] font-semibold"
                onClick={() => {
                  setErrors({});
                  setPassword('');
                  setConfirmPassword('');
                }}
              >
                {isLogin ? 'Sign up for Spotify Clone' : 'Log in here'}
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md bg-zinc-900 border-zinc-800">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-white">Reset Password</CardTitle>
                <CardDescription className="text-zinc-400">
                  Enter your email address and we'll send you a link to reset your password.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="resetEmail" className="text-white font-semibold">
                      Email address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="resetEmail"
                      type="email"
                      placeholder="name@example.com"
                      value={resetEmail}
                      onChange={handleResetEmailChange}
                      className={`bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 ${
                        resetEmailError ? 'border-red-500 focus:border-red-500' : ''
                      }`}
                      autoFocus
                    />
                    {/* Validation error message */}
                    {resetEmailError && (
                      <p className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {resetEmailError}
                      </p>
                    )}
                    {/* Helper text */}
                    {!resetEmailError && (
                      <p className="text-zinc-500 text-xs">
                        Enter the email address associated with your account.
                      </p>
                    )}
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={closeForgotPassword}
                      className="flex-1 text-zinc-400 hover:text-white"
                      disabled={resetLoading}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold disabled:opacity-50"
                      disabled={resetLoading || !resetEmail.trim()}
                    >
                      {resetLoading ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}