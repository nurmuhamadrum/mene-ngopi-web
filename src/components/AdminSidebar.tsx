"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  BookOpen,
  QrCode,
  Settings,
  ExternalLink,
  Shield,
  Layers,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Ringkasan Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Kelola Menu & Stok", href: "/admin/menu", icon: UtensilsCrossed },
    { name: "Artikel & SEO CMS", href: "/admin/artikel", icon: BookOpen },
    { name: "QR Barcode Meja", href: "/admin/qr-meja", icon: QrCode },
    { name: "Pengaturan Cafe", href: "/admin/pengaturan", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-zinc-950 text-white flex flex-col justify-between border-r border-zinc-800 shrink-0 min-h-screen">
      <div>
        {/* Admin Brand Header */}
        <div className="p-6 border-b border-zinc-800/80 flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white p-1 shrink-0">
            <Image
              src="/images/logo-icon.png"
              alt="mene. logo"
              fill
              className="object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl text-white font-display">mene.</span>
              <span className="bg-mene-orange text-[10px] uppercase font-bold px-1.5 py-0.5 rounded text-white">
                CMS
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">Content Management</p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-3 py-2 block">
            Menu Utama
          </span>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-mene-orange text-white shadow-md shadow-mene-orange/20"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer / Exit Link */}
      <div className="p-4 border-t border-zinc-800/80 space-y-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-mene-orange" />
            <span>Lihat Website Publik</span>
          </span>
          <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
            Live
          </span>
        </Link>

        <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 text-[11px] text-zinc-400 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Admin Active</span>
          </div>
          <p className="text-[10px] text-zinc-500">Mene Ngopi Cafe Manager</p>
        </div>
      </div>
    </aside>
  );
}

