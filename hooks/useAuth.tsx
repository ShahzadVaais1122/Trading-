import { useState, useEffect, createContext, useContext, FC, PropsWithChildren } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, session: null, loading: true });

export const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. SAFE MODE / DEMO MODE
    // If Supabase is not configured (which is the default now), immediately log the user in
    // as a "Demo User" and stop loading. Do not attempt network requests.
    if (!isSupabaseConfigured) {
      const demoUser: User = {
        id: 'demo-user-id',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'demo@example.com',
        email_confirmed_at: new Date().toISOString(),
        phone: '',
        confirmed_at: new Date().toISOString(),
        last_sign_in_at: new Date().toISOString(),
        app_metadata: { provider: 'email' },
        user_metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const demoSession: Session = {
        access_token: 'demo-token',
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: 'demo-refresh',
        user: demoUser
      };

      setUser(demoUser);
      setSession(demoSession);
      setLoading(false);
      return;
    }

    // 2. LIVE MODE
    // Only runs if you have explicitly changed supabase.ts with real keys.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    const checkUser = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            setUser(session?.user ?? null);
        } catch (error) {
            console.error("Auth check failed:", error);
            setSession(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    checkUser();

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const value = {
    user,
    session,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export const signOut = () => {
  if (isSupabaseConfigured) {
    return supabase.auth.signOut();
  }
  // If in demo mode, reloading resets the "session" visually, 
  // but the code above will just log them back in automatically.
  // This is expected behavior for a purely local demo.
  window.location.reload();
  return Promise.resolve({ error: null });
};
