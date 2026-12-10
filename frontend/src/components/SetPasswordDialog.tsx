import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { createClient } from '../utils/supabase/client';

/**
 * Opens when someone arrives from a Supabase "reset password" email and lets
 * them choose a new password. The password goes straight to Supabase.
 */
export function SetPasswordDialog() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setOpen(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      toast.error('Use at least 10 characters');
      return;
    }
    if (password !== confirm) {
      toast.error('The two passwords do not match');
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error(error.message || 'Could not save the password');
      setSaving(false);
      return;
    }
    await supabase.auth.signOut();
    setSaving(false);
    setOpen(false);
    setPassword('');
    setConfirm('');
    window.history.replaceState(null, '', window.location.pathname);
    toast.success('Password saved. You can now sign in to the admin panel.');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Choose a new password
          </DialogTitle>
          <DialogDescription>Pick a strong password you don't use anywhere else.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label>New password</Label>
            <Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
          </div>
          <div>
            <Label>Repeat new password</Label>
            <Input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Saving...' : 'Save password'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
