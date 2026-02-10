import React from 'react';
import Dashboard from './components/Dashboard';
import Auth from './components/Auth';
import { AuthProvider, useAuth } from './hooks/useAuth';
import './index.css';
import { isSupabaseConfigured } from './supabase';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-green-500"></div>
      </div>
    );
  }

  return (
    <>
      {!isSupabaseConfigured && (
        <div className="bg-yellow-600/20 border-b border-yellow-500/50 text-yellow-200 text-xs py-1 px-4 text-center">
          <strong>Demo Mode:</strong> Supabase is not configured. Data is being saved to your browser's local storage.
        </div>
      )}
      {user ? <Dashboard /> : <Auth />}
    </>
  );
};

const App: React.FC = () => {
  return (
    <div className="bg-gray-900 min-h-screen text-white">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </div>
  );
}

export default App;