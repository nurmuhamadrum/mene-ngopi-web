import {
  initialCategories,
  initialMenuItems,
  initialArticles,
  initialCafeSettings,
  initialInstagramPosts,
} from "./initial-data";
import { Category, MenuItem, Article, CafeSettings, TableInfo, Feedback, VisitorLog, InstagramPost } from "../types";
import { createClient, isSupabaseConfigured } from "../supabase/client";
import {
  DEFAULT_MENU_IMAGE,
  DEFAULT_ARTICLE_IMAGE,
  deleteImageFromStorage,
} from "../image-upload";

const STORAGE_KEYS = {
  CATEGORIES: "mene_categories_v1",
  MENU_ITEMS: "mene_menu_items_v1",
  ARTICLES: "mene_articles_v1",
  SETTINGS: "mene_settings_v1",
  FEEDBACKS: "mene_feedbacks_v1",
  ANALYTICS: "mene_analytics_visits_v1",
  INSTAGRAM_POSTS: "mene_instagram_posts_v1",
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
    const parsed = JSON.parse(item);
    // If local storage has an empty array but default has initial seed data, fallback to default
    if (Array.isArray(defaultValue) && Array.isArray(parsed) && parsed.length === 0 && defaultValue.length > 0) {
      window.localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return parsed;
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
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });

      if (!error && data && data.length > 0) {
        // Normalisasi & perbaikan otomatis jika ada sort_order yang ter-overwrite bug sebelumnya
        const initialOrderMap = new Map(initialCategories.map((c) => [c.id, c]));
        let hasFixed = false;
        const normalized = data.map((cat) => {
          const init = initialOrderMap.get(cat.id);
          // Jika kategori bawaan bernilai sort_order 1 padahal bawaannya bukan 1, pulihkan
          if (init && init.sort_order !== 1 && cat.sort_order === 1) {
            hasFixed = true;
            return {
              ...cat,
              sort_order: init.sort_order,
              type: cat.type === "beverage" && init.type !== "beverage" ? init.type : cat.type,
            };
          }
          return cat;
        });

        normalized.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

        if (hasFixed) {
          const updates = normalized.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            type: c.type || "beverage",
            sort_order: c.sort_order ?? 0,
          }));
          supabase.from("categories").upsert(updates, { onConflict: "id" }).then();
        }

        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.CATEGORIES, normalized);
        return normalized;
      }
      if (error) {
        console.warn("Supabase categories error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase categories query exception:", e);
    }
  }

  const local = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
  const initialOrderMap = new Map(initialCategories.map((c) => [c.id, c]));
  const healedLocal = local.map((cat) => {
    const init = initialOrderMap.get(cat.id);
    if (init && init.sort_order !== 1 && cat.sort_order === 1) {
      return {
        ...cat,
        sort_order: init.sort_order,
        type: cat.type === "beverage" && init.type !== "beverage" ? init.type : cat.type,
      };
    }
    return cat;
  });
  healedLocal.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  if (typeof window !== "undefined") setLocal(STORAGE_KEYS.CATEGORIES, healedLocal);
  return healedLocal;
}

