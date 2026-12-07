import type { CafeSettings } from "@/lib/types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.menengopi.shop"
).replace(/\/$/, "");

export const SITE_NAME = "Mene Ngopi & Mene Bakehouse";

export const BRAND_KEYWORDS: string[] = [
  "mene ngopi",
  "menengopi",
  "mene.",
  "mene bakehouse",
  "menebakehouse",
  "mene coffee steak noodle",
  "coffee shop cirebon",
  "cafe ciledug cirebon",
  "kopi susu gula aren",
  "pastry cirebon",
  "croissant cirebon",
  "cromboloni cirebon",
  "steak ayam murah",
  "beef steak cirebon",
  "bakmie kuah kari",
  "tempat nongkrong cirebon",
  "cafe wifi colokan",
  "digital menu barcode",
];

export function buildHomeJsonLd(settings: Partial<CafeSettings>) {
  const sameAs = [settings.instagram, settings.tiktok, settings.gmaps_link].filter(
    (url): url is string => Boolean(url && url.trim())
  );

  const streetAddress =
    settings.address ||
    "Jl. Pangeran Walangsungsang No.25, RT.01/RW.10, Jatiseeng Kidul, Kec. Ciledug, Kabupaten Cirebon, Jawa Barat";
  const locality = settings.city || "Cirebon";
  const postalCode = settings.postal_code || "45188";
  const telephone = settings.phone || "+62 812-3456-7890";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Mene Ngopi",
        alternateName: [
          "menengopi",
          "Mene Ngopi",
          "Mene Bakehouse",
          "menebakehouse",
          "mene.",
        ],
        inLanguage: "id-ID",
      },
      {
        "@type": "CafeOrCoffeeShop",
        "@id": `${SITE_URL}/#localbusiness`,
        name: "Mene Ngopi",
        alternateName: [
          "menengopi",
          "mene.",
          "Mene Coffee, Steak & Noodle",
          "Mene Bakehouse",
          "menebakehouse",
        ],
        description:
          settings.description ||
          "Mene Ngopi (menengopi) adalah coffee shop, steak & noodle bar di Ciledug, Cirebon dengan stand artisan pastry Mene Bakehouse (menebakehouse).",
        url: SITE_URL,
        image: `${SITE_URL}/images/logo.jpg`,
        logo: `${SITE_URL}/images/logo.jpg`,
        telephone,
        priceRange: "$$",
        servesCuisine: ["Coffee", "Steak", "Noodle", "Bakery", "Pastry"],
        hasMenu: `${SITE_URL}/menu`,
        address: {
          "@type": "PostalAddress",
          streetAddress,
          addressLocality: locality,
          addressRegion: "Jawa Barat",
          postalCode,
          addressCountry: "ID",
        },
        sameAs,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "10:00",
            closes: "23:00",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday", "Sunday"],
            opens: "09:00",
            closes: "23:59",
          },
        ],
        department: [
          {
            "@type": "Bakery",
            "@id": `${SITE_URL}/#menebakehouse`,
            name: "Mene Bakehouse",
            alternateName: ["menebakehouse", "Mene. Bakehouse", "Mene Pastry"],
            description:
              "Stand khusus artisan pastry, butter croissant, pain au chocolat, dan cromboloni yang dipanggang segar setiap hari di dalam gerai Mene Ngopi.",
            url: `${SITE_URL}/menu?type=pastry`,
            image: `${SITE_URL}/images/mene-bakehouse.jpg`,
            servesCuisine: ["Bakery", "Pastry", "Viennoiserie"],
          },
        ],
      },
    ],
  };
}
