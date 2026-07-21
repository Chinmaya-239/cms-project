import AdminGuard from '@/components/admin/AdminGuard';
import Sidebar from '@/components/admin/Sidebar';

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] min-h-screen">
        <div className="bg-slate-900 md:h-screen md:sticky md:top-0">
          <Sidebar />
        </div>
        <main className="p-6">{children}</main>
      </div>
    </AdminGuard>
  );
}
