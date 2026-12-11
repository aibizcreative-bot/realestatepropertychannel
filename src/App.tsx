/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AiAgentWidget } from './components/AiAgentWidget';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { VideosPage } from './pages/VideosPage';
import { Tours3DPage } from './pages/Tours3DPage';
import { LiveSessionsPage } from './pages/LiveSessionsPage';
import { LiveRoomPage } from './pages/LiveRoomPage';
import { CommunityPage } from './pages/CommunityPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AboutPage, ContactPage, TermsPage, PrivacyPage } from './pages/StaticPages';

function AppShell() {
  const { route, pendingOnboarding, navigate } = useApp();

  function renderPage() {
    switch (route) {
      case '/':
        return <HomePage />;
      case '/properties':
        return <PropertiesPage />;
      case '/property':
        return <PropertyDetailPage />;
      case '/videos':
        return <VideosPage />;
      case '/3d-tours':
        return <Tours3DPage />;
      case '/live-tripping':
        return <LiveSessionsPage mode="live_tripping" />;
      case '/live-selling':
        return <LiveSessionsPage mode="live_selling" />;
      case '/live':
        return <LiveRoomPage />;
      case '/community':
        return <CommunityPage />;
      case '/about':
        return <AboutPage />;
      case '/contact':
        return <ContactPage />;
      case '/terms':
        return <TermsPage />;
      case '/privacy':
        return <PrivacyPage />;
      case '/login':
        return <LoginPage />;
      case '/dashboard':
        return <DashboardPage />;
      default:
        return <HomePage />;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FF] text-[#071B45] overflow-x-hidden">
      <Header />

      {pendingOnboarding && route !== '/login' && (
        <div className="bg-[#0646B8] text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-center gap-3">
          <span>Finish setting up your Buyer, Agent, or Developer profile to unlock full features.</span>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-md bg-white px-3 py-1 font-bold text-[#0646B8] hover:bg-blue-50"
          >
            Complete Setup
          </button>
        </div>
      )}

      <main className="flex-1">{renderPage()}</main>

      <Footer />
      <MobileBottomNav />
      <AiAgentWidget />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
