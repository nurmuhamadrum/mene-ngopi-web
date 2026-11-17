"use client";

import { useEffect, useState } from "react";
import BlurImage from "@/components/BlurImage";
import { Instagram, ExternalLink, Heart, MessageCircle } from "lucide-react";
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

        const activePosts = postList.filter((p) => p.is_active !== false);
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
        setPosts(postList.filter((p) => p.is_active !== false));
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
    <section className="py-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-500/10 border border-pink-500/20 text-pink-700 text-xs font-bold uppercase tracking-wider">
              <Instagram className="w-3.5 h-3.5 text-pink-600" />
              <span>Instagram Gallery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 font-display tracking-tight">
              Ikuti Cerita & Momen di{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500">
                {accountHandle}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Jelajahi sajian kopi artisan, kelezatan steak & bakmie, promo terkini, serta suasana hangat nongkrong bersama kami.
            </p>
          </div>

          {/* Follow Button */}
          <div className="shrink-0">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-95 group"
            >
              <Instagram className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              <span>Follow {accountHandle}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </div>

        {/* Gallery Grid (Fore Coffee style) */}
        {posts.length === 0 && !loading ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-zinc-200/80 shadow-xs max-w-md mx-auto">
            <Instagram className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-zinc-700">Belum Ada Postingan Galeri</p>
            <p className="text-xs text-zinc-500 mt-1">
              Foto Instagram terbaru akan segera dipublikasikan di sini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {posts.map((post) => (
              <a
                key={post.id}
                href={post.post_url || profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-900 shadow-sm border border-zinc-200/80 hover:shadow-xl transition-all duration-300"
              >
                {/* Photo */}
                <BlurImage
                  src={post.image_url}
                  alt={post.caption || "Mene Ngopi Instagram"}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Instagram Floating Icon Corner */}
                <div className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/90 group-hover:opacity-0 transition-opacity">
                  <Instagram className="w-3.5 h-3.5" />
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-300 tracking-wide truncate max-w-[100px]">
                      {post.tag || "#MeneNgopi"}
                    </span>
                    <Instagram className="w-4 h-4 text-pink-400 shrink-0" />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium leading-snug line-clamp-3 text-zinc-100">
                      {post.caption}
                    </p>

                    <div className="flex items-center gap-3 pt-1 text-[10px] text-zinc-300 font-bold border-t border-white/20">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-red-500 text-red-500" />
                        {post.likes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3 text-zinc-300" />
                        {post.comments || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Bottom Banner Note */}
        <div className="bg-gradient-to-r from-orange-50/70 via-pink-50/40 to-amber-50/70 border border-orange-200/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-800">
                Tag <span className="text-mene-orange">{accountHandle}</span> pada Instagram Story & Feed Anda!
              </p>
              <p className="text-[11px] text-zinc-500">
                Postingan terpilih akan kami share di instagram {accountHandle}.
              </p>
            </div>
          </div>

          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Kunjungi {accountHandle}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
