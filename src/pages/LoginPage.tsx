import { useState } from 'react';
import { ShieldCheck, Building2, UserCheck, AlertCircle } from 'lucide-react';
import { signInWithGoogle, logOutUser } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

export function LoginPage() {
  const {
    firebaseUser,
    account,
    pendingOnboarding,
    completeOnboarding,
    navigate,
  } = useApp();

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Onboarding state
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [brokerageName, setBrokerageName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const isBootstrappedAdminEmail =
    firebaseUser?.email === 'aibiz.creative@gmail.com' && firebaseUser?.emailVerified;

  async function handleGoogleSignIn() {
    setSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithGoogle();
      if (cred.user.displayName && !fullName) {
        setFullName(cred.user.displayName);
      }
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in. Please allow popups and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  }

  async function handleFinishOnboarding(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser) return;
    setSavingProfile(true);
    setAuthError(null);
    try {
      await completeOnboarding(
        selectedRole,
        fullName.trim() || firebaseUser.displayName || 'Member',
        mobile.trim() || undefined,
        brokerageName.trim() || undefined,
        licenseNumber.trim() || undefined
      );
      navigate('/dashboard');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="min-h-[80vh] bg-[#F5F8FF] flex items-center justify-center px-4 py-12 pb-24">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0646B8]">
            REAL ESTATE PROPERTY CHANNEL
          </p>
          <h1 className="text-2xl font-extrabold text-[#071B45]">
            {pendingOnboarding ? 'Complete Your Account Setup' : 'Sign In or Create Account'}
          </h1>
          <p className="text-xs text-slate-600">
            Save favorite homes, message licensed agents, upload property videos, or manage your listings.
          </p>
        </div>

        {authError && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-[#E51B2A]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {!firebaseUser ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#0646B8] py-3.5 px-5 text-sm font-bold text-white hover:bg-[#1677F2] disabled:opacity-60 transition-colors"
            >
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <p className="text-[11px] text-center text-slate-500 leading-relaxed">
              Sign in securely with Google Authentication. First-time members choose their Buyer, Real Estate Agent/Broker, or Property Developer role right after signing in.
            </p>
          </div>
        ) : pendingOnboarding ? (
          <form onSubmit={handleFinishOnboarding} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-2">
                Select Your Account Type
              </label>
              <div className="grid gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('buyer')}
                  className={`rounded-xl border p-3 text-left text-xs ${
                    selectedRole === 'buyer'
                      ? 'border-[#0646B8] bg-[#F5F8FF] text-[#0646B8] font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <UserCheck className="h-4 w-4 mb-1" />
                  Buyer / Investor
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('agent')}
                  className={`rounded-xl border p-3 text-left text-xs ${
                    selectedRole === 'agent'
                      ? 'border-[#0646B8] bg-[#F5F8FF] text-[#0646B8] font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <Building2 className="h-4 w-4 mb-1" />
                  Agent / Broker
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('developer')}
                  className={`rounded-xl border p-3 text-left text-xs ${
                    selectedRole === 'developer'
                      ? 'border-[#0646B8] bg-[#F5F8FF] text-[#0646B8] font-bold'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 mb-1" />
                  Developer / Owner
                </button>
              </div>
              {isBootstrappedAdminEmail && (
                <button
                  type="button"
                  onClick={() => setSelectedRole('super_admin')}
                  className={`mt-2 w-full rounded-xl border p-2.5 text-xs font-bold ${
                    selectedRole === 'super_admin'
                      ? 'border-[#E51B2A] bg-red-50 text-[#E51B2A]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Super Admin Control Account (Verified Platform Owner)
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Full Name</label>
              <input
                required
                minLength={2}
                value={fullName || firebaseUser.displayName || ''}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">
                Mobile Number (Optional)
              </label>
              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="0917 000 0000"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
            </div>

            {(selectedRole === 'agent' || selectedRole === 'developer') && (
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={brokerageName}
                  onChange={(e) => setBrokerageName(e.target.value)}
                  placeholder="Brokerage / Developer Name"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                />
                <input
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="PRC / DHSUD License No."
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-[#0646B8] py-3 text-sm font-bold text-white hover:bg-[#1677F2]"
            >
              {savingProfile ? 'Saving Profile...' : 'Complete Setup & Open Dashboard'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-sm font-semibold text-[#071B45]">
              Signed in as {account?.fullName || firebaseUser.email} ({account?.role})
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 rounded-xl bg-[#0646B8] py-3 text-sm font-bold text-white"
              >
                Open Dashboard
              </button>
              <button
                type="button"
                onClick={() => logOutUser()}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
