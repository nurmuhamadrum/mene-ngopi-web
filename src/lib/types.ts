export type CategoryType = "beverage" | "food" | "dessert" | "additional" | "pastry";

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
  sort_order: number;
  icon?: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  category_name?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  price_hot?: number;
  price_ice?: number;
  has_temperature_options?: boolean;
  image_url: string;
  is_bestseller: boolean;
  is_available: boolean;
  is_recommended?: boolean;
  is_new?: boolean;
  tags?: string[];
  sort_order: number;
}

export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  temperature?: "Hot" | "Ice";
  notes?: string;
  addons?: { name: string; price: number }[];
  subtotal: number;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author: string;
  category: string;
  tags: string[];
  status: "draft" | "published";
  published_at: string;
  reading_time_minutes: number;
  meta_title?: string;
  meta_description?: string;
}

export interface TableInfo {
  id: string;
  table_number: string;
  location?: string;
  qr_code_url?: string;
}

export interface CafeSettings {
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  postal_code: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  tiktok: string;
  gmaps_embed_url: string;
  gmaps_link: string;
  opening_hours: {
    weekdays: string;
    weekends: string;
  };
  announcement?: string;
  hero_image?: string;
  is_open_today?: boolean;
  status_badge_text?: string;
  status_badge_subtext?: string;
  pillars_header?: PillarsHeader;
  pillars?: PillarItem[];
}

export interface PillarItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  image_url: string;
  cta_text: string;
  cta_link: string;
  icon?: "coffee" | "utensils" | "soup" | string;
}

export interface PillarsHeader {
  tag: string;
  title: string;
  description: string;
}

export interface Feedback {
  id: string;
  name: string;
  contact?: string;
  category: string;
  rating: number;
  message: string;
  created_at: string;
}

export interface VisitorLog {
  id: string;
  path: string;
  referrer: string;
  source: string; // 'qr_table', 'instagram', 'tiktok', 'google', 'direct', 'other'
  table_number?: string | null;
  device_type: "mobile" | "tablet" | "desktop";
  browser?: string;
  os?: string;
  screen_resolution?: string;
  session_id: string;
  created_at: string;
}

export interface AnalyticsSummary {
  totalPageviews: number;
  uniqueVisitors: number;
  todayPageviews: number;
  todayUniqueVisitors: number;
  qrScansTotal: number;
  todayQrScans: number;
  topPages: { path: string; count: number }[];
  sourceDistribution: { source: string; label: string; count: number; percentage: number }[];
  deviceDistribution: { device: string; count: number; percentage: number }[];
  dailyViews: { date: string; label: string; views: number; visitors: number }[];
  recentVisits: VisitorLog[];
}

export interface InstagramPost {
  id: string;
  image_url: string;
  caption: string;
  likes: number;
  comments: number;
  post_url?: string;
  tag?: string;
  sort_order?: number;
  is_active?: boolean;
  created_at?: string;
}


