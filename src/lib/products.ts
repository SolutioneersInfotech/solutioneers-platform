// Configure confirmed official destinations through .env.local.
export const products = [
  {
    name: "Bizwapp",
    initial: "B",
    color: "green",
    url: process.env.NEXT_PUBLIC_BIZWAPP_URL,
  },
  {
    name: "TradeAstra",
    initial: "T",
    color: "purple",
    url: process.env.NEXT_PUBLIC_TRADEASTRA_URL,
  },
  {
    name: "TeleAI",
    initial: "t",
    color: "blue",
    url: process.env.NEXT_PUBLIC_TELEAI_URL,
  },
  {
    name: "Solutioneers MarketPlace",
    initial: "S",
    color: "orange",
    url: process.env.NEXT_PUBLIC_MARKETPLACE_URL,
  },
].map((p) => ({
  ...p,
  url: p.url?.startsWith("https://") ? p.url : undefined,
}));
