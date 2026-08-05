import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye, Shield, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StreetlightToggle } from '../StreetlightToggle';

const MIN_LENGTH = 6;

export function AdminLogin() {
  const navigate = useNavigate();
  const { loginAdmin } = useApp();
  const [email, setEmail] = useState('admin@civicnetra.gov.in');
  const [password, setPassword] = useState('Admin@123');
  const [touched, setTouched] = useState(false);
  const pwdTooShort = touched && password.length > 0 && password.length < MIN_LENGTH;
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;
    setTouched(true);
    if (password.length < MIN_LENGTH) { setError('Password must be at least 6 characters'); return; }
    
    setIsLoading(true);
    const finalEmail = email.includes('@') ? email : `${email}@civicnetra.gov.in`;
    const ok = await loginAdmin(finalEmail, password);
    setIsLoading(false);
    if (ok) navigate('/admin/dashboard');
    else setError('Invalid admin credentials. Please check your email and password.');
  }

  return (
    <div className="min-h-screen bg-background flex relative">
      {/* City scene toggle — top-right */}
      <div className="absolute top-4 right-5 z-50">
        <StreetlightToggle size={68} />
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xl">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <button onClick={() => navigate('/')} className="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Home
            </button>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Admin Login</p>
              <p className="text-xs text-muted-foreground">Government Authority Access</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Admin Email or Name</label>
              <input
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="e.g. admin or admin@civicnetra.gov.in"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-xs text-muted-foreground mt-1">Enter your name only (domain will be appended) or the full email address.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  onBlur={() => setTouched(true)}
                  className={`w-full px-3 py-2.5 rounded-lg border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring pr-10 ${pwdTooShort ? 'border-destructive focus:ring-destructive/30' : 'border-border'}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {pwdTooShort && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Password must be at least {MIN_LENGTH} characters
              </p>
            )}
            <button
              type="submit" disabled={isLoading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? 'Signing In...' : 'Sign In as Admin'}
            </button>
          </form>

          

          <div className="mt-4 text-center">
            <button onClick={() => navigate('/citizen/login')} className="text-sm text-accent hover:underline">
              Citizen Portal →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
