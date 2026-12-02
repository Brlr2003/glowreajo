import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Glowrea: Korean Skincare in Jordan",
    short_name: "Glowrea",
    description: "Your trusted Korean skincare destination in Jordan. Authentic K-beauty products delivered to your door.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF7F2",
    theme_color: "#2A0F1C",
    icons: [
      { src: "/icon-192.png?v=3", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png?v=3", sizes: "512x512", type: "image/png" },
    ],
  }
}
