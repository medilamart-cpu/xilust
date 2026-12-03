import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, Outfit, Roboto_Condensed, Londrina_Solid } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/catalog";
import { AuthProvider } from "@/lib/auth-context";

export const viewport: Viewport = {
  themeColor: "#080a0f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const londrinaSolid = Londrina_Solid({
  variable: "--font-londrina-solid",
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  referrer: "no-referrer",
  title: `${site.name} — stories, thoughtfully found`,
  description: site.tagline,
  keywords: ["streaming", "films", "series", "anime", "live tv"],
  openGraph: {
    title: site.name,
    description: site.tagline,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="referrer" content="no-referrer" />
      </head>
      <body
        className={`${inter.variable} ${outfit.variable} ${geistMono.variable} ${robotoCondensed.variable} ${londrinaSolid.variable} antialiased bg-[#080a0f] text-[#f4f5f8]`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
