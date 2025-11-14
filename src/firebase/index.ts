// src/firebase/index.ts
export { initializeFirebase } from './provider';
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth, useUser } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
export type { UseCollectionOptions } from './firestore/use-collection';
export type { UseDocOptions } from './firestore/use-doc';
