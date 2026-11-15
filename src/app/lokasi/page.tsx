import { getCafeSettings } from "@/lib/data/store";
import { LocationView } from "./LocationView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Lokasi & Jam Operasional | mene. Coffee, Steak & Noodle",
  description:
    "Kunjungi outlet Mene Ngopi. Cek rute petunjuk arah Google Maps, jam operasional hari kerja & akhir pekan, serta fasilitas indoor AC dan area outdoor.",
};

export default async function LocationPage() {
  const settings = await getCafeSettings();
  return <LocationView initialSettings={settings} />;
}
