import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bijli Alert — Karachi load-shedding schedule",
    short_name: "Bijli Alert",
    description:
      "Apne area ka load-shedding schedule dekho, agli cut ka countdown pao, aur live power map dekho.",
    start_url: "/",
    display: "standalone",
    background_color: "#060d24",
    theme_color: "#060d24",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
