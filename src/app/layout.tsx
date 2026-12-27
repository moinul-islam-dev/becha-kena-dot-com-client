import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";

import "./globals.css";
import AiAssistant from "@/components/AiAssistant";
import Footer from "@/components/shared/footer/Footer";
import Navbar from "@/components/shared/header/Navbar";
import { cn } from "@/lib/utils";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "BechaKena.com — Buy & Sell Within Your Community",
  description:
    "BechaKena.com is a community buy & sell marketplace. Browse quality second-hand listings from verified sellers, or sell what you no longer need.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        geistSans.variable,
      )}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-background text-foreground">
        {/* Theme init before hydration (no flash, no React script warning).
            Reads the same localStorage key ThemeToggle writes. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{if(localStorage.theme==='dark'||(!localStorage.theme&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`}
        </Script>
        <Navbar />
        <main className="min-w-0 flex-1">{children}</main>
        <Footer />
        <AiAssistant />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "999px",
              background: "var(--card)",
              color: "var(--foreground)",
            },
          }}
        />
      </body>
    </html>
  );
}
