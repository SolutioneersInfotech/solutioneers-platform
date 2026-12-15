export interface ProductItem {
  name: string;
  initial: string;
  color: "green" | "purple" | "blue" | "orange";
  description: string;
  url?: string;
  launched?: boolean;
}

// Prioritize publicly launched products; configure optional destinations via .env.local.
export const products: ProductItem[] = [
  {
    name: "DocAstra",
    initial: "D",
    color: "green" as const,
    description:
      "Browser-local document tools for PDFs, conversions, and privacy-first file workflows.",
    url: process.env.NEXT_PUBLIC_DOCASTRA_URL || "https://docastra.solutioneers.in/",
    launched: true,
  },
  {
    name: "QRAstra",
    initial: "Q",
    color: "blue" as const,
    description:
      "Fast QR code generator and smart link utilities for businesses and campaigns.",
    url: process.env.NEXT_PUBLIC_QRASTRA_URL || "https://qrastra.solutioneers.in/",
    launched: true,
  },
  {
    name: "Bizwapp",
    initial: "B",
    color: "green" as const,
    description:
      "WhatsApp-first business automation, customer engagement, and order workflows.",
    url: process.env.NEXT_PUBLIC_BIZWAPP_URL,
  },
  {
    name: "TradeAstra",
    initial: "T",
    color: "purple" as const,
    description:
      "Intelligent trading workflows, analytics, and operational automation.",
    url: process.env.NEXT_PUBLIC_TRADEASTRA_URL,
  },
  {
    name: "TeleAI",
    initial: "t",
    color: "blue" as const,
    description:
      "AI-powered voice and telephony assistants for responsive customer support.",
    url: process.env.NEXT_PUBLIC_TELEAI_URL,
  },
  {
    name: "Solutioneers MarketPlace",
    initial: "S",
    color: "orange" as const,
    description:
      "Curated digital solutions, integrations, and software tools for growing teams.",
    url: process.env.NEXT_PUBLIC_MARKETPLACE_URL,
  },
].map((p) => ({
  ...p,
  url: p.url?.startsWith("https://") ? p.url : undefined,
}));
