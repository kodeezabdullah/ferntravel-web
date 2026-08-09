'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-context';

// Operator accounts have their own dashboard (/operator/*, see use-require-operator.ts) and
// must never land on the traveller-facing booking/chat/settings surface — an operator whose
// role changed mid-session, or who navigates here directly, gets redirected out rather than
// silently acting as a traveller.
export function useRequireAuth() {
  const { session, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/login');
      return;
    }
    if (user?.role === 'operator') {
      router.replace('/operator');
    }
  }, [loading, session, user, router]);

  return { session, loading };
}
