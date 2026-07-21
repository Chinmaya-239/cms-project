'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useMeQuery } from '@/store/apiSlice';
import { setCredentials, clearCredentials } from '@/store/authSlice';
import { readToken, removeToken } from '@/lib/authCookie';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const token = readToken();

  const { data, error, isLoading } = useMeQuery(undefined, { skip: !!user || !token });

  useEffect(() => {
    if (!token) {
      router.replace('/admin/login');
      return;
    }
    if (data?.user) {
      dispatch(setCredentials({ user: data.user, token }));
    }
    if (error) {
      removeToken();
      dispatch(clearCredentials());
      router.replace('/admin/login');
    }
  }, [token, data, error, dispatch, router]);

  if (!token) return null;
  if (!user && isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Checking session…</div>;
  }
  if (!user) return null;

  return <>{children}</>;
}
