"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  BookOpen,
  QrCode,
  Settings,
  ExternalLink,
  Shield,
  LogOut,
  User,
  MessageSquareHeart,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState("admin@mene.coffee");

  useEffect(() => {
    async function checkUser() {
      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase.auth.getUser();
        if (data?.user?.email) {
          setAdminEmail(data.user.email);
        }
      } else if (typeof window !== "undefined") {
        const stored = window.localStorage.getItem("mene_admin_email");
        if (stored) setAdminEmail(stored);
      }
    }
    checkUser();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("mene_admin_auth");
      window.localStorage.removeItem("mene_admin_email");
    }
    router.push("/admin/login");
  };

  const navItems = [
    { name: "Ringkasan Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Kelola Menu & Stok", href: "/admin/menu", icon: UtensilsCrossed },
    { name: "Artikel & SEO CMS", href: "/admin/artikel", icon: BookOpen },
    { name: "QR Barcode Meja", href: "/admin/qr-meja", icon: QrCode },
    { name: "Kritik & Saran", href: "/admin/kritik-saran", icon: MessageSquareHeart },
    { name: "Pengaturan Cafe", href: "/admin/pengaturan", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white text-zinc-900 flex flex-col justify-between border-r border-zinc-200 shrink-0 min-h-screen">
      <div>
        {/* Admin Brand Header */}
        <div className="p-6 border-b border-zinc-200/80 flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white border border-zinc-200 p-1 shrink-0 shadow-sm">
            <Image
              src="/images/logo-icon.png"
              alt="mene. logo"
              fill
              className="object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl text-zinc-900 font-display">mene<span className="text-mene-orange">.</span></span>
              <span className="bg-mene-orange/10 text-mene-orange border border-mene-orange/20 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">
                Admin
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">Content Management</p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 py-2 block">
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
                    ? "bg-mene-orange text-white shadow-sm font-bold"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-zinc-500"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer / Account & Exit Link */}
      <div className="p-4 border-t border-zinc-200 space-y-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-mene-orange" />
            <span>Lihat Website Publik</span>
          </span>
          <span className="text-[10px] bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded font-bold">
            Live
          </span>
        </Link>

        {/* User Card & Logout */}
        <div className="bg-zinc-50 p-3 rounded-2xl border border-zinc-200 text-[11px] text-zinc-600 space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-mene-orange/10 text-mene-orange flex items-center justify-center font-bold">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-zinc-900 block truncate">
                {adminEmail}
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Online (Admin)</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 bg-white hover:bg-red-50 text-red-600 border border-zinc-200 hover:border-red-200 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
