import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import { motion } from "framer-motion";
import { User, Mail, Lock, Sparkles, Heart } from 'lucide-react';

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

  // User registration handler
  const handleUserRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create user account (store in localStorage for demo)
      const userData = {
        email,
        name,
        createdAt: Date.now(),
        token: btoa(`user:${email}:${Date.now()}`)
      };
      
      // Store user data
      localStorage.setItem('sensual-kenya-user', JSON.stringify(userData));
      localStorage.setItem('sensual-kenya-user-token', userData.token);
      
      toast.success(`Welcome, ${name}! Your account has been created.`);
      
      // Reset form
      setEmail('');
      setName('');
      setUserPassword('');
      
      onOpenChange(false);
      onSuccess(userData);
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // User login handler
  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check if user exists (demo - just check localStorage)
      const storedUser = localStorage.getItem('sensual-kenya-user');
      
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        
        if (userData.email === email) {
          // Update token
          const newToken = btoa(`user:${email}:${Date.now()}`);
          userData.token = newToken;
          
          localStorage.setItem('sensual-kenya-user', JSON.stringify(userData));
          localStorage.setItem('sensual-kenya-user-token', newToken);
          
          toast.success(`Welcome back, ${userData.name}!`);
          
          setEmail('');
          setUserPassword('');
          
          onOpenChange(false);
          onSuccess(userData);
        } else {
          throw new Error('Invalid email or password. Please check your credentials.');
        }
      } else {
        // No user found - gracefully redirect to registration without throwing error
        toast.error('No account found with this email. Please register first!', {
          duration: 4000,
        });
        
        // Auto-switch to register tab after a brief delay
        setTimeout(() => {
          const registerTab = document.querySelector('[value="register"]') as HTMLButtonElement;
          if (registerTab) {
            registerTab.click();
          }
        }, 1000);
        
        // Return early to prevent error logging
        setLoading(false);
        return;
      }
    } catch (error: any) {
      // Only log actual authentication errors
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please try again.');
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
            Create an account or login to access your dashboard, post blogs, and view your orders.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="login" className="w-full">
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
              <p className="text-xs text-center text-muted-foreground">
                Don't have an account? Switch to the Register tab above.
              </p>
            </form>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-4">
            <form onSubmit={handleUserRegister} className="space-y-4">
              <div>
                <Label className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Nickname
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
                  <Lock className="h-4 w-4 text-primary" />
                  Password
                </Label>
                <Input
                  type="password"
                  placeholder="Create a password"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  required
                  minLength={6}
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
          By creating an account, you agree to our terms of service and privacy policy.
        </p>
      </DialogContent>
    </Dialog>
  );
}
