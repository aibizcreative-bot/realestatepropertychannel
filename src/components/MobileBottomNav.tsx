import { Home, Search, PlayCircle, Users, User } from 'lucide-react';
import { useApp, type AppRoute } from '../context/AppContext';

export function MobileBottomNav() {
  const { route, navigate, firebaseUser } = useApp();

  const items: { label: string; to: AppRoute; icon: typeof Home }[] = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Listings', to: '/properties', icon: Search },
    { label: 'Videos', to: '/videos', icon: PlayCircle },
    { label: 'Community', to: '/community', icon: Users },
    { label: firebaseUser ? 'Account' : 'Login', to: firebaseUser ? '/dashboard' : '/login', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white py-1.5 md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = route === item.to;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.to)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-semibold whitespace-nowrap ${
              active ? 'text-[#0646B8]' : 'text-slate-600'
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? 'text-[#0646B8]' : 'text-slate-500'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
