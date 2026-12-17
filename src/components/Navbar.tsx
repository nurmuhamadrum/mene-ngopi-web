"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ArrowRight, Clock, MapPin, ShoppingBag } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";
import { getCafeLiveStatus, CafeLiveStatus } from "@/lib/opening-hours";
import { useOrderCart } from "@/lib/OrderCartContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [brandName, setBrandName] = useState("mene.");
  const [liveStatus, setLiveStatus] = useState<CafeLiveStatus | null>(null);
  const pathname = usePathname();
  const { totalQuantity, setIsCartOpen } = useOrderCart();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    async function loadSettings() {
      const data = await getCafeSettings();
      if (data?.name) setBrandName(data.name);
      setLiveStatus(getCafeLiveStatus(data));
    }
    loadSettings();

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        if (customEvent.detail.name) setBrandName(customEvent.detail.name);
        setLiveStatus(getCafeLiveStatus(customEvent.detail));
      } else {
        loadSettings();
      }
    };

    window.addEventListener("mene_settings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("mene_settings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Menu", href: "/menu" },
    { name: "Artikel", href: "/artikel" },
    { name: "Tentang", href: "/tentang" },
    { name: "Lokasi", href: "/lokasi" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname !== "/") return false;
    return pathname.startsWith(path);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 h-16 bg-canvas/95 backdrop-blur-sm transition-colors ${
          isScrolled ? "border-b border-hairline" : "border-b border-transparent"
        }`}
      >
        <div className="max-w-[1376px] mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full gap-4">
            {/* Left: Brand + Animated Sliding Nav Links */}
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
                <motion.div
                  whileHover={{ rotate: -6, scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="relative w-8 h-8 rounded-sm overflow-hidden border border-hairline bg-surface shrink-0"
                >
                  <Image
                    src="/images/logo-icon.png"
                    alt="Mene Ngopi"
                    fill
                    className="object-contain p-0.5"
                    priority
                  />
                </motion.div>
                <BrandName name={brandName} imageClassName="h-5" />
              </Link>

              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`relative h-8 inline-flex items-center px-3 rounded-sm font-ui text-sm transition-colors whitespace-nowrap ${
                        active ? "text-primary font-medium" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="v0-navbar-active"
                          transition={{ type: "spring", stiffness: 440, damping: 34 }}
                          className="absolute inset-0 rounded-sm bg-surface border border-hairline -z-10"
                        />
                      )}
                      <span>{link.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right: v0 6px-rounded Header Action Pair */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              {totalQuantity > 0 ? (
                <motion.button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  className="v0-btn-header-outline gap-1.5"
                  aria-label="Lihat daftar pesanan"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Pesanan</span>
                  <motion.span
                    key={totalQuantity}
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="font-mono text-xs text-ink-muted inline-block"
                  >
                    ({totalQuantity})
                  </motion.span>
                </motion.button>
              ) : (
                <Link href="/lokasi" className="v0-btn-header-outline">
                  Lokasi
                </Link>
              )}

              <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }}>
                <Link href="/menu" className="v0-btn-header-primary">
                  Menu Digital
                </Link>
              </motion.div>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden flex items-center gap-2">
              {totalQuantity > 0 ? (
                <motion.button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  whileTap={{ scale: 0.94 }}
                  className="v0-btn-header-primary gap-1.5"
                  aria-label="Lihat daftar pesanan"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <motion.span
                    key={totalQuantity}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="font-mono text-xs inline-block"
                  >
                    {totalQuantity}
                  </motion.span>
                </motion.button>
              ) : (
                pathname !== "/menu" && (
                  <Link href="/menu" className="v0-btn-header-primary">
                    Menu
                  </Link>
                )
              )}

              <motion.button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                whileTap={{ scale: 0.92 }}
                className="w-8 h-8 rounded-sm border border-hairline bg-surface text-ink flex items-center justify-center hover:bg-surface-muted transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden border-b border-hairline bg-canvas"
            >
              <div className="px-4 pt-3 pb-5 space-y-1">
                {navLinks.map((link, idx) => {
                  const active = isActive(link.href);
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.035, duration: 0.2 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-sm font-ui text-sm transition-colors ${
                          active
                            ? "bg-surface border border-hairline text-primary font-medium"
                            : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                        }`}
                      >
                        <span>{link.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted" />
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="pt-3 mt-3 border-t border-hairline space-y-3">
                  <Link
                    href="/menu"
                    onClick={() => setIsOpen(false)}
                    className="v0-btn-pill-primary w-full"
                  >
                    Buka Menu Digital
                  </Link>

                  <div className="flex items-center justify-between px-1 text-xs text-ink-muted">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {liveStatus?.isOpen
                          ? liveStatus.subtext
                          : liveStatus?.statusText || "Cek Jam Buka"}
                      </span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Ciledug, Cirebon</span>
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 top-16 bg-black/25 z-40 md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}
