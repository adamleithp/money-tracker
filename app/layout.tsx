import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { DataProvider } from "@/lib/data-context";
import { DownloadButton } from "@/components/download-button";
import { DataImport } from "@/components/data-import";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Money Tracker",
  description: "Track your salary and expenses",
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
        <DataProvider>
          <header className="flex justify-between items-center border-b px-4 py-2">
            <div className="flex gap-2 items-center">
              <Link href="/">Home</Link>
              <Link href="/expenses">Expenses</Link>
            </div>
            <DownloadButton />
          </header>
          <div className="px-4">
            {children}
          </div>
          <DataImport />
        </DataProvider>
      </body>
    </html>
  );
}
