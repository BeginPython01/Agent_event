import type { MetadataRoute } from "next";

// The web app manifest: what the phone needs to "install" Scout like an app
// (name, icon, colors, open full screen without the browser bar).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Scout · ผู้ช่วยตามกิจกรรม",
    short_name: "Scout",
    description: "AI agent ที่คอยตามกิจกรรมมหาวิทยาลัยและจัดปฏิทินให้",
    start_url: "/",
    display: "standalone",
    background_color: "#0e1222",
    theme_color: "#0e1222",
    lang: "th",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
