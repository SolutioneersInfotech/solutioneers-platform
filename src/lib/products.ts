export interface ProductItem {
  name: string;
  initial: string;
  color: "green" | "purple" | "blue" | "orange";
  description: string;
  logo?: string;
  url?: string;
  launched?: boolean;
  image?: string;
  imagePosition?: string;
}

// Prioritize publicly launched products; configure optional destinations via .env.local.
export const products: ProductItem[] = [
  {
    name: "DocAstra",
    initial: "D",
    color: "green" as const,
    description:
      "Browser-local document tools for PDFs, conversions, and privacy-first file workflows.",
    logo: "/logos/docastra.svg",
    url: process.env.NEXT_PUBLIC_DOCASTRA_URL || "https://docastra.solutioneers.in/",
    launched: true,
    image: "/products/docastra.png",
    imagePosition: "top center",
  },
  {
    name: "QRAstra",
    initial: "Q",
    color: "blue" as const,
    description:
      "Fast QR code generator and smart link utilities for businesses and campaigns.",
    logo: "/logos/qrastra.svg",
    url: process.env.NEXT_PUBLIC_QRASTRA_URL || "https://qrastra.solutioneers.in/",
    launched: true,
    image: "/products/qrastra.png",
    imagePosition: "top center",
  },
  {
    name: "Bizwapp",
    initial: "B",
    color: "green" as const,
    description:
      "WhatsApp-first business automation, customer engagement, and order workflows.",
    logo: "/logos/bizwapp.svg",
    url: process.env.NEXT_PUBLIC_BIZWAPP_URL || "https://www.bizwapp.com/",
    launched: true,
    image: "/products/bizwapp.png",
    imagePosition: "top center",
  },
  {
    name: "TradeAstra",
    initial: "T",
    color: "purple" as const,
    description:
      "Intelligent trading workflows, analytics, and operational automation.",
    logo: "/logos/tradeastra.svg",
    url:
      process.env.NEXT_PUBLIC_TRADEASTRA_URL ||
      "https://tradeastra.solutioneers.in/",
    launched: true,
    image: "/products/tradeastra.png",
    imagePosition: "center",
  },
  {
    name: "TeleAI",
    initial: "t",
    color: "blue" as const,
    description:
      "AI-powered voice and telephony assistants for responsive customer support.",
    logo: "/logos/teleai.svg",
    url: process.env.NEXT_PUBLIC_TELEAI_URL || "https://teleai.solutioneers.in/",
    launched: true,
    image: "/products/teleai.png",
    imagePosition: "top center",
  },
  {
    name: "Solutioneers MarketPlace",
    initial: "S",
    color: "orange" as const,
    description:
      "Curated digital solutions, integrations, and software tools for growing teams.",
    logo: "/logos/marketplace.svg",
    url:
      process.env.NEXT_PUBLIC_MARKETPLACE_URL ||
      "https://marketplace.solutioneers.in/",
    launched: true,
    image: "/products/marketplace.png",
    imagePosition: "top center",
  },
].map((p) => ({
  ...p,
  url: p.url?.startsWith("https://") ? p.url : undefined,
}));
