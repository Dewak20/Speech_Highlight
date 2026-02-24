import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "regenerator-runtime/runtime";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Speech Highlight - Interactive Reading Practice | BahanAjar",
  description: "Interactive reading tracker that highlights words in real-time as you speak. Practice pronunciation and reading fluency in English and Indonesian.",
  keywords: ["speech recognition", "reading practice", "pronunciation", "bahanajar", "interactive reading"],
  openGraph: {
    title: "Speech Highlight - Interactive Reading Practice",
    description: "Read aloud and watch words light up as you speak. Practice pronunciation and fluency.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
