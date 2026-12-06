import type { Metadata, Viewport } from "next";
import { Kanit } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

// Kanit has Thai AND Latin letters in one family, so Thai and English look like they
// belong together (UI v3). It's sharp and has heavy weights for the bold, punchy look.
// next/font downloads it at build time: no request to Google when a user opens the app.
const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-kanit",
});

export const metadata: Metadata = {
  title: "Scout",
  description: "AI agent ที่คอยตามกิจกรรมมหาวิทยาลัยและจัดปฏิทินให้",
  icons: { apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Scout", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className={`${kanit.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
