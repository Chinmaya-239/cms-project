'use client';

import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { readToken } from '@/lib/authCookie';
import { setCredentials } from '@/store/authSlice';
import { api } from '@/store/apiSlice';

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

    const token = readToken();
    if (!token) return;

    // Rehydrate Redux auth state after a full page reload using the
    // persisted token, then confirm it against the server and fetch the
    // current user profile.
    store.dispatch(api.endpoints.me.initiate()).then((result) => {
      if ('data' in result && result.data) {
        store.dispatch(setCredentials({ token, user: result.data.user }));
      }
    });
  }, []);

  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthBootstrap>{children}</AuthBootstrap>
    </Provider>
  );
}
