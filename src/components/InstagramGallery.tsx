"use client";

import { useEffect, useState } from "react";
import BlurImage from "@/components/BlurImage";
import { motion } from "motion/react";
import { ArrowUpRight, Heart, MessageCircle } from "lucide-react";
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
    <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div
        data-gsap="heading"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-1 max-w-xl">
          <h2 className="text-2xl sm:text-[32px] font-semibold text-ink tracking-[-0.04em] leading-tight">
            Keseharian di {accountHandle}
          </h2>
          <p className="text-sm sm:text-base text-ink-muted">
            Sajian kopi, steak, bakmie, dan pastry hangat terbaru dari outlet kami.
          </p>
        </div>

        <motion.a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="v0-btn-pill-outline gap-1.5 w-fit shrink-0"
        >
          <span>Ikuti {accountHandle}</span>
          <ArrowUpRight className="w-4 h-4" />
        </motion.a>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {posts.map((post, idx) => (
            <motion.a
              key={post.id}
              href={post.post_url || profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className="group relative aspect-square rounded-md overflow-hidden bg-surface ring-1 ring-black/[0.08]"
            >
              <BlurImage
                src={post.image_url}
                alt={post.caption || "Mene Ngopi Instagram"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
              />

              <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex flex-col justify-between p-3 text-white">
                <span className="font-mono text-[11px] text-white/80 truncate">
                  {post.tag || "#MeneNgopi"}
                </span>

                <div className="space-y-1.5">
                  <p className="text-xs leading-snug line-clamp-3 text-white">
                    {post.caption}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-white/70 border-t border-white/15">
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
            </motion.a>
          ))}
        </div>
      ) : !loading ? (
        <div className="border-t border-hairline pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink-muted">
          <p>
            Tag <span className="text-ink font-medium">{accountHandle}</span> di Instagram Story atau Feed saat mampir ke outlet kami.
          </p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-ink hover:underline shrink-0"
          >
            <span>Buka profil {accountHandle}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      ) : null}
    </div>
  );
}
