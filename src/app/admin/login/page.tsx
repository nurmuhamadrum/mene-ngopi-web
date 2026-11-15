"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Shield,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Coffee,
  Sparkles,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";
import { toast } from "@/components/Toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [brandName, setBrandName] = useState("mene.");

  useEffect(() => {
    getCafeSettings().then((d) => {
      if (d?.name) setBrandName(d.name);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    if (!supabase) {
      // Local fallback mode
      if (email && password) {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("mene_admin_auth", "true");
          window.localStorage.setItem("mene_admin_email", email);
        }
        router.push("/admin");
        return;
      } else {
        setErrorMsg("Masukkan email dan kata sandi.");
        setLoading(false);
        return;
      }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        const msg = error.message || "Gagal masuk. Periksa kembali email dan password.";
        setErrorMsg(msg);
        toast.error(msg, "Login Gagal");
      } else if (data?.user) {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("mene_admin_auth", "true");
          window.localStorage.setItem("mene_admin_email", data.user.email || email);
        }
        toast.success("Login berhasil! Mengalihkan ke dashboard...", "Selamat Datang");
        router.push("/admin");
      }
    } catch (err: any) {
      const msg = err?.message || "Terjadi kesalahan saat otentikasi.";
      setErrorMsg(msg);
      toast.error(msg, "Login Gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mene_admin_auth", "true");
      window.localStorage.setItem("mene_admin_email", "admin@mene.coffee");
    }
    router.push("/admin");
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="bg-white border border-zinc-200 rounded-3xl shadow-xl w-full max-w-md overflow-hidden p-8 sm:p-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="relative w-16 h-16 mx-auto rounded-2xl overflow-hidden bg-white border border-zinc-200 p-2 shadow-sm">
            <Image
              src="/images/logo-icon.png"
              alt="mene. logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="flex items-center justify-center gap-1.5 pt-2">
            <span className="font-extrabold text-2xl font-display text-zinc-900 tracking-tight">
              <BrandName name={brandName} />
            </span>
            <span className="bg-mene-orange/10 text-mene-orange border border-mene-orange/30 text-[10px] uppercase font-bold px-2 py-0.5 rounded-md">
              Admin CMS
            </span>
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-zinc-700 font-semibold mb-1.5">
              Email Admin
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mene.coffee"
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:ring-2 focus:ring-mene-orange/30 focus:border-mene-orange text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:ring-2 focus:ring-mene-orange/30 focus:border-mene-orange text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-98 disabled:opacity-50 text-xs mt-2"
          >
            {loading ? (
              <span>Memverifikasi...</span>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Masuk ke Admin Panel</span>
              </>
            )}
          </button>
        </form>

        {/* Back Link */}
        <div className="text-center pt-2">
          <Link
            href="/"
            className="text-xs text-zinc-500 hover:text-mene-orange transition-colors"
          >
            &larr; Kembali ke Website Publik
          </Link>
        </div>
      </div>
    </div>
  );
}

