import Link from 'next/link';

export default function PublicNavbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-brand-700">
          Docs Platform
        </Link>
        <nav className="flex gap-6 text-sm font-medium">
          <Link href="/" className="hover:text-brand-600">
            Home
          </Link>
          <Link href="/docs" className="hover:text-brand-600">
            Docs
          </Link>
          <Link href="/admin" className="hover:text-brand-600 text-slate-400">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
