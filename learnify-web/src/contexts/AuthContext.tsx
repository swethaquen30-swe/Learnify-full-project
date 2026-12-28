import { createContext, useContext, useState, type ReactNode } from 'react';
import { authenticate } from '../services/authService';
import { formatRole, normalizeRole, type AuthSession } from '../types/auth';
import type { UserRole } from '../types/navigation';

interface AuthContextValue {
  session: AuthSession | null;
  notice: string | null;
  signIn: (email: string, password: string, role: UserRole) => Promise<AuthSession>;
  signOut: () => void;
}

interface RestoredSession {
  session: AuthSession | null;
  notice: string | null;
}

const SESSION_KEY = 'learnify_session';
const AuthContext = createContext<AuthContextValue | null>(null);

function restoreSession(): RestoredSession {
  try {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (!saved) {
      return { session: null, notice: null };
    }

    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== 'object' || parsed === null) {
      return { session: null, notice: 'Your saved session is invalid. Please sign in again.' };
    }

    const data = parsed as Record<string, unknown>;
    const userId = Number(data.user_id);
    const role = normalizeRole(data.role);
    if (!Number.isSafeInteger(userId) || userId <= 0 || !role) {
      return { session: null, notice: 'Your saved session is invalid. Please sign in again.' };
    }

    return { session: { userId, role }, notice: null };
  } catch {
    return {
      session: null,
      notice: 'The saved session could not be read. Please sign in again.',
    };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [restored] = useState(restoreSession);
  const [session, setSession] = useState<AuthSession | null>(restored.session);
  const [notice, setNotice] = useState<string | null>(restored.notice);

  async function signIn(email: string, password: string, role: UserRole) {
    const response = await authenticate(email, password, role);
    if (response.status !== true) {
      throw new Error(response.message || 'Invalid email, password, or account role.');
    }

    const userId = Number(response.user_id);
    const responseRole = normalizeRole(response.role);
    if (!Number.isSafeInteger(userId) || userId <= 0 || !responseRole) {
      throw new Error('The Learnify API returned an invalid login response.');
    }
    if (responseRole !== role) {
      throw new Error('The account role returned by Learnify did not match the selected role.');
    }

    const nextSession = { userId, role: responseRole };
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user_id: userId, role: formatRole(responseRole) }),
    );
    setSession(nextSession);
    setNotice(null);
    return nextSession;
  }

  function signOut() {
    setSession(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
      setNotice(null);
    } catch {
      setNotice('You are signed out in this tab, but the saved session could not be cleared.');
    }
  }

  return (
    <AuthContext.Provider value={{ session, notice, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}
