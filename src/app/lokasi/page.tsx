import type { Metadata } from "next";
import { getCafeSettings } from "@/lib/data/store";
import { LocationView } from "./LocationView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lokasi & Jam Operasional",
  description:
    "Kunjungi outlet Mene Ngopi (menengopi) & Mene Bakehouse (menebakehouse) di Ciledug, Cirebon. Cek rute Google Maps, jam operasional hari kerja & akhir pekan, serta fasilitas indoor AC dan area outdoor.",
  alternates: {
    canonical: "/lokasi",
  },
};

export default async function LocationPage() {
  const settings = await getCafeSettings();
  return <LocationView initialSettings={settings} />;
}
