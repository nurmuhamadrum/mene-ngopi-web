import type { Metadata } from "next";
import { Inter, Fraunces, Lora } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastContainer } from "@/components/Toast";
import VisitorTracker from "@/components/VisitorTracker";
import { Suspense } from "react";
import { OrderCartProvider } from "@/lib/OrderCartContext";
import OrderCartDrawer from "@/components/OrderCartDrawer";
import MotionProvider from "@/components/MotionProvider";
import { BRAND_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-poster",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Mene Ngopi (Menengopi) & Mene Bakehouse | Coffee, Steak, Noodle & Pastry",
    template: "%s | Mene Ngopi & Mene Bakehouse",
  },
  description:
    "Mene Ngopi (menengopi) — tempat nongkrong & kuliner di Ciledug, Cirebon dengan kopi gula aren spesial, steak ayam & sapi, bakmie kuah kari, serta artisan pastry & croissant dari Mene Bakehouse (menebakehouse).",
  keywords: BRAND_KEYWORDS,
  authors: [{ name: SITE_NAME }],
  creator: "Mene Ngopi",
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    title:
      "Mene Ngopi (Menengopi) & Mene Bakehouse | Coffee, Steak, Noodle & Pastry",
    description:
      "Hangout spot di Ciledug, Cirebon dengan kopi artisan, steak lezat, bakmie nikmat, dan fresh pastry dari Mene Bakehouse (menebakehouse).",
    siteName: SITE_NAME,
    images: [
      {
        url: "/images/logo.jpg",
        width: 1200,
        height: 630,
        alt: "Mene Ngopi & Mene Bakehouse — Coffee, Steak, Noodle & Pastry",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Mene Ngopi (Menengopi) & Mene Bakehouse | Coffee, Steak, Noodle & Pastry",
    description:
      "Kopi artisan, steak, bakmie, dan pastry segar Mene Bakehouse di Ciledug, Cirebon.",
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
    <html
      lang="id"
      className={`${GeistSans.variable} ${GeistMono.variable} ${inter.variable} ${fraunces.variable} ${lora.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-ink font-sans antialiased selection:bg-primary selection:text-on-primary">
        <MotionProvider>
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
        </MotionProvider>
      </body>
    </html>
  );
}
