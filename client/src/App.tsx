import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { queryClient } from './lib/queryClient';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';

const AppShell = lazy(() =>
  import('./components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DiscoverPage = lazy(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage }))
);
const RequestsPage = lazy(() =>
  import('./pages/RequestsPage').then((m) => ({ default: m.RequestsPage }))
);
const ChatsListPage = lazy(() =>
  import('./pages/ChatsListPage').then((m) => ({ default: m.ChatsListPage }))
);
const ChatPage = lazy(() =>
  import('./pages/ChatPage').then((m) => ({ default: m.ChatPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const PublicProfilePage = lazy(() =>
  import('./pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh] bg-[#F5F4F0]">
      <div className="w-7 h-7 border-2 border-[#C2D6CE] border-t-[#16302B] rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#FFFFFF',
              color: '#1F2E28',
              border: '1px solid #E5E4DF',
              borderRadius: '16px',
              fontSize: '14px',
              boxShadow: '0 10px 30px -5px rgba(20, 35, 29, 0.12)',
            },
            success: {
              iconTheme: { primary: '#28A745', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#DE350B', secondary: '#FFFFFF' },
            },
          }}
        />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes wrapped in AppShell */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Routes>
                      <Route path="dashboard" element={<DashboardPage />} />
                      <Route path="discover" element={<DiscoverPage />} />
                      <Route path="requests" element={<RequestsPage />} />
                      <Route path="chats" element={<ChatsListPage />} />
                      <Route path="chats/:conversationId" element={<ChatPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="profile/:userId" element={<PublicProfilePage />} />
                      <Route path="leaderboard" element={<LeaderboardPage />} />
                      <Route path="analytics" element={<AnalyticsPage />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </AppShell>
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<LandingPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
