import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Terminal,
  ShieldAlert,
  ArrowRight,
  Lock,
  CheckCircle2,
} from 'lucide-react';

interface AuthViewProps {
  onEnterDemo: (displayName: string) => void;
}

type AuthTab = 'login' | 'register';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthView: React.FC<AuthViewProps> = ({ onEnterDemo }) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Demo workspace name
  const [demoName, setDemoName] = useState('');

  // Validation & honest Firebase state
  const [errors, setErrors] = useState<FormErrors>({});
  const [firebaseNotice, setFirebaseNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrors({});
    setFirebaseNotice(null);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!loginEmail.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(loginEmail.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!loginPassword) {
      nextErrors.password = 'Password is required.';
    } else if (loginPassword.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFirebaseNotice(null);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setFirebaseNotice(
        'Validation passed, but Firebase Authentication is not provisioned yet in this workspace. Passwords are never stored locally or faked. Use Local Demo Mode below to test the full tracker, or complete Firebase setup.'
      );
    }, 220);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!regName.trim()) {
      nextErrors.name = 'Full name is required.';
    } else if (regName.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }

    if (!regEmail.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(regEmail.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!regPassword) {
      nextErrors.password = 'Password is required.';
    } else if (regPassword.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!regConfirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (regConfirmPassword !== regPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFirebaseNotice(null);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      if (regName.trim() && !demoName) {
        setDemoName(regName.trim());
      }
      setFirebaseNotice(
        'Registration fields are valid, but Firebase Authentication is not provisioned yet in this workspace. Accounts and passwords are never saved in localStorage. Launch Local Demo Mode below to explore SpendWise.'
      );
    }, 220);
  };

  const handleLaunchDemo = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenName = demoName.trim() || regName.trim() || 'Aarav Sharma';
    onEnterDemo(chosenName);
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#E6EFEA] flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Terminal Overview & Honest Integration Details */}
        <section className="lg:col-span-5 terminal-panel rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#39FF14]/10 border border-[#39FF14]/40 flex items-center justify-center text-[#39FF14] neon-glow-sm">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-mono text-2xl font-bold tracking-tight text-[#E6EFEA]">
                  Spend<span className="text-[#39FF14] neon-text-glow">Wise</span>
                </h1>
                <p className="text-xs text-[#8D9B93]">Personal Expense Tracker</p>
              </div>
            </div>

            <h2 className="font-mono text-xl sm:text-2xl font-semibold text-[#E6EFEA] leading-snug mb-3 text-balance">
              Command-grade clarity for every rupee you spend.
            </h2>
            <p className="text-sm text-[#A3B3AA] leading-relaxed mb-6">
              Track daily expenses in Indian Rupees, enforce monthly budget limits, filter transaction history, and inspect live spending analytics in one focused workspace.
            </p>

            <div className="space-y-3 border-t border-[#39FF14]/15 pt-5">
              <div className="flex items-start gap-2.5 text-sm text-[#C7D3CC]">
                <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0 mt-0.5" />
                <span>Real-time monthly budget tracking and overspend alerts</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-[#C7D3CC]">
                <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0 mt-0.5" />
                <span>Interactive Recharts bar and category doughnut analytics</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-[#C7D3CC]">
                <CheckCircle2 className="w-4 h-4 text-[#39FF14] shrink-0 mt-0.5" />
                <span>Full search, category filtering, date sorting, and CRUD</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#39FF14]/15 pt-5">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#F59E0B] mb-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Firebase Status: Configuration Required</span>
            </div>
            <p className="text-xs text-[#8D9B93] leading-relaxed mb-2">
              Cloud login and Firestore sync activate once Firebase is provisioned. Until configured, expenses run locally in your browser via <code className="font-mono text-[#39FF14]">localStorage</code> with zero local password storage.
            </p>
            <ol className="text-xs text-[#8D9B93] space-y-1 list-decimal list-inside">
              <li>Accept Firebase setup in AI Studio to provision Firestore & Auth.</li>
              <li>Enable Email/Password sign-in in Firebase Console.</li>
              <li>Deploy user-scoped Firestore rules before cloud sync.</li>
            </ol>
          </div>
        </section>

        {/* Right Column: Login / Register Forms + Local Demo Access */}
        <section className="lg:col-span-7 terminal-panel rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Segmented Tab Control */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#050807] border border-[#39FF14]/20 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'login'}
                onClick={() => switchTab('login')}
                className={`py-2.5 px-4 rounded-md font-mono text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14]/60 ${
                  activeTab === 'login'
                    ? 'bg-[#39FF14] text-[#050807] font-semibold'
                    : 'text-[#A3B3AA] hover:text-[#E6EFEA]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => switchTab('register')}
                className={`py-2.5 px-4 rounded-md font-mono text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14]/60 ${
                  activeTab === 'register'
                    ? 'bg-[#39FF14] text-[#050807] font-semibold'
                    : 'text-[#A3B3AA] hover:text-[#E6EFEA]'
                }`}
              >
                Create Account
              </button>
            </div>

            {firebaseNotice && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-xs sm:text-sm text-[#FDE68A] leading-relaxed"
              >
                {firebaseNotice}
              </div>
            )}

            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#F87171]">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-3.5 pr-11 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#8D9B93] hover:text-[#39FF14] transition-colors"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-[#F87171]">{errors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#39FF14] hover:bg-[#52FF33] disabled:opacity-60 text-[#050807] font-mono text-sm font-semibold py-2.5 px-5 transition-colors whitespace-nowrap neon-glow-sm cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isSubmitting ? 'Checking...' : 'Sign In with Firebase'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#F87171]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#F87171]">{errors.email}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-3.5 pr-10 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#8D9B93] hover:text-[#39FF14] transition-colors"
                      >
                        {showRegPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1.5 text-xs text-[#F87171]">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm"
                      className="block text-xs font-mono font-medium text-[#A3B3AA] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-confirm"
                        type={showRegConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full rounded-lg bg-[#050807] border border-[#39FF14]/25 pl-3.5 pr-10 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/50 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((prev) => !prev)}
                        aria-label={
                          showRegConfirm ? 'Hide confirm password' : 'Show confirm password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#8D9B93] hover:text-[#39FF14] transition-colors"
                      >
                        {showRegConfirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1.5 text-xs text-[#F87171]">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#39FF14] hover:bg-[#52FF33] disabled:opacity-60 text-[#050807] font-mono text-sm font-semibold py-2.5 px-5 transition-colors whitespace-nowrap neon-glow-sm cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isSubmitting ? 'Checking...' : 'Create Account with Firebase'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Local Demo Fallback Section */}
          <form
            onSubmit={handleLaunchDemo}
            className="mt-6 pt-5 border-t border-[#39FF14]/15"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-mono text-sm font-semibold text-[#E6EFEA]">
                  Local Demo Workspace
                </h3>
                <p className="text-xs text-[#8D9B93]">
                  Explore all dashboard, analytics, and budget features using browser localStorage.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                aria-label="Display name for demo workspace"
                value={demoName}
                onChange={(e) => setDemoName(e.target.value)}
                placeholder="Your name (optional, e.g. Aarav)"
                className="flex-1 rounded-lg bg-[#050807] border border-[#39FF14]/25 px-3.5 py-2.5 text-sm text-[#E6EFEA] placeholder:text-[#56635C] focus:outline-none focus:border-[#39FF14] transition-colors"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#39FF14]/60 bg-[#39FF14]/10 hover:bg-[#39FF14]/20 text-[#39FF14] font-mono text-sm font-semibold px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Demo Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
