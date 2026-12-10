import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { NoPinchZoom } from "@/components/shell/NoPinchZoom";

// Fonts are bundled (latin subset, variable weight) rather than fetched from
// Google Fonts at build time: that fetch intermittently broke CI builds.
// Both are SIL Open Font License 1.1 — see src/app/fonts/README.md.
const archivo = localFont({
  src: "./fonts/Archivo-latin.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-latin.woff2",
  weight: "100 800",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RIFF — Practice",
  description: "RIFF is a tuner-first practice app: tuner and metronome, tuned for the floor next to your amp.",
  applicationName: "RIFF",
  appleWebApp: { capable: true, title: "RIFF", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Native-app feel: no pinch zoom. iOS Safari ignores these, so
  // <NoPinchZoom /> also cancels its gesture events.
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#f3f2f2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <NoPinchZoom />
        {children}
      </body>
    </html>
  );
}
