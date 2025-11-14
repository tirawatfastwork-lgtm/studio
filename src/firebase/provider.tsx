// src/firebase/provider.tsx
'use client';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import type { FirebaseApp } from 'firebase/app';
import { initializeApp, getApps, getApp } from 'firebase/app';
import type { Auth, User } from 'firebase/auth';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig, publicPaths } from './config';
import { usePathname, useRouter } from 'next/navigation';
import { errorEmitter } from './error-emitter';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

type FirebaseContextType = {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: User | null;
  loading: boolean;
  isPublicPath: boolean;
  isUserLoading: boolean;
  isAuthInitialized: boolean;
  isLoggedIn: boolean;
  authInitialized: () => void;
};

const FirebaseContext = createContext<FirebaseContextType | undefined>(
  undefined,
);

export function initializeFirebase() {
  if (firebaseConfig.apiKey === undefined) {
    throw new Error(
      'Firebase API key is not defined. Please check your environment variables.',
    );
  }
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  return { firebaseApp: app, auth, firestore };
}

export function FirebaseProvider({
  children,
  firebaseApp,
  auth,
  firestore,
  user: initialUser,
  loading: initialLoading,
  isPublicPath: initialIsPublicPath,
  isUserLoading: initialIsUserLoading,
  isAuthInitialized: initialIsAuthInitialized,
  isLoggedIn: initialIsLoggedIn,
  authInitialized: initialAuthInitialized,
}: {
  children: ReactNode;
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: User | null;
  loading: boolean;
  isPublicPath: boolean;
  isUserLoading: boolean;
  isAuthInitialized: boolean;
  isLoggedIn: boolean;
  authInitialized: () => void;
}) {
  const contextValue: FirebaseContextType = {
    firebaseApp,
    auth,
    firestore,
    user: initialUser,
    loading: initialLoading,
    isPublicPath: initialIsPublicPath,
    isUserLoading: initialIsUserLoading,
    isAuthInitialized: initialIsAuthInitialized,
    isLoggedIn: initialIsLoggedIn,
    authInitialized: initialAuthInitialized,
  };

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener errorEmitter={errorEmitter} />
      {children}
    </FirebaseContext.Provider>
  );
}

export function getFirebase() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isPublic = publicPaths.includes(pathname);
  const [isAuthInitialized, setIsAuthInitialized] = useState(false);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, user => {
      setUser(user);
      if (!isAuthInitialized) {
        setIsAuthInitialized(true);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isAuthInitialized]);

  useEffect(() => {
    if (isAuthInitialized && !loading && !user && !isPublic) {
      router.push('/login');
    }
  }, [isAuthInitialized, loading, user, isPublic, router]);

  const authInitialized = () => {
    if (!isAuthInitialized) {
      setIsAuthInitialized(true);
    }
  };

  return {
    user,
    loading,
    isPublicPath: isPublic,
    isUserLoading: loading,
    isAuthInitialized: isAuthInitialized,
    isLoggedIn: !!user,
    authInitialized,
  };
}

export const useFirebase = (): FirebaseContextType => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};

export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  if (!firebaseApp) {
    throw new Error(
      'Firebase app is not initialized. Make sure you are using FirebaseProvider.',
    );
  }
  return firebaseApp;
};

export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  if (!auth) {
    throw new Error(
      'Firebase Auth is not initialized. Make sure you are using FirebaseProvider.',
    );
  }
  return auth;
};

export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  if (!firestore) {
    throw new Error(
      'Firestore is not initialized. Make sure you are using FirebaseProvider.',
    );
  }
  return firestore;
};

export const useUser = () => {
  const { user, loading, isLoggedIn } = useFirebase();
  return { user, loading, isLoggedIn };
};
