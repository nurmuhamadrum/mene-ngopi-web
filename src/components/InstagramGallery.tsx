"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Instagram, ExternalLink, Heart, MessageCircle } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";

interface InstagramPost {
  id: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  url: string;
  tag: string;
}

export default function InstagramGallery() {
  const [profileUrl, setProfileUrl] = useState("https://instagram.com/mene.ngopi");
  const [accountHandle, setAccountHandle] = useState("@mene.ngopi");

  useEffect(() => {
    async function load() {
      const d = await getCafeSettings();
      if (d?.instagram) {
        setProfileUrl(d.instagram);
        const parts = d.instagram.replace(/\/+$/, "").split("/");
        const handle = parts[parts.length - 1];
        if (handle) setAccountHandle(handle.startsWith("@") ? handle : `@${handle}`);
      }
    }
    load();

    const handleUpdate = (e?: Event) => {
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
    window.addEventListener("mene_settings_updated", handleUpdate);
    return () => window.removeEventListener("mene_settings_updated", handleUpdate);
  }, []);

  const posts: InstagramPost[] = [
    {
      id: "post-1",
      image: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?q=80&w=800&auto=format&fit=crop",
      caption: "Segarnya Kopi Susu MENE Gula Aren untuk mengawali harimu! Layer susu creamy dan espresso mantap.",
      likes: 342,
      comments: 28,
      url: profileUrl,
      tag: "#KopiMene #EsKopiSusu",
    },
    {
      id: "post-2",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop",
      caption: "Sizzling Crispy Steak Mene dengan saus mushroom gurih & french fries renyah. Siap memanjakan lidahmu!",
      likes: 418,
      comments: 35,
      url: profileUrl,
      tag: "#SteakMene #CrispySteak",
    },
    {
      id: "post-3",
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
      caption: "Seni latte art dari barista Mene. Setiap cangkir diseduh dengan ketelitian dan passion penuh rasa.",
      likes: 289,
      comments: 19,
      url: profileUrl,
      tag: "#LatteArt #BaristaLife",
    },
    {
      id: "post-4",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=800&auto=format&fit=crop",
      caption: "Hangat dan nikmatnya Bakmie Kuah Kari Mene. Tekstur mie kenyal dengan kuah kari kental berempah.",
      likes: 312,
      comments: 24,
      url: profileUrl,
      tag: "#BakmieMene #NoodleLover",
    },
    {
      id: "post-5",
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=800&auto=format&fit=crop",
      caption: "Sudut nyaman untuk WFC (Work From Cafe) atau santai bareng sahabat. Wi-Fi kencang & colokan di tiap meja.",
      likes: 465,
      comments: 42,
      url: profileUrl,
      tag: "#WFCMene #CozyCafe",
    },
    {
      id: "post-6",
      image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?q=80&w=800&auto=format&fit=crop",
      caption: "Dahaga sirna dengan Manggo Berry & Summer Peach. Segarnya buah asli bikin harimu makin bersemangat!",
      likes: 376,
      comments: 21,
      url: profileUrl,
      tag: "#ManggoBerry #FreshDrinks",
    },
  ];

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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {posts.map((post) => (
            <a
              key={post.id}
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-900 shadow-sm border border-zinc-200/80 hover:shadow-xl transition-all duration-300"
            >
              {/* Photo */}
              <Image
                src={post.image}
                alt={post.caption}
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
                  <span className="text-[10px] font-bold text-amber-300 tracking-wide">
                    {post.tag}
                  </span>
                  <Instagram className="w-4 h-4 text-pink-400" />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium leading-snug line-clamp-3 text-zinc-100">
                    {post.caption}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-[10px] text-zinc-300 font-bold border-t border-white/20">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-red-500 text-red-500" />
                      {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-zinc-300" />
                      {post.comments}
                    </span>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>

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
                Postingan terpilih akan kami repost dan berkesempatan mendapatkan voucher kopi gratis.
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
