import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

// IBM Plex Sans Thai ("Clean" design, 14 Dec): Thai AND Latin letters in one family, calm and
// easy to read in small sizes. next/font downloads it at build time, so opening the app
// sends no request to Google.
const plex = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: "Scout",
  description: "AI agent ที่คอยตามกิจกรรมมหาวิทยาลัยและจัดปฏิทินให้",
  icons: { apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Scout", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#1b1c22",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className={`${plex.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
