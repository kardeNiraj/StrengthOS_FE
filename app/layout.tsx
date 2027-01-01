import type { Metadata, Viewport } from "next";
import {
  BoneyardProvider,
  FloatingTabBar,
  MobileViewportGate,
  ThemeSync,
} from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "StrengthOS",
  description: "Gym exercise, progressive overload, and body weight tracker.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface antialiased">
        <ThemeSync />
        <BoneyardProvider />
        <MobileViewportGate>
          {children}
          <FloatingTabBar />
        </MobileViewportGate>
      </body>
    </html>
  );
}
