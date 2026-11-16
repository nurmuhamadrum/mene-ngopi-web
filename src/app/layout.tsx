import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastContainer } from "@/components/Toast";
import VisitorTracker from "@/components/VisitorTracker";
import { Suspense } from "react";
import { OrderCartProvider } from "@/lib/OrderCartContext";
import OrderCartDrawer from "@/components/OrderCartDrawer";

export const metadata: Metadata = {
  metadataBase: new URL("https://mene-ngopi.vercel.app"),
  title: {
    default: "Mene Ngopi | Coffee, Steak & Noodle - Tempat Nongkrong & Kuliner Favorit",
    template: "%s | mene ngopi Coffee, Steak & Noodle",
  },
  description:
    "Nikmati sajian kopi gula aren spesial, aneka steak ayam & sapi lezat, serta bakmie kenyal kaya rasa di Mene Ngopi. Tersedia menu digital QR scan meja, Wi-Fi kencang, dan suasana santai.",
  keywords: [
    "mene ngopi",
    "coffee shop",
    "kopi susu gula aren",
    "steak ayam murah",
    "beef steak",
    "bakmie kuah kari",
    "tempat nongkrong",
    "cafe wifi colokan",
    "digital menu barcode",
    "kuliner steak noodle",
  ],
  authors: [{ name: "mene ngopi / Steak / Noodle" }],
  creator: "mene ngopi",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://mene-ngopi.vercel.app",
    title: "mene ngopi | Coffee, Steak & Noodle",
    description: "Hangout spot asik dengan kopi artisan, steak lezat, bakmie nikmat, dan menu digital scan meja.",
    siteName: "mene ngopi / Steak / Noodle",
    images: [
      {
        url: "/images/logo.jpg",
        width: 1200,
        height: 630,
        alt: "mene ngopi Steak Noodle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "mene ngopi | Coffee, Steak & Noodle",
    description: "Tempat nongkrong favorit dengan kopi artisan, steak, bakmie, dan barcode menu digital.",
    images: ["/images/logo.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg" },
    ],
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-mene-cream text-zinc-900 antialiased selection:bg-mene-orange selection:text-white">
        <OrderCartProvider>
          <Suspense fallback={null}>
            <VisitorTracker />
          </Suspense>
          <ToastContainer />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <OrderCartDrawer />
        </OrderCartProvider>
      </body>
    </html>
  );
}

