import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Eye, EyeOff, ArrowLeft, Check, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StreetlightToggle } from '../StreetlightToggle';

/* ── Password validation rules ── */
const PASSWORD_RULES = [
  { id: 'length',  label: 'At least 8 characters',           test: (p: string) => p.length >= 8 },
  { id: 'upper',   label: 'One uppercase letter (A–Z)',       test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower',   label: 'One lowercase letter (a–z)',       test: (p: string) => /[a-z]/.test(p) },
  { id: 'number',  label: 'One number (0–9)',                 test: (p: string) => /[0-9]/.test(p) },
  { id: 'special', label: 'One special character (!@#$%^&*)', test: (p: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p) },
];

function usePasswordStrength(password: string) {
  return useMemo(() => {
    const results = PASSWORD_RULES.map(r => ({ ...r, passed: r.test(password) }));
    const passed = results.filter(r => r.passed).length;
    const strength = passed === 0 ? 0 : passed <= 2 ? 1 : passed <= 3 ? 2 : passed <= 4 ? 3 : 4;
    const label = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
    const color = ['', '#ef4444', '#f59e0b', '#3b82f6', '#22c55e'][strength];
    return { results, passed, strength, label, color };
  }, [password]);
}

function PasswordStrengthBar({ strength, color }: { strength: number; color: string }) {
  return (
    <div className="flex gap-1 mt-2">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-300"
          style={{ background: i <= strength ? color : 'var(--border)' }} />
      ))}
    </div>
  );
}

function PasswordRules({ rules, show }: { rules: ReturnType<typeof usePasswordStrength>['results']; show: boolean }) {
  if (!show) return null;
  return (
    <div className="mt-2 p-3 rounded-lg bg-secondary/50 border border-border space-y-1.5">
      {rules.map(r => (
        <div key={r.id} className="flex items-center gap-2 text-xs">
          {r.passed
            ? <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
            : <X className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />}
          <span className={r.passed ? 'text-green-600' : 'text-muted-foreground'}>{r.label}</span>
        </div>
      ))}
    </div>
  );
}

function isStrongPassword(password: string) {
  return PASSWORD_RULES.every(rule => rule.test(password));
}

export function CitizenLogin() {
  const navigate = useNavigate();
  const { loginCitizen } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');

  /* Login */
  const [loginEmail, setLoginEmail]       = useState('arjun.sharma@email.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd]   = useState(false);

  /* Register */
  const [name, setName]                   = useState('');
  const [email, setEmail]                 = useState('');
  const [phone, setPhone]                 = useState('');
  const [regPassword, setRegPassword]     = useState('');
  const [confirmPwd, setConfirmPwd]       = useState('');
  const [showRegPwd, setShowRegPwd]       = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdFocused, setPwdFocused]       = useState(false);

  const [error, setError] = useState('');
  const pwdStrength = usePasswordStrength(regPassword);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!loginEmail)    { setError('Email is required'); return; }
    if (!loginPassword) { setError('Password is required'); return; }
    if (!isStrongPassword(loginPassword)) {
      setError('Use a strong password with 8+ characters, uppercase, lowercase, number, and symbol.');
      return;
    }
    const ok = loginCitizen(loginEmail, loginPassword);
    if (ok) navigate('/citizen/dashboard');
    else setError('Invalid credentials. Please check your email and password.');
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name || !email || !phone)         { setError('All fields are required'); return; }
    if (!/^[0-9]{10}$/.test(phone))         { setError('Phone number must be exactly 10 digits'); return; }
    if (pwdStrength.passed < PASSWORD_RULES.length) { setError('Please meet all password requirements'); return; }
    if (regPassword !== confirmPwd)        { setError('Passwords do not match'); return; }
    const ok = loginCitizen(email, regPassword, name, phone);
    if (ok) navigate('/citizen/dashboard');
    else setError('Registration failed. Please try again.');
  }

  return (
    <div className="min-h-screen bg-background flex relative">
      {/* ── City scene toggle — top-right ── */}
      <div className="absolute top-4 right-5 z-50">
        <StreetlightToggle size={68} />
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xl">
          <div className="lg:hidden mb-8">
            <button onClick={() => navigate('/')} className="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Home
            </button>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-1">
            {tab === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            {tab === 'login' ? 'Sign in to your citizen account' : 'Join CivicNetra and start reporting'}
          </p>

          <div className="flex bg-secondary rounded-lg p-1 mb-6">
            {(['login', 'register'] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); }}
                className={`flex-1 py-2 text-sm rounded-md transition-colors ${tab === t ? 'bg-card shadow text-foreground font-medium' : 'text-muted-foreground'}`}>
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Email Address</label>
                <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
                  placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Password <span className="text-destructive">*</span></label>
                <div className="relative">
                  <input type={showLoginPwd ? 'text' : 'password'} value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)} required
                    className={`w-full px-3 py-2.5 rounded-lg border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring pr-10 ${
                      !loginPassword && error ? 'border-destructive' : 'border-border'
                    }`}
                    placeholder="Enter a strong password" />
                  <button type="button" onClick={() => setShowLoginPwd(!showLoginPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Use a strong password with 8+ chars, uppercase, lowercase, number, and symbol.</p>
              </div>
              <button type="submit"
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity text-sm">
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Arjun Sharma" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
                  placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
                  placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Password
                  {regPassword && <span className="ml-2 text-xs font-semibold" style={{ color: pwdStrength.color }}>{pwdStrength.label}</span>}
                </label>
                <div className="relative">
                  <input type={showRegPwd ? 'text' : 'password'} value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    onFocus={() => setPwdFocused(true)} onBlur={() => setPwdFocused(false)}
                    className="w-full px-3 py-2.5 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring pr-10"
                    placeholder="Create a strong password" />
                  <button type="button" onClick={() => setShowRegPwd(!showRegPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showRegPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {regPassword && <PasswordStrengthBar strength={pwdStrength.strength} color={pwdStrength.color} />}
                <PasswordRules rules={pwdStrength.results} show={pwdFocused || (regPassword.length > 0 && pwdStrength.passed < 5)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input type={showConfirmPwd ? 'text' : 'password'} value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-lg border text-foreground text-sm outline-none focus:ring-2 focus:ring-ring pr-10 bg-input-background ${
                      confirmPwd && confirmPwd !== regPassword ? 'border-destructive' :
                      confirmPwd && confirmPwd === regPassword ? 'border-green-500' : 'border-border'
                    }`}
                    placeholder="Re-enter your password" />
                  <button type="button" onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPwd && confirmPwd !== regPassword && (
                  <p className="text-xs text-destructive mt-1 flex items-center gap-1"><X className="w-3 h-3" /> Passwords do not match</p>
                )}
                {confirmPwd && confirmPwd === regPassword && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><Check className="w-3 h-3" /> Passwords match</p>
                )}
              </div>
              <button type="submit"
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity text-sm disabled:opacity-50"
                disabled={pwdStrength.passed < 5 || regPassword !== confirmPwd}>
                Create Account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
