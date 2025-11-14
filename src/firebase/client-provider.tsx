// src/firebase/client-provider.tsx
'use client';

import {
  initializeFirebase,
  FirebaseProvider,
  getFirebase,
} from '@/firebase/provider';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { memo, type ReactNode } from 'react';

type FirebaseInstances = {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
};

// Use this to memoize the firebase instances.
// We only want to initialize firebase once.
let firebaseInstances: FirebaseInstances | null = null;
const getFirebaseInstances = () => {
  if (firebaseInstances) {
    return firebaseInstances;
  }
  const { firebaseApp, auth, firestore } = initializeFirebase();
  firebaseInstances = {
    firebaseApp,
    auth,
    firestore,
  };
  return firebaseInstances;
};

function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const { firebaseApp, auth, firestore } = getFirebaseInstances();
  const {
    user,
    loading,
    isPublicPath,
    isUserLoading,
    isAuthInitialized,
    isLoggedIn,
    authInitialized,
  } = getFirebase();
  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      auth={auth}
      firestore={firestore}
      user={user}
      loading={loading}
      isPublicPath={isPublicPath}
      isUserLoading={isUserLoading}
      isAuthInitialized={isAuthInitialized}
      isLoggedIn={isLoggedIn}
      authInitialized={authInitialized}
    >
      {children}
    </FirebaseProvider>
  );
}

const MemoizedFirebaseClientProvider = memo(FirebaseClientProvider);
export { MemoizedFirebaseClientProvider as FirebaseClientProvider };
