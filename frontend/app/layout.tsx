import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai, Manrope } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

// Manrope has no Thai letters, so Thai text falls back to IBM Plex Sans Thai.
// next/font downloads the fonts at build time: no request to Google when a user opens the app.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const thai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
});

export const metadata: Metadata = {
  title: "Scout",
  description: "AI agent ที่คอยตามกิจกรรมมหาวิทยาลัยและจัดปฏิทินให้",
  icons: { apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Scout", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0e1222",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme is set before React loads (script below) so there is no white flash.
    <html lang="th" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("scout-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className={`${manrope.variable} ${thai.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
