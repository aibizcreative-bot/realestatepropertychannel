import { useState } from 'react';
import { Menu, X, User, Bell } from 'lucide-react';
import { useApp, type AppRoute } from '../context/AppContext';

export function Header() {
  const { route, navigate, firebaseUser, account, notifications } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navLinks: { label: string; to: AppRoute }[] = [
    { label: 'Properties', to: '/properties' },
    { label: '3D Tours', to: '/3d-tours' },
    { label: 'Live Tripping', to: '/live-tripping' },
    { label: 'Live Selling', to: '/live-selling' },
    { label: 'Videos', to: '/videos' },
    { label: 'Community', to: '/community' },
  ];

  const handleNav = (to: AppRoute) => {
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 lg:px-6">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="text-left text-base sm:text-lg font-extrabold tracking-tight text-[#071B45] whitespace-nowrap shrink-0 hover:text-[#0646B8] transition-colors"
        >
          REAL ESTATE <span className="text-[#0646B8]">PROPERTY CHANNEL</span>
        </button>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#071B45]">
          {navLinks.map((item) => (
            <button
              key={item.to}
              type="button"
              onClick={() => handleNav(item.to)}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                route === item.to
                  ? 'border-[#0646B8] text-[#0646B8] font-semibold'
                  : 'border-transparent hover:text-[#1677F2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {firebaseUser && (
            <button
              type="button"
              onClick={() => handleNav('/dashboard')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B45] hover:text-[#0646B8] whitespace-nowrap shrink-0"
              aria-label="Account and Notifications"
            >
              <Bell className="h-4 w-4 text-[#0646B8]" />
              {unreadCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#E51B2A] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav(firebaseUser ? '/dashboard' : '/login')}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#071B45] hover:text-[#0646B8] whitespace-nowrap shrink-0"
          >
            <User className="h-4 w-4 text-[#0646B8]" />
            <span className="max-w-[120px] truncate">
              {account ? account.fullName.split(' ')[0] : firebaseUser ? 'Account' : 'Login'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-[#E51B2A] px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
          >
            Let&apos;s Talk
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#071B45]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-semibold text-[#071B45] hover:bg-[#F5F8FF]"
          >
            Home
          </button>
          {navLinks.map((item) => (
            <button
              key={item.to}
              type="button"
              onClick={() => handleNav(item.to)}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-semibold text-[#071B45] hover:bg-[#F5F8FF]"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('/about')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-semibold text-[#071B45] hover:bg-[#F5F8FF]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-semibold text-[#071B45] hover:bg-[#F5F8FF]"
          >
            Contact
          </button>
          <div className="flex gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleNav(firebaseUser ? '/dashboard' : '/login')}
              className="flex-1 rounded-lg border border-[#0646B8] py-2.5 text-sm font-bold text-[#0646B8]"
            >
              {firebaseUser ? 'Dashboard' : 'Login / Sign Up'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="flex-1 rounded-lg bg-[#E51B2A] py-2.5 text-sm font-bold text-white"
            >
              Let&apos;s Talk
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
