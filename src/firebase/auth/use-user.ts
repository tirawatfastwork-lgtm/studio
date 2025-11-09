'use client';
import { useAuth } from './auth-provider';

export function useUser() {
  const { user, loading } = useAuth();
  return { user, loading };
}
