import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RIFF — Practice",
    short_name: "RIFF",
    description: "Tuner-first practice app: tuner, metronome, ear-training games, chord sheets, loop station and beat maker.",
    start_url: "/",
    display: "standalone",
    background_color: "#201e1d",
    theme_color: "#f3f2f2",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
