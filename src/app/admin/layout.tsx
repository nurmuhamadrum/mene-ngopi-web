import AdminSidebar from "@/components/AdminSidebar";

export const metadata = {
  title: "Admin Panel CMS | mene. Coffee, Steak & Noodle",
  description: "Kelola menu, ketersediaan stok, artikel SEO, dan QR Code meja cafe.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-zinc-900 text-zinc-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-zinc-800 bg-zinc-950/70 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-400">Panel Kontrol</span>
            <span className="text-zinc-600">/</span>
            <span className="text-xs font-semibold text-mene-orange">Mene Management</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400 hidden sm:inline">
              Login sebagai: <strong className="text-white">Manager Cafe</strong>
            </span>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}

