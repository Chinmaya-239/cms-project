'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLogoutMutation } from '@/store/apiSlice';
import { clearCredentials } from '@/store/authSlice';
import { removeToken } from '@/lib/authCookie';

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/articles', label: 'Articles' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/pages/home', label: 'Home Page' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } finally {
      removeToken();
      dispatch(clearCredentials());
      router.replace('/admin/login');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800">
        <p className="font-bold text-white">CMS Admin</p>
        {user && <p className="text-xs text-slate-400 mt-1 truncate">{user.email}</p>}
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`block px-3 py-2 rounded-md text-sm ${
              pathname === l.href ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="p-2 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 rounded-md text-sm text-slate-300 hover:bg-slate-800"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
