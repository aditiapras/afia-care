import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Afia Care",
    short_name: "Afia Care",
    description: "Portal karyawan Afia Care: presensi, jadwal, dan work permit.",
    id: "/d",
    start_url: "/d",
    scope: "/d/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf9f8",
    theme_color: "#a32225",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
