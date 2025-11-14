// src/firebase/firestore/use-doc.tsx
'use client';

import type {
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  FirestoreError,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export type UseDocOptions = {
  deps?: any[];
};

export function useDoc<T = DocumentData>(
  ref: DocumentReference<T> | null,
  options?: UseDocOptions,
) {
  const firestore = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const deps = options?.deps || [];

  useEffect(() => {
    if (!firestore || !ref) {
      if (ref === null) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);

    const handleSuccess = (snapshot: DocumentSnapshot<T>) => {
      const data = snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null;
      setData(data as T | null);
      setLoading(false);
      setError(null);
    };

    const handleError = async (err: FirestoreError) => {
      setError(err);
      setLoading(false);

      const permissionError = new FirestorePermissionError({
        path: ref.path,
        operation: 'get',
      });
      errorEmitter.emit('permission-error', permissionError);
    };

    const unsubscribe = onSnapshot(ref, handleSuccess, handleError);

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firestore, ...deps]);

  return { data, loading, error };
}
