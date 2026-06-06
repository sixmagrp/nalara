import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NALARA — Persiapan UTBK",
    short_name: "NALARA",
    description: "Platform persiapan UTBK adaptif. Bukan hafal, tapi paham.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F7FEFB",
    theme_color: "#22C55E",
    orientation: "portrait-primary",
    categories: ["education"],
    lang: "id",
    icons: [
      { src: "/icons/icon-72x72.png",   sizes: "72x72",   type: "image/png" },
      { src: "/icons/icon-96x96.png",   sizes: "96x96",   type: "image/png" },
      { src: "/icons/icon-128x128.png", sizes: "128x128", type: "image/png" },
      { src: "/icons/icon-144x144.png", sizes: "144x144", type: "image/png" },
      { src: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png" },
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-384x384.png", sizes: "384x384", type: "image/png" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      {
        src: "/screenshots/dashboard.png",
        sizes: "1080x1920",
        type: "image/png",
        form_factor: "narrow",
        label: "Dashboard NALARA",
      },
    ],
    shortcuts: [
      {
        name: "Latihan Soal",
        short_name: "Latihan",
        description: "Langsung ke sesi latihan",
        url: "/practice",
        icons: [{ src: "/icons/shortcut-practice.png", sizes: "96x96" }],
      },
      {
        name: "Daily Challenge",
        short_name: "Challenge",
        description: "Tantangan soal hari ini",
        url: "/daily-challenge",
        icons: [{ src: "/icons/shortcut-challenge.png", sizes: "96x96" }],
      },
      {
        name: "Duel Arena",
        short_name: "Duel",
        description: "Tantang teman",
        url: "/duel",
        icons: [{ src: "/icons/shortcut-duel.png", sizes: "96x96" }],
      },
    ],
  };
}