export async function saveCategory(
  category: Partial<Category> & { name: string }
): Promise<Category> {
  const categories = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
  const catId =
    category.id && category.id.trim() !== ""
      ? category.id
      : `cat-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;

  const name = category.name.trim();
  const slug =
    category.slug?.trim() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    `cat-${Date.now()}`;

  const payload: Category = {
    id: catId,
    name,
    slug,
    type: category.type || "beverage",
    sort_order: category.sort_order ?? (categories.length + 1),
    icon: category.icon,
  };

  const supabase = createClient();
  if (supabase) {
    try {
      const dbPayload = {
        id: payload.id,
        name: payload.name,
        slug: payload.slug,
        type: payload.type,
        sort_order: payload.sort_order,
      };

      const { error } = await supabase
        .from("categories")
        .upsert([dbPayload], { onConflict: "id" });

      if (error) {
        console.error("Supabase category upsert error:", error.message);
        throw new Error(error.message || "Gagal menyimpan kategori ke Supabase");
      }

      // Jika kategori diedit dan namanya berubah, perbarui category_name di menu_items
      if (category.id) {
        await supabase
          .from("menu_items")
          .update({ category_name: name })
          .eq("category_id", catId);
      }
    } catch (e: any) {
      console.error("Supabase saveCategory error:", e);
      throw e;
    }
  }

  // Perbarui local categories
  let updatedCategories: Category[];
  const existingIdx = categories.findIndex((c) => c.id === catId);
  if (existingIdx >= 0) {
    updatedCategories = categories.map((c) => (c.id === catId ? payload : c));
  } else {
    updatedCategories = [...categories, payload];
  }
  updatedCategories.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  setLocal(STORAGE_KEYS.CATEGORIES, updatedCategories);

  // Perbarui local menu_items jika category_name berubah
  if (category.id) {
    const currentMenus = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
    const updatedMenus = currentMenus.map((m) =>
      m.category_id === catId ? { ...m, category_name: name } : m
    );
    setLocal(STORAGE_KEYS.MENU_ITEMS, updatedMenus);
  }

  return payload;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const categories = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
  const supabase = createClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) {
        console.error("Supabase deleteCategory error:", error.message);
        throw new Error(error.message || "Gagal menghapus kategori dari Supabase");
      }
    } catch (e: any) {
      console.error("Supabase deleteCategory error:", e);
      throw e;
    }
  }

  const updatedCategories = categories.filter((c) => c.id !== id);
  setLocal(STORAGE_KEYS.CATEGORIES, updatedCategories);

  // Update local menu_items jika kategori dihapus
  const currentMenus = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const updatedMenus = currentMenus.map((m) =>
    m.category_id === id ? { ...m, category_id: "", category_name: "Uncategorized" } : m
  );
  setLocal(STORAGE_KEYS.MENU_ITEMS, updatedMenus);

  return true;
}

export async function syncCategoriesToSupabase(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  const supabase = createClient();
  if (!supabase) {
    return {
      success: false,
      count: 0,
      error: "Koneksi Supabase belum terkonfigurasi di file .env",
    };
  }

  const categories = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
  try {
    const sanitizedCategories = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      type: c.type || "beverage",
      sort_order: c.sort_order ?? 0,
    }));

    const { data, error } = await supabase
      .from("categories")
      .upsert(sanitizedCategories, { onConflict: "id" })
      .select();

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    if (data && data.length > 0) {
      setLocal(STORAGE_KEYS.CATEGORIES, data);
      return { success: true, count: data.length };
    }
    return { success: true, count: categories.length };
  } catch (e: any) {
    return {
      success: false,
      count: 0,
      error: e?.message || "Gagal sinkronisasi kategori ke Supabase",
    };
  }
}

// ----------------- MENU ITEMS -----------------
export async function getMenuItems(): Promise<MenuItem[]> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data) {
        const formatted = (data as MenuItem[]).map((item) => ({
          ...item,
          is_new: Boolean(item.is_new || (Array.isArray(item.tags) && item.tags.includes("new"))),
        }));
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.MENU_ITEMS, formatted);
        return formatted;
      }
      if (error) {
        console.warn("Supabase menu_items error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase menu_items query exception:", e);
    }
  }
  const local = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  return local.map((item) => ({
    ...item,
    is_new: Boolean(item.is_new || (Array.isArray(item.tags) && item.tags.includes("new"))),
  }));
}

export async function getMenuItemBySlug(slug: string): Promise<MenuItem | undefined> {
  const items = await getMenuItems();
  return items.find((item) => item.slug === slug);
}

export async function toggleMenuItemAvailability(id: string, is_available: boolean): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available })
        .eq("id", id);
      if (error) {
        console.error("Supabase toggle availability error:", error.message);
        throw new Error(error.message);
      }
    } catch (e: any) {
      console.error("Supabase toggleMenuItemAvailability exception:", e);
      throw e;
    }
  }

  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const updated = items.map((item) => (item.id === id ? { ...item, is_available } : item));
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

export async function toggleMenuItemRecommended(id: string, is_recommended: boolean): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_recommended })
        .eq("id", id);
      if (error) {
        console.error("Supabase toggle recommended error:", error.message);
        throw new Error(error.message);
      }
    } catch (e: any) {
      console.error("Supabase toggleMenuItemRecommended exception:", e);
      throw e;
    }
  }

  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const updated = items.map((item) => (item.id === id ? { ...item, is_recommended } : item));
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

export async function toggleMenuItemNew(id: string, is_new: boolean): Promise<boolean> {
  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const targetItem = items.find((i) => i.id === id);
  const currentTags = Array.isArray(targetItem?.tags) ? targetItem.tags : [];
  const updatedTags = is_new
    ? Array.from(new Set([...currentTags, "new"]))
    : currentTags.filter((t) => t !== "new");

  const supabase = createClient();
  if (supabase) {
    try {
      // 1. Coba update kolom is_new dan tags secara bersamaan
      const { error } = await supabase
        .from("menu_items")
        .update({ is_new, tags: updatedTags })
        .eq("id", id);

      // 2. Jika kolom is_new belum ada di schema cache Supabase, fallback update ke kolom tags saja!
      if (error && error.message?.includes("is_new")) {
        console.warn("Kolom is_new belum ada di database Supabase, menyimpan flagging new ke kolom tags...");
        const { error: tagError } = await supabase
          .from("menu_items")
          .update({ tags: updatedTags })
          .eq("id", id);
        if (tagError) {
          console.error("Supabase toggle tag error:", tagError.message);
          throw new Error(tagError.message);
        }
      } else if (error) {
        console.error("Supabase toggle is_new error:", error.message);
        throw new Error(error.message);
      }
    } catch (e: any) {
      console.error("Supabase toggleMenuItemNew exception:", e);
      throw e;
    }
  }

  const updated = items.map((item) =>
    item.id === id ? { ...item, is_new, tags: updatedTags } : item
  );
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

export async function saveMenuItem(
  item: Partial<MenuItem> & { name: string; price: number }
): Promise<MenuItem> {
  const itemId =
    item.id && item.id.trim() !== ""
      ? item.id
      : `item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  const name = item.name.trim();
  const slug =
    item.slug?.trim() ||
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "menu"}-${Math.random().toString(36).substring(2, 6)}`;

  const currentItems = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const defaultSortOrder = currentItems.length + 1;

  const currentTags = Array.isArray(item.tags) ? [...item.tags] : [];
  const updatedTags = item.is_new
    ? Array.from(new Set([...currentTags, "new"]))
    : currentTags.filter((t) => t !== "new");

  const itemPayload: MenuItem = {
    id: itemId,
    category_id: item.category_id || "cat-sig",
    category_name: item.category_name || "Signature",
    name,
    slug,
    description: item.description?.trim() || "",
    price: Number(item.price) || 0,
    price_hot:
      item.has_temperature_options &&
      item.price_hot !== undefined &&
      item.price_hot !== null &&
      !isNaN(Number(item.price_hot))
        ? Number(item.price_hot)
        : item.has_temperature_options
        ? Number(item.price) || 0
        : undefined,
    price_ice:
      item.has_temperature_options &&
      item.price_ice !== undefined &&
      item.price_ice !== null &&
      !isNaN(Number(item.price_ice))
        ? Number(item.price_ice)
        : item.has_temperature_options
        ? Number(item.price) || 0
        : undefined,
    has_temperature_options: !!item.has_temperature_options,
    image_url: item.image_url || DEFAULT_MENU_IMAGE,
    is_bestseller: !!item.is_bestseller,
    is_available: item.is_available !== false,
    is_recommended: !!item.is_recommended,
    is_new: !!item.is_new,
    tags: updatedTags,
    sort_order: item.sort_order ?? defaultSortOrder,
  };

  let savedItem = itemPayload;
  const supabase = createClient();
  if (supabase) {
    try {
      // 1. Pastikan kategori ada di tabel categories agar foreign key constraint tidak gagal
      // PENTING: Hanya insert jika kategori belum ada sama sekali di tabel categories Supabase,
      // jangan pernah upsert/timpa kategori yang sudah ada karena akan merusak sort_order dan type!
      if (itemPayload.category_id) {
        const { data: existingDbCat } = await supabase
          .from("categories")
          .select("id")
          .eq("id", itemPayload.category_id)
          .maybeSingle();

        if (!existingDbCat) {
          const allCategories = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
          const foundCat = allCategories.find((c) => c.id === itemPayload.category_id);
          const sortOrder = foundCat?.sort_order ?? (allCategories.length + 1);
          await supabase.from("categories").insert({
            id: itemPayload.category_id,
            name: foundCat?.name || itemPayload.category_name || "Signature",
            slug: foundCat?.slug || (itemPayload.category_name || "signature").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            type: foundCat?.type || "beverage",
            sort_order: sortOrder,
          });
        }
      }

      // 2. Simpan menu item ke Supabase menggunakan upsert
      let { data, error } = await supabase
        .from("menu_items")
        .upsert([itemPayload], { onConflict: "id" })
        .select()
        .single();

      // Graceful fallback jika kolom is_new belum ada di schema cache Supabase (simpan via kolom tags)
      if (error && error.message?.includes("is_new")) {
        console.warn("Column is_new belum tersedia di Supabase schema cache, fallback menyimpan dengan tags...");
        const { is_new, ...itemWithoutNew } = itemPayload;
        const retry = await supabase
          .from("menu_items")
          .upsert([itemWithoutNew], { onConflict: "id" })
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        savedItem = {
          ...itemPayload,
          ...data,
          is_new: Boolean(
            data.is_new !== undefined ? data.is_new : itemPayload.is_new || (Array.isArray(data.tags) && data.tags.includes("new"))
          ),
        } as MenuItem;
      } else if (error) {
        console.error("Supabase upsert menu item error:", error.message, error.details);
        throw new Error(error.message || "Gagal menyimpan menu ke Supabase");
      }
    } catch (e: any) {
      console.error("Supabase saveMenuItem exception:", e);
      throw e;
    }
  }

  // Update local storage
  if (item.id) {
    const existing = currentItems.find((i) => i.id === item.id);
    if (existing?.image_url && item.image_url && existing.image_url !== item.image_url) {
      deleteImageFromStorage(existing.image_url);
    }
    const updated = currentItems.map((i) => (i.id === item.id ? savedItem : i));
    setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  } else {
    currentItems.unshift(savedItem);
    setLocal(STORAGE_KEYS.MENU_ITEMS, currentItems);
  }

  return savedItem;
}

export async function syncMenuItemsToSupabase(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  const supabase = createClient();
  if (!supabase) {
    return {
      success: false,
      count: 0,
      error: "Koneksi Supabase belum terkonfigurasi di file .env",
    };
  }

  const itemsToSync = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, initialMenuItems);
  const categoriesToSync = getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories);

  try {
    // 1. Sync categories first
    if (categoriesToSync.length > 0) {
      const sanitizedCats = categoriesToSync.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        type: c.type || "beverage",
        sort_order: c.sort_order ?? 0,
      }));
      await supabase.from("categories").upsert(sanitizedCats, { onConflict: "id" });
    }

    // 2. Sync menu items
    if (itemsToSync.length > 0) {
      const formatted = itemsToSync.map((item, idx) => {
        const itemTags = Array.isArray(item.tags) ? [...item.tags] : [];
        const tagsWithNew = item.is_new
          ? Array.from(new Set([...itemTags, "new"]))
          : itemTags.filter((t) => t !== "new");

        return {
          ...item,
          id: item.id || `item-${Date.now()}-${idx}`,
          slug: item.slug || `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx}`,
          sort_order: item.sort_order ?? idx + 1,
          is_available: item.is_available !== false,
          is_new: !!item.is_new,
          tags: tagsWithNew,
        };
      });

      let { data, error } = await supabase
        .from("menu_items")
        .upsert(formatted, { onConflict: "id" })
        .select();

      if (error && error.message?.includes("is_new")) {
        const withoutNew = formatted.map(({ is_new, ...rest }) => rest);
        const retryRes = await supabase
          .from("menu_items")
          .upsert(withoutNew, { onConflict: "id" })
          .select();
        data = retryRes.data;
        error = retryRes.error;
      }

      if (error) {
        return { success: false, count: 0, error: error.message };
      }

      if (data && data.length > 0) {
        const normalizedData = (data as MenuItem[]).map((item) => ({
          ...item,
          is_new: Boolean(item.is_new || (Array.isArray(item.tags) && item.tags.includes("new"))),
        }));
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.MENU_ITEMS, normalizedData);
        return { success: true, count: normalizedData.length };
      }
    }
    return { success: true, count: itemsToSync.length };
  } catch (e: any) {
    return {
      success: false,
      count: 0,
      error: e?.message || "Terjadi kesalahan saat sinkronisasi menu",
    };
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const items = getLocal<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, []);
  const targetItem = items.find((i) => i.id === id);

  // Jika item memiliki foto kustom di Supabase Storage, hapus filenya
  if (targetItem?.image_url) {
    await deleteImageFromStorage(targetItem.image_url);
  }

  const supabase = createClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) {
        console.error("Supabase delete error:", error.message);
        throw new Error(error.message);
      }
    } catch (e: any) {
      console.error("Supabase deleteMenuItem error:", e);
      throw e;
    }
  }

  const updated = items.filter((i) => i.id !== id);
  setLocal(STORAGE_KEYS.MENU_ITEMS, updated);
  return true;
}

// ----------------- ARTICLES -----------------
export async function getArticles(): Promise<Article[]> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .order("published_at", { ascending: false });

      if (!error && data && data.length > 0) {
        const sanitized: Article[] = data.map((art: any) => ({
          ...art,
          status: art.status || "published",
          tags: Array.isArray(art.tags)
            ? art.tags
            : typeof art.tags === "string"
            ? JSON.parse(art.tags || "[]")
            : ["Kopi", "Mene"],
          cover_image: art.cover_image || DEFAULT_ARTICLE_IMAGE,
          author: art.author || "Barista Mene",
          category: art.category || "Coffee Guide",
        }));
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.ARTICLES, sanitized);
        return sanitized;
      }
      if (error) {
        console.warn("Supabase articles error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase articles query error", e);
    }
  }
  return getLocal<Article[]>(STORAGE_KEYS.ARTICLES, initialArticles);
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        return {
          ...data,
          status: data.status || "published",
          tags: Array.isArray(data.tags)
            ? data.tags
            : typeof data.tags === "string"
            ? JSON.parse(data.tags || "[]")
            : ["Kopi", "Mene"],
          cover_image: data.cover_image || DEFAULT_ARTICLE_IMAGE,
          author: data.author || "Barista Mene",
          category: data.category || "Coffee Guide",
        } as Article;
      }
    } catch (e) {
      console.warn("Supabase getArticleBySlug error", e);
    }
  }

  const articles = await getArticles();
  return articles.find((a) => a.slug === slug);
}

export async function saveArticle(
  article: Partial<Article> & { title: string; content: string }
): Promise<Article> {
  const articleId =
    article.id && article.id.trim() !== "" ? article.id : `art-${Date.now()}`;
  const title = article.title.trim();
  const slug =
    article.slug?.trim() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const excerpt = article.excerpt?.trim() || article.content.slice(0, 150) + "...";
  const wordCount = (article.content || "").split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const articlePayload: Article = {
    id: articleId,
    title,
    slug,
    excerpt,
    content: article.content,
    cover_image: article.cover_image || DEFAULT_ARTICLE_IMAGE,
    author: article.author?.trim() || "Barista Mene",
    category: article.category?.trim() || "Coffee Guide",
    tags:
      Array.isArray(article.tags) && article.tags.length > 0
        ? article.tags
        : ["Kopi", "Mene"],
    status: article.status || "published",
    reading_time_minutes: article.reading_time_minutes || readingTime,
    meta_title: article.meta_title?.trim() || title,
    meta_description: article.meta_description?.trim() || excerpt,
    published_at: article.published_at || new Date().toISOString(),
  };

  let saved = articlePayload;
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("articles")
        .upsert([articlePayload], { onConflict: "id" })
        .select()
        .single();

      if (!error && data) {
        saved = {
          ...data,
          status: data.status || "published",
          tags: Array.isArray(data.tags) ? data.tags : articlePayload.tags,
        };
      } else if (error) {
        console.warn("Supabase upsert article error:", error.message);
      }
    } catch (e) {
      console.warn("Supabase article save error", e);
    }
  }

  const articles = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, []);
  if (article.id) {
    const existing = articles.find((a) => a.id === article.id);
    if (existing?.cover_image && article.cover_image && existing.cover_image !== article.cover_image) {
      deleteImageFromStorage(existing.cover_image);
    }
    const updated = articles.map((a) => (a.id === article.id ? saved : a));
    setLocal(STORAGE_KEYS.ARTICLES, updated);
  } else {
    articles.unshift(saved);
    setLocal(STORAGE_KEYS.ARTICLES, articles);
  }

  return saved;
}

export async function syncArticlesToSupabase(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  const supabase = createClient();
  if (!supabase) {
    return {
      success: false,
      count: 0,
      error: "Koneksi Supabase belum terkonfigurasi di file .env",
    };
  }

  const articlesToSync = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, initialArticles);
  try {
    const formatted = articlesToSync.map((art) => ({
      ...art,
      status: art.status || "published",
      tags: Array.isArray(art.tags) ? art.tags : ["Kopi", "Mene"],
      published_at: art.published_at || new Date().toISOString(),
    }));

    const { data, error } = await supabase
      .from("articles")
      .upsert(formatted, { onConflict: "id" })
      .select();

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    if (data && data.length > 0) {
      if (typeof window !== "undefined") setLocal(STORAGE_KEYS.ARTICLES, data);
      return { success: true, count: data.length };
    }
    return { success: true, count: articlesToSync.length };
  } catch (e: any) {
    return {
      success: false,
      count: 0,
      error: e?.message || "Terjadi kesalahan saat sinkronisasi",
    };
  }
}

export async function deleteArticle(id: string): Promise<boolean> {
  const articles = getLocal<Article[]>(STORAGE_KEYS.ARTICLES, []);
  const targetArticle = articles.find((a) => a.id === id);

  // Jika artikel memiliki foto cover kustom di Supabase Storage, hapus filenya
  if (targetArticle?.cover_image) {
    await deleteImageFromStorage(targetArticle.cover_image);
  }

  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("articles").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete article error", e);
    }
  }

  const updated = articles.filter((a) => a.id !== id);
  setLocal(STORAGE_KEYS.ARTICLES, updated);
  return true;
}

function ensureHttps(url?: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

// ----------------- CAFE SETTINGS -----------------
export async function getCafeSettings(): Promise<CafeSettings> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cafe_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle();

      if (!error && data) {
        const merged: CafeSettings = {
          ...initialCafeSettings,
          ...data,
          hero_image: data.hero_image || initialCafeSettings.hero_image,
          gmaps_link: ensureHttps(data.gmaps_link || initialCafeSettings.gmaps_link),
          instagram: ensureHttps(data.instagram || initialCafeSettings.instagram),
          is_open_today: data.is_open_today !== undefined ? data.is_open_today : true,
          status_badge_text: data.status_badge_text || "Buka Hari Ini",
          status_badge_subtext: data.status_badge_subtext || "10:00 - 23:00 WIB",
          pillars_header: data.pillars_header || initialCafeSettings.pillars_header,
          pillars:
            Array.isArray(data.pillars) && data.pillars.length > 0
              ? data.pillars
              : initialCafeSettings.pillars,
        };
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.SETTINGS, merged);
        return merged;
      }
      if (error) {
        console.warn("Supabase cafe_settings error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase settings exception:", e);
    }
  }
  const local = getLocal<CafeSettings>(STORAGE_KEYS.SETTINGS, initialCafeSettings);
  return {
    ...initialCafeSettings,
    ...local,
    hero_image: local.hero_image || initialCafeSettings.hero_image,
    gmaps_link: ensureHttps(local.gmaps_link || initialCafeSettings.gmaps_link),
    instagram: ensureHttps(local.instagram || initialCafeSettings.instagram),
    pillars_header: local.pillars_header || initialCafeSettings.pillars_header,
    pillars:
      Array.isArray(local.pillars) && local.pillars.length > 0
        ? local.pillars
        : initialCafeSettings.pillars,
  };
}

export async function saveCafeSettings(settings: CafeSettings): Promise<boolean> {
  const sanitizedSettings: CafeSettings = {
    ...settings,
    gmaps_link: ensureHttps(settings.gmaps_link),
    instagram: ensureHttps(settings.instagram),
    tiktok: ensureHttps(settings.tiktok),
  };

  const prevSettings = getLocal<CafeSettings>(STORAGE_KEYS.SETTINGS, initialCafeSettings);
  if (
    prevSettings.hero_image &&
    sanitizedSettings.hero_image &&
    prevSettings.hero_image !== sanitizedSettings.hero_image
  ) {
    deleteImageFromStorage(prevSettings.hero_image);
  }

  const supabase = createClient();
  if (supabase) {
    try {
      const payload = {
        ...sanitizedSettings,
        id: "default",
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("cafe_settings").upsert(payload, { onConflict: "id" });

      // If column is missing in Supabase (PGRST204), try saving standard columns
      if (error) {
        console.warn("Supabase upsert settings error:", error);
        if (error.code === "PGRST204") {
          const {
            is_open_today,
            status_badge_text,
            status_badge_subtext,
            hero_image,
            pillars,
            pillars_header,
            ...fallbackPayload
          } = payload;
          await supabase.from("cafe_settings").upsert(fallbackPayload, { onConflict: "id" });
        }
      }
    } catch (e) {
      console.warn("Supabase upsert settings exception", e);
    }
  }

  setLocal(STORAGE_KEYS.SETTINGS, sanitizedSettings);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mene_settings_updated", { detail: sanitizedSettings }));
  }
  return true;
}

export async function toggleStoreOpenStatus(is_open: boolean): Promise<boolean> {
  const settings = await getCafeSettings();
  const updated: CafeSettings = {
    ...settings,
    is_open_today: is_open,
    status_badge_text: is_open ? "Buka Hari Ini" : "Tutup Sementara",
    status_badge_subtext: is_open ? "10:00 - 23:00 WIB" : "Akan buka kembali besok",
  };
  return saveCafeSettings(updated);
}

// ----------------- FEEDBACK / KRITIK & SARAN -----------------
export async function getFeedbacks(): Promise<Feedback[]> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("feedbacks")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.FEEDBACKS, data);
        return data;
      }
      if (error) {
        console.warn("Supabase feedbacks error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase feedbacks query error", e);
    }
  }
  return getLocal<Feedback[]>(STORAGE_KEYS.FEEDBACKS, []);
}

export async function saveFeedback(fb: {
  name: string;
  contact?: string;
  category: string;
  rating: number;
  message: string;
}): Promise<Feedback> {
  const newFeedback: Feedback = {
    id: `fb-${Date.now()}`,
    name: fb.name.trim() || "Anonim",
    contact: fb.contact?.trim() || undefined,
    category: fb.category,
    rating: fb.rating,
    message: fb.message.trim(),
    created_at: new Date().toISOString(),
  };

  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("feedbacks")
        .insert([newFeedback])
        .select()
        .single();
      if (!error && data) return data;
    } catch (e) {
      console.warn("Supabase insert feedback error", e);
    }
  }

  const list = getLocal<Feedback[]>(STORAGE_KEYS.FEEDBACKS, []);
  list.unshift(newFeedback);
  setLocal(STORAGE_KEYS.FEEDBACKS, list);
  return newFeedback;
}

export async function deleteFeedback(id: string): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("feedbacks").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete feedback error", e);
    }
  }

  const list = getLocal<Feedback[]>(STORAGE_KEYS.FEEDBACKS, []);
  const updated = list.filter((f) => f.id !== id);
  setLocal(STORAGE_KEYS.FEEDBACKS, updated);
  return true;
}

// ----------------- VISITOR ANALYTICS -----------------
export async function recordVisitorLog(visit: Omit<VisitorLog, "id" | "created_at">): Promise<void> {
  const newLog: VisitorLog = {
    id: `vis-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    ...visit,
    created_at: new Date().toISOString(),
  };

  const supabase = createClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("analytics_visits").insert([
        {
          path: newLog.path,
          referrer: newLog.referrer,
          source: newLog.source,
          table_number: newLog.table_number || null,
          device_type: newLog.device_type,
          browser: newLog.browser,
          os: newLog.os,
          screen_resolution: newLog.screen_resolution,
          session_id: newLog.session_id,
        },
      ]);
      if (!error) return;
    } catch (e) {
      // Fail-safe: fallback to local cache
      console.warn("Supabase record analytics error:", e);
    }
  }

  // Fallback to local storage (keep latest 300 records)
  try {
    const list = getLocal<VisitorLog[]>(STORAGE_KEYS.ANALYTICS, []);
    list.unshift(newLog);
    if (list.length > 300) list.length = 300;
    setLocal(STORAGE_KEYS.ANALYTICS, list);
  } catch (err) {
    console.error("Local analytics save error:", err);
  }
}

