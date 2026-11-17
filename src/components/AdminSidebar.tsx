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
  BarChart3,
  X,
  Instagram,
  FolderTree,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConfirmModal } from "@/components/ConfirmModal";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminEmail, setAdminEmail] = useState("admin@mene.coffee");
  const [brandName, setBrandName] = useState("mene.");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

    getCafeSettings().then((d) => {
      if (d?.name) setBrandName(d.name);
    });

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail?.name) {
        setBrandName(customEvent.detail.name);
      } else {
        getCafeSettings().then((d) => {
          if (d?.name) setBrandName(d.name);
        });
      }
    };
    window.addEventListener("mene_settings_updated", handleUpdate);
    return () => window.removeEventListener("mene_settings_updated", handleUpdate);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    if (onClose) onClose();
  }, [pathname]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("mene_admin_auth");
        window.localStorage.removeItem("mene_admin_email");
      }
      router.push("/admin/login");
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const navItems = [
    { name: "Ringkasan Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Visitor Analytics", href: "/admin/analitik", icon: BarChart3 },
    { name: "Kelola Menu & Stok", href: "/admin/menu", icon: UtensilsCrossed },
    { name: "Kategori Menu", href: "/admin/kategori", icon: FolderTree },
    { name: "Artikel CMS", href: "/admin/artikel", icon: BookOpen },
    { name: "Galeri Instagram", href: "/admin/galeri", icon: Instagram },
    { name: "QR Barcode Meja", href: "/admin/qr-meja", icon: QrCode },
    { name: "Kritik & Saran", href: "/admin/kritik-saran", icon: MessageSquareHeart },
    { name: "Pengaturan Cafe", href: "/admin/pengaturan", icon: Settings },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Admin Brand Header */}
        <div className="p-5 sm:p-6 border-b border-zinc-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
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
                <BrandName name={brandName} imageClassName="h-5.5" />
                <span className="bg-mene-orange/10 text-mene-orange border border-mene-orange/20 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium">Content Management</p>
            </div>
          </div>

          {/* Close button for mobile drawer */}
          {isMobile && onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              aria-label="Tutup menu admin"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="p-3 sm:p-4 space-y-1">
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
                onClick={() => {
                  if (isMobile && onClose) onClose();
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${active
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
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center justify-center gap-1.5 bg-white hover:bg-red-50 text-red-600 border border-zinc-200 hover:border-red-200 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Static Sidebar */}
      <aside className="print:hidden hidden md:flex w-64 bg-white text-zinc-900 flex-col justify-between border-r border-zinc-200 shrink-0 min-h-screen sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent(false)}
      </aside>

      {/* 2. Mobile Slide-in Drawer */}
      <div
        className={`print:hidden fixed inset-0 z-50 md:hidden transition-all duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
      >
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />

        {/* Drawer Panel */}
        <aside
          className={`relative w-72 max-w-[85vw] h-full bg-white text-zinc-900 flex flex-col justify-between border-r border-zinc-200 shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          {renderSidebarContent(true)}
        </aside>
      </div>

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="Keluar dari Admin Panel?"
        message="Sesi login Anda akan diakhiri. Anda perlu memasukkan kredensial lagi untuk mengakses panel admin."
        confirmText="Ya, Keluar"
        cancelText="Tetap Masuk"
        variant="warning"
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => !isLoggingOut && setShowLogoutConfirm(false)}
      />
    </>
  );
}
