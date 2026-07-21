'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginMutation } from '@/store/apiSlice';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/authSlice';
import { saveToken } from '@/lib/authCookie';

export default function AdminLoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const result = await login({ email, password }).unwrap();
      saveToken(result.token);
      dispatch(setCredentials({ user: result.user, token: result.token }));
      router.replace('/admin');
    } catch (err: unknown) {
      const message =
        (err as { data?: { message?: string } })?.data?.message || 'Login failed. Check your credentials.';
      setErrorMsg(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="bg-white shadow-sm border border-slate-200 rounded-xl p-8 w-full max-w-sm">
        <h1 className="text-xl font-bold mb-1">CMS Admin Login</h1>
        <p className="text-sm text-slate-500 mb-6">Sign in to manage site content.</p>

        {errorMsg && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2 mb-4">{errorMsg}</p>}

        <label className="block text-sm font-medium mb-1" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 mb-4 text-sm"
          placeholder="admin@example.com"
        />

        <label className="block text-sm font-medium mb-1" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 mb-6 text-sm"
          placeholder="••••••••"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium py-2 rounded-md text-sm"
        >
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
