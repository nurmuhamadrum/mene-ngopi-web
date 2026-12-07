import type { Metadata } from "next";
import { BRAND_KEYWORDS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Menu Digital, Kopi, Steak, Bakmie & Pastry",
  description:
    "Lihat katalog menu digital lengkap Mene Ngopi (menengopi): kopi susu gula aren, steak ayam & sapi, bakmie kuah kari, dimsum, serta croissant dan pastry artisanal dari Mene Bakehouse (menebakehouse).",
  keywords: [
    ...BRAND_KEYWORDS,
    "menu mene ngopi",
    "menu menengopi",
    "menu mene bakehouse",
    "menu menebakehouse",
    "harga menu mene ngopi",
  ],
  alternates: {
    canonical: "/menu",
  },
  openGraph: {
    title: "Menu Digital Mene Ngopi & Mene Bakehouse",
    description:
      "Katalog menu lengkap kopi, steak, bakmie, dan artisan pastry Mene Bakehouse (menebakehouse).",
    url: "/menu",
  },
};

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
