import React from 'react';
import Dashboard from './components/Dashboard';
import Auth from './components/Auth';
import { AuthProvider, useAuth } from './hooks/useAuth';
import './index.css';
import { isSupabaseConfigured } from './supabase';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="p-8 bg-yellow-900/20 border border-yellow-500 rounded-lg text-yellow-200 max-w-lg text-center">
          <h2 className="text-xl font-bold mb-2">Supabase Not Configured</h2>
          <p>
            Please open the <strong>supabase.ts</strong> file and add your project URL and anon key to connect to your database.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-green-500"></div>
      </div>
    );
  }

  return user ? <Dashboard /> : <Auth />;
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
