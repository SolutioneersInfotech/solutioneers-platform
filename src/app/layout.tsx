import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.scss";
export const metadata: Metadata = {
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
