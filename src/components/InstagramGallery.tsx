"use client";

import { useEffect, useState } from "react";
import BlurImage from "@/components/BlurImage";
import { Instagram, ArrowUpRight, Heart, MessageCircle } from "lucide-react";
import { getCafeSettings, getInstagramPosts } from "@/lib/data/store";
import { InstagramPost } from "@/lib/types";

export default function InstagramGallery() {
  const [profileUrl, setProfileUrl] = useState("https://instagram.com/mene.ngopi");
  const [accountHandle, setAccountHandle] = useState("@mene.ngopi");
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [d, postList] = await Promise.all([
          getCafeSettings(),
          getInstagramPosts(),
        ]);

        if (d?.instagram) {
          setProfileUrl(d.instagram);
          const parts = d.instagram.replace(/\/+$/, "").split("/");
          const handle = parts[parts.length - 1];
          if (handle) setAccountHandle(handle.startsWith("@") ? handle : `@${handle}`);
        }

        // Only display active, non-stock photos
        const activePosts = postList.filter(
          (p) => p.is_active !== false && !p.image_url?.includes("images.unsplash.com")
        );
        setPosts(activePosts);
      } finally {
        setLoading(false);
      }
    }
    load();

    const handleSettingsUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail?.instagram) {
        const url = customEvent.detail.instagram;
        setProfileUrl(url);
        const parts = url.replace(/\/+$/, "").split("/");
        const handle = parts[parts.length - 1];
        if (handle) setAccountHandle(handle.startsWith("@") ? handle : `@${handle}`);
      } else {
        load();
      }
    };

    const handleInstagramUpdate = () => {
      getInstagramPosts().then((postList) => {
        setPosts(
          postList.filter(
            (p) => p.is_active !== false && !p.image_url?.includes("images.unsplash.com")
          )
        );
      });
    };

    window.addEventListener("mene_settings_updated", handleSettingsUpdate);
    window.addEventListener("mene_instagram_updated", handleInstagramUpdate);
    return () => {
      window.removeEventListener("mene_settings_updated", handleSettingsUpdate);
      window.removeEventListener("mene_instagram_updated", handleInstagramUpdate);
    };
  }, []);

  return (
    <section className="py-6 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Editorial Header (No Announcement Pill, No Gradient Text) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
              Instagram
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 font-display tracking-tight">
              Cerita &amp; keseharian di{" "}
              <span className="text-mene-orange">{accountHandle}</span>
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Sajian kopi, steak, bakmie, pastry hangat dari Mene Bakehouse, dan suasana terbaru dari outlet kami.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-mene-dark hover:bg-mene-orange text-white font-medium text-sm transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>Ikuti {accountHandle}</span>
              <ArrowUpRight className="w-4 h-4 opacity-80" />
            </a>
          </div>
        </div>

        {/* Real Uploaded Gallery Grid */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {posts.map((post) => (
              <a
                key={post.id}
                href={post.post_url || profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/90 transition-colors hover:border-zinc-400"
              >
                <BlurImage
                  src={post.image_url}
                  alt={post.caption || "Mene Ngopi Instagram"}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3.5 text-white">
                  <span className="text-[11px] font-medium text-amber-200 truncate">
                    {post.tag || "#MeneNgopi"}
                  </span>

                  <div className="space-y-1.5">
                    <p className="text-xs leading-snug line-clamp-3 text-zinc-100">
                      {post.caption}
                    </p>
                    <div className="flex items-center gap-3 pt-1 text-[11px] text-zinc-300 border-t border-white/15">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {post.likes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" />
                        {post.comments || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : !loading ? (
          <div className="border-t border-zinc-200/80 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <p>
              Tag <span className="text-zinc-900 font-medium">{accountHandle}</span> di Instagram Story atau Feed saat mampir ke outlet kami.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-mene-orange hover:underline shrink-0"
            >
              <span>Buka profil {accountHandle}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
