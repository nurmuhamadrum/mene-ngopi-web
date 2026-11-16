"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { createClient } from "@/lib/supabase/client";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";
import { Menu, ExternalLink } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [brandName, setBrandName] = useState("mene.");

  useEffect(() => {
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

  useEffect(() => {
    setMounted(true);
    if (pathname === "/admin/login") {
      setIsAuthenticated(true);
      return;
    }

    async function checkAuth() {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session) {
            setIsAuthenticated(true);
            return;
          }
        } catch (e) {
          console.warn("Supabase auth check error", e);
        }
      }

      if (typeof window !== "undefined") {
        const localAuth = window.localStorage.getItem("mene_admin_auth");
        if (localAuth === "true") {
          setIsAuthenticated(true);
          return;
        }
      }

      setIsAuthenticated(false);
      router.push("/admin/login");
    }

    checkAuth();
  }, [pathname, router]);

  // If on login page, render clean login view without admin sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // During SSR or before client mount, render clean shell
  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 flex">
        <div className="w-64 bg-white border-r border-zinc-200 hidden md:block" />
        <main className="p-4 sm:p-6 lg:p-8 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 print:bg-white print:block print:min-h-0">
      {/* Sidebar handles both desktop static & mobile slide-over */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto min-h-screen print:overflow-visible print:min-h-0 print:block">
        {/* Responsive Admin Header - Always hidden on print */}
        <header className="print:hidden h-16 border-b border-zinc-200 bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-2.5">
            {/* Hamburger Button on Mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-xl text-zinc-700 hover:bg-zinc-100 focus:outline-none transition-colors"
              aria-label="Buka menu navigasi admin"
            >
              <Menu className="w-5 h-5 text-zinc-800" />
            </button>

            {/* Mobile Logo Brand Title */}
            <div className="flex items-center gap-2 md:hidden">
              <div className="relative w-7 h-7 rounded-lg overflow-hidden bg-white border border-zinc-200 p-0.5 shrink-0 shadow-xs">
                <Image
                  src="/images/logo-icon.png"
                  alt="mene ngopi"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="font-extrabold text-base text-zinc-900 font-display flex items-center">
                <BrandName name={brandName} imageClassName="h-5.5" />
              </span>
            </div>

            {/* Desktop Breadcrumbs */}
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-500">Panel Kontrol</span>
              <span className="text-zinc-300">/</span>
              <span className="text-xs font-semibold text-mene-orange">{brandName} Management CMS</span>
            </div>
          </div>

          {/* Quick Right Action */}
          <div className="flex items-center gap-2">
            <Link
              href="/menu"
              target="_blank"
              className="flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
            >
              <ExternalLink className="w-3.5 h-3.5 text-mene-orange" />
              <span className="hidden sm:inline">Lihat Web Menu</span>
              <span className="sm:hidden">Web</span>
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 min-w-0 print:p-0 print:m-0 print:block">{children}</main>
      </div>
    </div>
  );
}
