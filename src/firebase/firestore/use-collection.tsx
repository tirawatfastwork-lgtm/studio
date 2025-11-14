// src/firebase/firestore/use-collection.tsx
'use client';
import type {
  FirestoreError,
  Query,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export type UseCollectionOptions = {
  deps?: any[];
};

export function useCollection<T = DocumentData>(
  query: Query<T> | null,
  options?: UseCollectionOptions,
) {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const deps = options?.deps || [];

  useEffect(() => {
    if (!firestore || !query) {
      if (query === null) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);

    const handleSuccess = (snapshot: QuerySnapshot<T>) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setData(data);
      setLoading(false);
      setError(null);
    };

    const handleError = async (err: FirestoreError) => {
      setError(err);
      setLoading(false);

      const permissionError = new FirestorePermissionError({
        path: 'path' in query ? query.path : 'unknown',
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
    };

    const unsubscribe = onSnapshot(query, handleSuccess, handleError);

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, ...deps]);

  return { data, loading, error };
}
