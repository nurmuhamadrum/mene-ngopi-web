import {
  initialCategories,
  initialMenuItems,
  initialArticles,
  initialCafeSettings,
} from "./initial-data";
import { Category, MenuItem, Article, CafeSettings, TableInfo } from "../types";
import { createClient, isSupabaseConfigured } from "../supabase/client";

const STORAGE_KEYS = {
  CATEGORIES: "mene_categories_v1",
  MENU_ITEMS: "mene_menu_items_v1",
  ARTICLES: "mene_articles_v1",
  SETTINGS: "mene_settings_v1",
};

// Helper for client-side local storage fallback
function getLocal<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    if (!item) {
      window.localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(item);
  } catch (err) {
    console.error(`Error reading ${key} from localStorage`, err);
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage`, err);
  }
}

// ----------------- CATEGORIES -----------------
export async function getCategories(): Promise<Category[]> {
  if (typeof window !== "undefined") {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("sort_order", { ascending: true });
        if (!error && data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase categories query fallback", e);
      }
    }
  }
  return getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
}

// ----------------- MENU ITEMS -----------------
export async function getMenuItems(): Promise<MenuItem[]> {
  if (typeof window !== "undefined") {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("menu_items")
          .select("*")
          .order("sort_order", { ascending: true });
        if (!error && data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase menu_items query fallback", e);
      }
    }
  }
  return getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
}

export async function getMenuItemBySlug(slug: string): Promise<MenuItem | undefined> {
  const items = await getMenuItems();
  return items.find((item) => item.slug === slug);
}

export async function toggleMenuItemAvailability(id: string, is_available: boolean): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase
        .from("menu_items")
        .update({ is_available })
        .eq("id", id);
    } catch (e) {
      console.warn("Supabase toggle availability error", e);
    }
  }

  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
  const updated = items.map((item) => (item.id === id ? { ...item, is_available } : item));
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

export async function saveMenuItem(item: Partial<MenuItem> & { name: string; price: number }): Promise<MenuItem> {
  let savedItem = item as MenuItem;
  const supabase = createClient();
  if (supabase) {
    try {
      if (item.id) {
        const { data, error } = await supabase
          .from("menu_items")
          .update(item)
          .eq("id", item.id)
          .select()
          .single();
        if (!error && data) savedItem = data;
      } else {
        const { data, error } = await supabase
          .from("menu_items")
          .insert([item])
          .select()
          .single();
        if (!error && data) savedItem = data;
      }
    } catch (e) {
      console.warn("Supabase save item error", e);
    }
  }

  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
  if (item.id) {
    const updated = items.map((i) => (i.id === item.id ? ({ ...i, ...item } as MenuItem) : i));
    setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
    return savedItem;
  } else {
    const newItem: MenuItem = {
      id: savedItem.id || `item-${Date.now()}`,
      category_id: item.category_id || "cat-sig",
      category_name: item.category_name || "Signature",
      name: item.name,
      slug: item.slug || item.name.toLowerCase().replace(/\s+/g, "-"),
      description: item.description || "",
      price: item.price,
      image_url: item.image_url || "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
      is_bestseller: !!item.is_bestseller,
      is_available: item.is_available !== false,
      sort_order: items.length + 1,
    };
    items.unshift(newItem);
    setLocal(STORAGE_KEYS.MENU_ITEMS, items);
    return newItem;
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("menu_items").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete error", e);
    }
  }

  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
  const updated = items.filter((i) => i.id !== id);
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

// ----------------- ARTICLES -----------------
export async function getArticles(): Promise<Article[]> {
  if (typeof window !== "undefined") {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("articles")
          .select("*")
          .order("published_at", { ascending: false });
        if (!error && data && data.length > 0) return data;
      } catch (e) {
        console.warn("Supabase articles query error", e);
      }
    }
  }
  return getLocal<Article[]>(STORAGE_KEYS.ARTICLES, initialArticles);
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const articles = await getArticles();
  return articles.find((a) => a.slug === slug);
}

export async function saveArticle(article: Partial<Article> & { title: string; content: string }): Promise<Article> {
  let saved = article as Article;
  const supabase = createClient();
  if (supabase) {
    try {
      if (article.id) {
        const { data, error } = await supabase
          .from("articles")
          .update(article)
          .eq("id", article.id)
          .select()
          .single();
        if (!error && data) saved = data;
      } else {
        const { data, error } = await supabase
          .from("articles")
          .insert([article])
          .select()
          .single();
        if (!error && data) saved = data;
      }
    } catch (e) {
      console.warn("Supabase article save error", e);
    }
  }

  const articles = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, initialArticles);
  if (article.id) {
    const updated = articles.map((a) => (a.id === article.id ? ({ ...a, ...article } as Article) : a));
    setLocal(STORAGE_KEYS.ARTICLES, updated);
    return saved;
  } else {
    const newArt: Article = {
      id: saved.id || `art-${Date.now()}`,
      title: article.title,
      slug: article.slug || article.title.toLowerCase().replace(/\s+/g, "-"),
      excerpt: article.excerpt || article.content.slice(0, 150) + "...",
      content: article.content,
      cover_image: article.cover_image || "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1200&auto=format&fit=crop",
      author: article.author || "Mene Coffee",
      category: article.category || "Coffee",
      tags: article.tags || ["Kopi", "Mene"],
      status: article.status || "published",
      published_at: new Date().toISOString(),
      reading_time_minutes: Math.ceil((article.content?.split(" ").length || 100) / 200),
      meta_title: article.meta_title || article.title,
      meta_description: article.meta_description || article.excerpt,
    };
    articles.unshift(newArt);
    setLocal(STORAGE_KEYS.ARTICLES, articles);
    return newArt;
  }
}

export async function deleteArticle(id: string): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("articles").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete article error", e);
    }
  }

  const articles = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, initialArticles);
  const updated = articles.filter((a) => a.id !== id);
  setLocal(STORAGE_KEYS.ARTICLES, updated);
  return true;
}

// ----------------- CAFE SETTINGS -----------------
export async function getCafeSettings(): Promise<CafeSettings> {
  if (typeof window !== "undefined") {
    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase.from("cafe_settings").select("*").single();
        if (!error && data) return data;
      } catch (e) {
        console.warn("Supabase settings error", e);
      }
    }
  }
  return getLocal<CafeSettings>(STORAGE_KEYS.SETTINGS, initialCafeSettings);
}

export async function saveCafeSettings(settings: CafeSettings): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("cafe_settings").upsert(settings);
    } catch (e) {
      console.warn("Supabase upsert settings error", e);
    }
  }

  setLocal(STORAGE_KEYS.SETTINGS, settings);
  return true;
}
