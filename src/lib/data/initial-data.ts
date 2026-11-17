import { Category, MenuItem, Article, CafeSettings, InstagramPost, PillarItem, PillarsHeader } from "../types";

export const initialCategories: Category[] = [
  { id: "cat-sig", name: "Signature", slug: "signature", type: "beverage", sort_order: 1 },
  { id: "cat-coffee", name: "Coffee", slug: "coffee", type: "beverage", sort_order: 2 },
  { id: "cat-espresso", name: "Espresso Base", slug: "espresso-base", type: "beverage", sort_order: 3 },
  { id: "cat-milk", name: "Milk", slug: "milk", type: "beverage", sort_order: 4 },
  { id: "cat-noncoffee", name: "Non Coffee", slug: "non-coffee", type: "beverage", sort_order: 5 },
  { id: "cat-botol", name: "Botolan", slug: "botolan", type: "beverage", sort_order: 6 },
  { id: "cat-steak", name: "Steak", slug: "steak", type: "food", sort_order: 7 },
  { id: "cat-bakmie", name: "Bakmie", slug: "bakmie", type: "food", sort_order: 8 },
  { id: "cat-rice", name: "Rice Bowl", slug: "rice", type: "food", sort_order: 9 },
  { id: "cat-dimsum", name: "Dimsum", slug: "dimsum", type: "food", sort_order: 10 },
  { id: "cat-cemilan", name: "Cemilan", slug: "cemilan", type: "food", sort_order: 11 },
  { id: "cat-dessert", name: "Dessert", slug: "dessert", type: "dessert", sort_order: 12 },
  { id: "cat-bakehouse", name: "Mene Bakehouse (Pastry)", slug: "bakehouse", type: "pastry", sort_order: 13 },
  { id: "cat-additional", name: "Additional", slug: "additional", type: "additional", sort_order: 14 },
];

export const initialMenuItems: MenuItem[] = [];

