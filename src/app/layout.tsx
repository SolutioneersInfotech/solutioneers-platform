import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.scss";
import "./enhancements.scss";
export const metadata: Metadata = {
  metadataBase: new URL("https://solutioneers.in"),
  title: "Solutioneers - Ideas into digital possibilities",
  description:
    "Business registration, branding, marketing, websites, ERP, CRM and custom software. Your digital transformation partner in India.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