export async function getVisitorLogs(limit: number = 1000): Promise<VisitorLog[]> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("analytics_visits")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (!error && data && data.length > 0) return data as VisitorLog[];
    } catch (e) {
      console.warn("Supabase fetch analytics error:", e);
    }
  }

  return getLocal<VisitorLog[]>(STORAGE_KEYS.ANALYTICS, []);
}

export async function clearLocalVisitorLogs(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEYS.ANALYTICS);
  }
}

// ----------------- INSTAGRAM GALLERY -----------------
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  const supabase = createClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("instagram_posts")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        if (typeof window !== "undefined") setLocal(STORAGE_KEYS.INSTAGRAM_POSTS, data);
        return data as InstagramPost[];
      }
      if (error) {
        console.warn("Supabase instagram_posts error, fallback to local:", error.message);
      }
    } catch (e) {
      console.warn("Supabase instagram_posts query error:", e);
    }
  }

  return getLocal<InstagramPost[]>(STORAGE_KEYS.INSTAGRAM_POSTS, initialInstagramPosts);
}

export async function saveInstagramPost(
  post: Partial<InstagramPost> & { image_url: string; caption: string }
): Promise<InstagramPost> {
  let saved = post as InstagramPost;
  const supabase = createClient();
  if (supabase) {
    try {
      if (post.id) {
        const { data, error } = await supabase
          .from("instagram_posts")
          .update(post)
          .eq("id", post.id)
          .select()
          .single();
        if (!error && data) saved = data;
      } else {
        const { data, error } = await supabase
          .from("instagram_posts")
          .insert([post])
          .select()
          .single();
        if (!error && data) saved = data;
      }
    } catch (e) {
      console.warn("Supabase save instagram post error:", e);
    }
  }

  const posts = getLocal<InstagramPost[]>(STORAGE_KEYS.INSTAGRAM_POSTS, initialInstagramPosts);
  if (post.id) {
    const updated = posts.map((p) => (p.id === post.id ? { ...p, ...saved } : p));
    setLocal(STORAGE_KEYS.INSTAGRAM_POSTS, updated);
  } else {
    const newPost: InstagramPost = {
      ...saved,
      id: saved.id || `post-${Date.now()}`,
      created_at: saved.created_at || new Date().toISOString(),
      sort_order: post.sort_order ?? (posts.length + 1),
      is_active: post.is_active ?? true,
      likes: post.likes ?? 0,
      comments: post.comments ?? 0,
    };
    posts.unshift(newPost);
    setLocal(STORAGE_KEYS.INSTAGRAM_POSTS, posts);
    saved = newPost;
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mene_instagram_updated", { detail: saved }));
  }

  return saved;
}

export async function deleteInstagramPost(id: string): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("instagram_posts").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete instagram post error:", e);
    }
  }

  const posts = getLocal<InstagramPost[]>(STORAGE_KEYS.INSTAGRAM_POSTS, initialInstagramPosts);
  const target = posts.find((p) => p.id === id);
  if (target?.image_url) {
    deleteImageFromStorage(target.image_url);
  }

  const updated = posts.filter((p) => p.id !== id);
  setLocal(STORAGE_KEYS.INSTAGRAM_POSTS, updated);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mene_instagram_updated"));
  }

  return true;
}

export async function toggleInstagramPostActive(id: string, is_active: boolean): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    try {
      await supabase.from("instagram_posts").update({ is_active }).eq("id", id);
    } catch (e) {
      console.warn("Supabase toggle instagram post active error:", e);
    }
  }

  const posts = getLocal<InstagramPost[]>(STORAGE_KEYS.INSTAGRAM_POSTS, initialInstagramPosts);
  const updated = posts.map((p) => (p.id === id ? { ...p, is_active } : p));
  setLocal(STORAGE_KEYS.INSTAGRAM_POSTS, updated);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mene_instagram_updated"));
  }

  return true;
}