export const initialArticles: Article[] = [
  {
    id: "art-1",
    title: "Rahasia Kopi Susu Aren Spesial Mene: Kenapa Rasanya Begitu Creamy & Autentik?",
    slug: "rahasia-kopi-susu-aren-mene",
    excerpt: "Mengupas racikan kopi susu gula aren favorit di Mene Ngopi, mulai dari pemilihan biji espresso fresh roast hingga 100% nira gula aren murni.",
    content: `Kopi susu gula aren sudah menjadi bagian tak terpisahkan dari gaya hidup pecinta kopi masa kini. Namun di Mene Ngopi, sajian Kopi Susu Mene Up Level memiliki keistimewaan rasa yang membuatnya selalu menjadi primadona pelanggan setia dine-in maupun takeaway.

### Biji Kopi Fresh Roast dengan Karakter Kuat
Kunci dari secangkir es kopi susu yang nikmat berawal dari espresso base yang seimbang. Kami menggunakan perpaduan biji kopi Arabika dan Robusta nusantara pilihan yang di-roasting pada profil medium-dark, menghasilkan body tebal dengan aroma cokelat karamel dan aftertaste kacang yang tidak tenggelam saat dipadukan dengan susu segar.

### 100% Gula Aren Asli Tanpa Pemanis Buatan
Banyak kedai kopi memakai sirup perisa karamel atau aren cair berpengawet. Di MENE, kami hanya menggunakan sari nira aren murni dari petani lokal yang dimasak perlahan hingga menghasilkan tekstur kental beraroma smokey alami yang legit dan ramah di lambung.

### Tips Menikmati Kopi Susu Mene
1. Aduk perlahan sebanyak 5-7 kali agar lapisan gula aren di dasar gelas berpadu sempurna dengan espresso dan susu dingin.
2. Jangan biarkan es mencair terlalu lama agar kekentalan dan ketebalan rasa susu tetap maksimal.
3. Padukan dengan Butter Croissant hangat dari Mene Bakehouse untuk pengalaman santai terbaik!`,
    cover_image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1000&auto=format&fit=crop",
    author: "Barista Mene",
    category: "Coffee Guide",
    tags: ["Kopi Susu", "Gula Aren", "Signature", "Barista Tips"],
    status: "published",
    published_at: "2026-11-10T08:00:00.000Z",
    reading_time_minutes: 3,
    meta_title: "Rahasia Kopi Susu Aren Spesial Mene",
    meta_description: "Mengupas keistimewaan racikan kopi susu gula aren autentik di Mene Ngopi dengan biji kopi pilihan dan aren organik murni.",
  },
  {
    id: "art-2",
    title: "Mengenal Stand Mene Bakehouse: Sensasi Croissant Hangat & Viennoiserie Artisanal",
    slug: "mengenal-stand-mene-bakehouse",
    excerpt: "Di dalam gerai Mene, terdapat stand khusus Mene Bakehouse yang menyajikan aneka pastry lezat yang dipanggang hangat fresh from the oven setiap harinya.",
    content: `Ketika mampir ke gerai Mene Ngopi, Anda akan disambut aroma semerbak mentega panggang yang menggugah selera. Aroma tersebut berasal dari stand khusus Mene Bakehouse—area khusus artisan pastry & bakery kami di dalam gerai.

### Mentega Berkualitas & Fermentasi Sempurna
Setiap adonan croissant di Mene Bakehouse dibuat menggunakan butter impor berkualitas tinggi dengan teknik laminasi bertingkat, menghasilkan lapisan kulit luar yang ultra renyah (flaky) serta rongga bagian dalam yang lembut dan berongga honeycomb sempurna.

### Menu Wajib Coba di Mene Bakehouse
- **Classic Butter Croissant**: Sensasi gurih manis mentega murni yang renyah di setiap gigitan.
- **Pain au Chocolat**: Isian dark chocolate lezat yang meleleh hangat saat digigit.
- **Cromboloni Salted Caramel**: Kombinasi puff pastry gulung renyah dengan lelehan saus karamel gurih dan krim lembut.

Pesan pastry favorit Anda langsung di stand Mene Bakehouse atau tanyakan rekomendasi pastry hari ini kepada barista saat memesan minuman!`,
    cover_image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=1000&auto=format&fit=crop",
    author: "Chef Mene Bakehouse",
    category: "Bakehouse",
    tags: ["Bakehouse", "Pastry", "Croissant", "Cromboloni"],
    status: "published",
    published_at: "2026-11-12T09:30:00.000Z",
    reading_time_minutes: 4,
    meta_title: "Mene Bakehouse: Fresh Artisan Croissant & Pastry",
    meta_description: "Jelajahi kelezatan artisan pastry, croissant renyah, dan cromboloni yang dipanggang hangat setiap hari di stand khusus Mene Bakehouse.",
  },
  {
    id: "art-3",
    title: "Panduan Menikmati Steak Lezat ala Mene: Dari Crispy Chicken Hingga Beef Meltique",
    slug: "panduan-menikmati-steak-mene",
    excerpt: "Siapa bilang makan steak enak harus mahal? Di MENE, Anda bisa menikmati aneka hidangan steak juicy dengan saus spesial mulai dari Rp 22.000.",
    content: `Mene Ngopi menghadirkan konsep unik yang memadukan kenyamanan suasana coffee shop dengan hidangan kuliner mengenyangkan, salah satunya adalah sajian Steak andalan kami.

### Dari Steak Ayam Crispy Hingga Daging Sapi Pilihan
- **Crispy Chicken Steak (Mulai Rp 22.000)**: Fillet dada ayam pilihan yang dibalur tepung bumbu spesial dan digoreng keemasan hingga renyah di luar namun tetap lembut dan juicy di dalam.
- **Beef Meltique Tenderloin & Sirloin**: Potongan daging sapi pilihan dengan marbling merata yang dipanggang dengan tingkat kematangan pas, disajikan bersama sayuran segar dan kentang goreng renyah.

### Pilihan Saus Khas Mene
Kenikmatan steak semakin lengkap dengan 3 pilihan saus racikan dapur Mene:
1. **Blackpepper Sauce**: Sensasi pedas hangat rempah lada hitam yang gurih mantap.
2. **Brown Mushroom Sauce**: Saus klasik kaldu gurih beraroma mentega dengan potongan jamur kancing lembut.
3. **Barbeque Sauce**: Rasa manis asam segar beraroma asap yang cocok untuk semua usia.

Buka menu digital di meja Anda dan nikmati perpaduan steak hangat bersama es kopi susu favorit sekarang juga!`,
    cover_image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop",
    author: "Kitchen Team Mene",
    category: "Food & Culinary",
    tags: ["Steak", "Kuliner", "Crispy Chicken", "Beef Meltique"],
    status: "published",
    published_at: "2026-11-14T10:15:00.000Z",
    reading_time_minutes: 3,
    meta_title: "Panduan Menikmati Steak Lezat di Mene Ngopi",
    meta_description: "Rekomendasi hidangan steak crispy chicken dan beef sirloin lezat dengan aneka saus istimewa di Mene Ngopi.",
  },
];

