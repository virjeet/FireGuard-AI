import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "FireGuard AI — Intelligent Wildfire Risk & Detection Platform",
  description:
    "AI-powered climate intelligence platform for wildfire susceptibility estimation, computer vision fire detection, environmental monitoring, and incident decision support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className="h-full bg-[#080c14] text-slate-100 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
