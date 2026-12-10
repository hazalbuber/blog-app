import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { AuthWrapper } from "./_components/AuthWrapper";
import { Header } from "./_components/Header";
import "./globals.css";
import { SideBar } from "./_components/SideBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Blog",
  description: "A simple blog built on Nucleus",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense
          fallback={
            <div className="h-14 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />
          }
        >
          <Header />
        </Suspense>
        <div className="flex flex-1">
          <Suspense
            fallback={
              <div className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white md:block dark:border-zinc-800 dark:bg-zinc-950" />
            }
          >
            <SideBar />
          </Suspense>
          <div className="min-w-0 flex-1">
            <Suspense fallback={<p className="p-8 text-center">Loading…</p>}>
              <AuthWrapper>{children}</AuthWrapper>
            </Suspense>
          </div>
        </div>
      </body>
    </html>
  );
}
