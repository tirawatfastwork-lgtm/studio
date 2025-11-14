// src/components/FirebaseErrorListener.tsx
'use client';

import { useEffect } from 'react';
import type { Emitter } from 'tiny-emitter';
import type { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

type FirebaseErrorListenerProps = {
  errorEmitter: Emitter;
};

export function FirebaseErrorListener({
  errorEmitter,
}: FirebaseErrorListenerProps) {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error(
        'Firestore Permission Error:',
        error.toFriendlyString(),
        error,
      );
      toast({
        variant: 'destructive',
        title: 'Firestore Permission Error',
        description: error.toFriendlyString(),
      });
      // Rethrow the error to make it visible in Next.js error overlay
      throw error;
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [errorEmitter, toast]);

  return null;
}
