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
    <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <div
        data-gsap="heading"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-2 max-w-xl">
          <span className="inline-block font-ui text-[11px] font-semibold tracking-[0.2em] uppercase text-ink-muted">
            Galeri Instagram
          </span>
          <h2 className="text-2xl sm:text-[36px] font-semibold text-ink tracking-[-0.04em] leading-tight">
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
        <>
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-5 scroll-px-5 -mx-4 sm:mx-0 sm:px-0 sm:scroll-px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 no-scrollbar pt-1 pb-4">
            {posts.map((post, idx) => (
              <motion.a
                key={post.id}
                href={post.post_url || profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="group relative shrink-0 w-[78vw] max-w-[320px] sm:w-auto sm:max-w-none snap-start aspect-[4/5] rounded-xl overflow-hidden bg-[#FFFDF9] border border-[#D5CEC2] shadow-[0_12px_30px_-18px_rgba(38,35,32,0.28)] hover:border-[#262320]/45 hover:shadow-[0_22px_40px_-18px_rgba(38,35,32,0.36)] transition-all duration-300"
              >
                <BlurImage
                  src={post.image_url}
                  alt={post.caption || "Mene Ngopi Instagram"}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />

                {/* Top bar: tag badge & external arrow */}
                <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#262320]/80 backdrop-blur-sm text-[#FAF8F5] font-mono text-[11px] truncate max-w-[75%]">
                    {post.tag || "#MeneNgopi"}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#FAF8F5]/90 text-[#262320] inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Hover editorial gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1916]/90 via-[#1B1916]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-5 text-[#FAF8F5]">
                  <div className="space-y-3">
                    {post.caption && (
                      <p className="text-sm leading-relaxed line-clamp-3 text-[#FAF8F5]">
                        {post.caption}
                      </p>
                    )}
                    <div className="flex items-center gap-4 pt-2.5 text-xs text-[#FAF8F5]/80 border-t border-white/20">
                      <span className="flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5" />
                        {post.likes || 0}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" />
                        {post.comments || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>

          <p className="sm:hidden text-xs text-ink-muted -mt-6">
            Geser untuk melihat momen lainnya di {accountHandle}
          </p>
        </>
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
