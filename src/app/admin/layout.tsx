"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { createClient } from "@/lib/supabase/client";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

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
        <main className="p-6 lg:p-8 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-zinc-200 bg-white/90 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-500">Panel Kontrol</span>
            <span className="text-zinc-300">/</span>
            <span className="text-xs font-semibold text-mene-orange">Mene Management CMS</span>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