export const initialPillarsHeader: PillarsHeader = {
  tag: "Kelezatan Lengkap Satu Tempat",
  title: "Coffee, Steak & Noodle",
  description: "Tak perlu bingung memilih. Di Mene, nikmati kombinasi kuliner favorit tanpa kompromi rasa.",
};

export const initialPillars: PillarItem[] = [
  {
    id: "coffee",
    badge: "Artisan Coffee",
    title: "Kopi & Minuman Segar",
    description: "Dari Kopi MENE gula aren yang gurih creamy, manual brew V60, espresso base, matcha latte, hingga aneka mocktail buah segar.",
    image_url: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
    cta_text: "Lihat Pilihan Minuman",
    cta_link: "/menu",
    icon: "coffee",
  },
  {
    id: "steak",
    badge: "Crispy & Beef Steak",
    title: "Steak Lezat Bersahabat",
    description: "Crispy Steak ayam renyah keemasan, Beef Steak empuk dengan saus mushroom gurih, hingga Big Bites platter untuk makan ramai-ramai.",
    image_url: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=800&auto=format&fit=crop",
    cta_text: "Lihat Varian Steak",
    cta_link: "/menu",
    icon: "utensils",
  },
  {
    id: "noodle",
    badge: "Noodle & Dimsum",
    title: "Bakmie & Aneka Dimsum",
    description: "Bakmie kuah kari kental yang menghangatkan, bakmie ayam panggang smokey, rice bowl taichan, serta aneka dimsum mentai lezat.",
    image_url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=800&auto=format&fit=crop",
    cta_text: "Lihat Varian Bakmie & Dimsum",
    cta_link: "/menu",
    icon: "soup",
  },
];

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
  pillars_header: initialPillarsHeader,
  pillars: initialPillars,
};

export const initialInstagramPosts: InstagramPost[] = [
  {
    id: "post-1",
    image_url: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?q=80&w=800&auto=format&fit=crop",
    caption: "Segarnya Kopi Susu MENE Gula Aren untuk mengawali harimu! Layer susu creamy dan espresso mantap.",
    likes: 342,
    comments: 28,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#KopiMene #EsKopiSusu",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "post-2",
    image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop",
    caption: "Sizzling Crispy Steak Mene dengan saus mushroom gurih & french fries renyah. Siap memanjakan lidahmu!",
    likes: 418,
    comments: 35,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#SteakMene #CrispySteak",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "post-3",
    image_url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
    caption: "Seni latte art dari barista Mene. Setiap cangkir diseduh dengan ketelitian dan passion penuh rasa.",
    likes: 289,
    comments: 19,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#LatteArt #BaristaLife",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "post-4",
    image_url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=800&auto=format&fit=crop",
    caption: "Hangat dan nikmatnya Bakmie Kuah Kari Mene. Tekstur mie kenyal dengan kuah kari kental berempah.",
    likes: 312,
    comments: 24,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#BakmieMene #NoodleLover",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "post-5",
    image_url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop",
    caption: "Sudut nyaman untuk WFC (Work From Cafe) atau santai bareng sahabat. Wi-Fi kencang & colokan di tiap meja.",
    likes: 465,
    comments: 42,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#WFCMene #CozyCafe",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "post-6",
    image_url: "https://images.unsplash.com/photo-1536935338788-846bb9981813?q=80&w=800&auto=format&fit=crop",
    caption: "Dahaga sirna dengan Manggo Berry & Summer Peach. Segarnya buah asli bikin harimu makin bersemangat!",
    likes: 376,
    comments: 31,
    post_url: "https://instagram.com/mene.ngopi",
    tag: "#FreshMocktail #MeneNgopi",
    sort_order: 6,
    is_active: true,
  },
];

