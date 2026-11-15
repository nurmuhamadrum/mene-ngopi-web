import { Category, MenuItem, Article, CafeSettings } from "../types";

export const initialCategories: Category[] = [];

export const initialMenuItems: MenuItem[] = [];

export const initialArticles: Article[] = [];

export const initialCafeSettings: CafeSettings = {
  name: "mene.",
  tagline: "Coffee / Steak / Noodle",
  description: "Tempat nongkrong dan kuliner favorit menyajikan kopi artisan, aneka hidangan steak lezat, bakmie kenyal, dan cemilan asik.",
  address: "Jl. Pangeran Walangsungsang No.25, RT.01/RW.10, Jatiseeng Kidul, Kec. Ciledug, Kabupaten Cirebon, Jawa Barat",
  city: "Cirebon",
  postal_code: "45188",
  phone: "+62 812-3456-7890",
  whatsapp: "6281234567890",
  instagram: "https://instagram.com/mene.ngopi",
  tiktok: "",
  gmaps_embed_url: "",
  gmaps_link: "https://google.com/maps/place/mene+ngopi/data=!4m2!3m1!1s0x2e6f090043b385d1:0xeb10df34a4dd6be1?sa=X&ved=1t:242&ictx=111",
  opening_hours: {
    weekdays: "10:00 - 23:00 WIB",
    weekends: "09:00 - 24:00 WIB",
  },
  announcement: "Selamat datang di Mene Ngopi! Silakan pilih menu di sini lalu antri ke kasir untuk memesan.",
  hero_image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop",
  is_open_today: true,
  status_badge_text: "Buka Hari Ini",
  status_badge_subtext: "10:00 - 23:00 WIB",
};
