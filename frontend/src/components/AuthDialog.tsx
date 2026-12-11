import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { motion } from "framer-motion";
import { User, Mail, Lock, Sparkles, Heart, Phone } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { API, loadSignedIn, openAdminPanel, googleEnabled, signInWithGoogle } from '../lib/account';
import { publicAnonKey } from '../utils/supabase/info';

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (userData?: any) => void;
  mode?: 'user' | 'admin';
}


export function AuthDialog({ open, onOpenChange, onSuccess, mode = 'user' }: AuthDialogProps) {
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  
  // User registration/login fields
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showForgot, setShowForgot] = useState(false);
  const [google, setGoogle] = useState(false);

  useEffect(() => {
    if (open && mode === 'user') googleEnabled().then(setGoogle);
  }, [open, mode]);

  const continueWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle(); // leaves the page for Google
    } catch (error: any) {
      toast.error(error?.message || 'Google sign-in is not available right now');
      setLoading(false);
    }
  };

  // Emails a link for choosing a (new) password. The same message is shown
  // whether or not the email has an account.
  const sendAdminResetLink = async () => {
    const email = adminEmail.trim();
    if (!email) {
      toast.error('Enter your admin email first');
      return;
    }
    setLoading(true);
    try {
      const { createClient } = await import('../utils/supabase/client');
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      toast.success('If that email is an admin, a link is on its way. Check your inbox and spam.');
    } catch (error: any) {
      toast.error(error?.message || 'Could not send the email. Try again in a few minutes.');
    } finally {
      setLoading(false);
    }
  };

  // Admin login handler - simplified with auto Supabase setup
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Verify the password
      // Supabase checks the password; the site itself never holds a copy of it.
      const { createClient } = await import('../utils/supabase/client');
      const supabase = createClient();

      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password,
      });

      if (signInError || !signInData.session) {
        toast.error('Invalid email or password');
        setPassword('');
        setLoading(false);
        return;
      }

      const adminToken: string | null = signInData.session.access_token;

      if (!adminToken) {
        throw new Error('Failed to obtain admin access. Please try again.');
      }

      // Store token and proceed
      localStorage.setItem('sensual-kenya-admin', adminToken);
      toast.success('Admin login successful! Redirecting...');
      
      setPassword('');
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error('Admin auth error:', error);
      toast.error(error.message || 'Login failed. Please try again.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  // Customer sign-up: the server creates the account, then we log straight in.
  const handleUserRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (userPassword !== confirmPassword) {
      toast.error('The two passwords do not match');
      return;
    }
    if (!ageConfirmed) {
      toast.error('You must be 18 or older to open an account');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${publicAnonKey}` },
        body: JSON.stringify({ name, email: email.trim(), phone, password: userPassword, ageConfirmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) setTab('login');
        throw new Error(data.error || 'Could not create the account');
      }
      await signIn(email.trim(), userPassword, `Welcome, ${name}! Your account is ready.`);
    } catch (error: any) {
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (loginEmail: string, loginPassword: string, welcome?: string) => {
    const { createClient } = await import('../utils/supabase/client');
    const { error } = await createClient().auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) throw new Error('Wrong email or password');
    const me = await loadSignedIn();
    if (me?.isAdmin) {
      toast.success('Signed in as admin. Opening the admin panel…');
      openAdminPanel(me.token);
      return;
    }
    const customer = me?.customer;
    if (!customer) throw new Error('Could not open your account. Please try again.');
    toast.success(welcome ?? `Welcome back, ${customer.profile.name || 'friend'}!`);
    setEmail('');
    setName('');
    setPhone('');
    setUserPassword('');
    setConfirmPassword('');
    onOpenChange(false);
    onSuccess(customer);
  };

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email.trim(), userPassword);
    } catch (error: any) {
      toast.error(error.message || 'Login failed. Please try again.');
      setUserPassword('');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'admin') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Admin Login
            </DialogTitle>
            <DialogDescription>
              Authorized personnel only. Sign in with your admin email and password.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div>
              <Label>Admin Email</Label>
              <Input
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Verifying...' : 'Access Admin Panel'}
            </Button>
            <button
              type="button"
              onClick={sendAdminResetLink}
              disabled={loading}
              className="w-full text-center text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              First time, or forgot your password? Email me a link
            </button>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="mx-auto mb-2"
          >
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center">
              <Heart className="h-6 w-6 text-white fill-white" />
            </div>
          </motion.div>
          <DialogTitle className="text-center">Welcome to Sensual Kenya</DialogTitle>
          <DialogDescription className="text-center">
            Log in or create an account to follow your orders and save your details for faster checkout.
          </DialogDescription>
        </DialogHeader>

        {google && (
          <div className="space-y-3">
            <Button type="button" variant="outline" className="w-full gap-3 h-11" onClick={continueWithGoogle} disabled={loading}>
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
              </svg>
              Continue with Google
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Works for new and existing customers. By continuing you confirm you are 18 or older.
            </p>
            <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or use email <span className="h-px flex-1 bg-border" />
            </div>
          </div>
        )}

        <Tabs value={tab} onValueChange={(value) => setTab(value as 'login' | 'register')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 mt-4">
            <form onSubmit={handleUserLogin} className="space-y-4">
              <div>
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Email
                </Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Password
                </Label>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full gap-2" 
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
                }}
              >
                {loading ? 'Logging in...' : (
                  <>
                    <User className="h-4 w-4" />
                    Login to Account
                  </>
                )}
              </Button>
              <div className="text-center text-xs text-muted-foreground space-y-2">
                <button type="button" className="text-primary hover:underline" onClick={() => setShowForgot(!showForgot)}>
                  Forgot your password?
                </button>
                {showForgot && (
                  <p className="rounded-md bg-primary/5 p-3 text-left leading-relaxed">
                    Message us on{' '}
                    <a href="https://wa.me/254112327141?text=Hi%2C%20I%20forgot%20my%20Sensual%20Kenya%20account%20password" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                      WhatsApp
                    </a>{' '}
                    from the number on your account and we'll send you a temporary password. You can change
                    it in your account afterwards.
                  </p>
                )}
                <p>
                  New here?{' '}
                  <button type="button" className="text-primary hover:underline" onClick={() => setTab('register')}>
                    Create an account
                  </button>
                </p>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-4">
            <form onSubmit={handleUserRegister} className="space-y-4">
              <div>
                <Label className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Name
                </Label>
                <Input
                  type="text"
                  placeholder="What should we call you?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Email
                </Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" />
                  Phone (optional)
                </Label>
                <Input
                  type="tel"
                  placeholder="07XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
                <p className="mt-1 text-xs text-muted-foreground">Used for delivery and to help if you forget your password.</p>
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Password
                </Label>
                <Input
                  type="password"
                  placeholder="At least 8 characters"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" />
                  Confirm password
                </Label>
                <Input
                  type="password"
                  placeholder="Type it again"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <label className="flex cursor-pointer items-start gap-3 rounded-md border border-primary/20 bg-primary/5 p-3 text-sm">
                <Checkbox checked={ageConfirmed} onCheckedChange={(v) => setAgeConfirmed(v === true)} className="mt-0.5" />
                <span>I confirm I am <span className="font-semibold">18 years or older</span>.</span>
              </label>
              <Button 
                type="submit" 
                className="w-full gap-2" 
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
                }}
              >
                {loading ? 'Creating Account...' : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Create Account
                  </>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="text-xs text-center text-muted-foreground mt-4">
          Your details are only used for your orders and account. You can download or delete them any time from your account.{' '}
          <a href="/#/privacy" onClick={() => onOpenChange(false)} className="text-primary underline">
            Privacy Policy
          </a>
        </p>
      </DialogContent>
    </Dialog>
  );
}
