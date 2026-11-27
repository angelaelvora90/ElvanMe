import { User } from 'firebase/auth';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
  syncUserProfileToFirestore,
} from '../lib/firebase';

export interface DbUserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  phone: string | null;
  notificationSms: boolean;
  notificationEmail: boolean;
}

export interface LiveEventHandlers {
  onOrderUpdated?: (payload: any) => void;
  onChatMessage?: (payload: any) => void;
  onNotificationNew?: (payload: any) => void;
}

interface AuthContextValue {
  user: User | null;
  profile: DbUserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  workspaceToken: string | null;
  wsConnected: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshProfile: () => Promise<void>;
  subscribeOrderTracking: (trackingCode: string) => void;
  registerLiveHandlers: (handlers: LiveEventHandlers) => () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DbUserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Set<LiveEventHandlers>>(new Set());
  const watchedCodesRef = useRef<Set<string>>(new Set());

  const syncWithBackend = useCallback(async (firebaseUser: User) => {
    try {
      const idToken = await firebaseUser.getIdToken();
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setIsAdmin(Boolean(data.isAdmin));
      }
      await syncUserProfileToFirestore(firebaseUser);
    } catch (err) {
      console.error('Auth sync error:', err);
    }
  }, []);

  const connectWebSocket = useCallback(async (firebaseUser: User | null) => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = async () => {
      setWsConnected(true);
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          ws.send(JSON.stringify({ type: 'auth', token }));
        } catch {
          // ignore
        }
      }
      for (const code of watchedCodesRef.current) {
        ws.send(JSON.stringify({ type: 'watch_order', trackingCode: code }));
      }
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'order:updated') {
          handlersRef.current.forEach((h) => h.onOrderUpdated?.(payload));
        } else if (payload.type === 'chat:message') {
          handlersRef.current.forEach((h) => h.onChatMessage?.(payload));
        } else if (payload.type === 'notification:new') {
          handlersRef.current.forEach((h) => h.onNotificationNew?.(payload));
        }
      } catch {
        // ignore malformed WS frames
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth((firebaseUser, token) => {
      setUser(firebaseUser);
      setWorkspaceToken(token ?? getAccessToken());
      setAuthReady(true);

      if (firebaseUser) {
        void syncWithBackend(firebaseUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      void connectWebSocket(firebaseUser);
    });

    return () => {
      unsubscribe();
      wsRef.current?.close();
    };
  }, [connectWebSocket, syncWithBackend]);

  const signIn = useCallback(async () => {
    const res = await googleSignIn();
    setUser(res.user);
    setWorkspaceToken(res.accessToken);
    await syncWithBackend(res.user);
    void connectWebSocket(res.user);
  }, [connectWebSocket, syncWithBackend]);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setWorkspaceToken(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!user) return null;
    return await user.getIdToken();
  }, [user]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await syncWithBackend(user);
    }
  }, [syncWithBackend, user]);

  const subscribeOrderTracking = useCallback((trackingCode: string) => {
    const code = trackingCode.trim().toUpperCase();
    if (!code) return;
    watchedCodesRef.current.add(code);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: 'watch_order', trackingCode: code })
      );
    }
  }, []);

  const registerLiveHandlers = useCallback((handlers: LiveEventHandlers) => {
    handlersRef.current.add(handlers);
    return () => {
      handlersRef.current.delete(handlers);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authReady,
        workspaceToken,
        wsConnected,
        signIn,
        signOut,
        getIdToken,
        refreshProfile,
        subscribeOrderTracking,
        registerLiveHandlers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
