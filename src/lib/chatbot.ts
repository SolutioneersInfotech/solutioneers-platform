export interface SolChatMessage {
  sources?: { title: string; url: string }[];
  role: "assistant" | "user";
  text: string;
}

export interface SolChatResponse {
  sources?: { title: string; url: string }[];
  reply: string;
  suggestedTopics?: string[];
  handoffBrief?: string | null;
  openEmailForm?: boolean;
  mode?: "llm" | "guide";
}

export type ContactServiceValue =
  | "web-development"
  | "mobile-app-development"
  | "ui-ux-design"
  | "digital-marketing"
  | "seo-services"
  | "other";

export type ContactBudgetValue =
  | "under-25k"
  | "25k-50k"
  | "50k-100k"
  | "100k-300k"
  | "over-300k"
  | "not-sure";

export function inferServiceFromMessages(
  messages: SolChatMessage[],
): ContactServiceValue {
  const combined = messages
    .filter((m) => m.role === "user")
    .map((m) => m.text.toLowerCase())
    .join(" ");
  if (/\b(seo|search ranking|organic traffic)\b/.test(combined)) {
    return "seo-services";
  }
  if (/\b(marketing|campaign|ads|social media|leads?|revenue)\b/.test(combined)) {
    return "digital-marketing";
  }
  if (/\b(mobile|ios|android|flutter)\b/.test(combined)) {
    return "mobile-app-development";
  }
  if (/\b(logo|brand|ui|ux|design)\b/.test(combined)) {
    return "ui-ux-design";
  }
  if (/\b(website|web|ecommerce|e-commerce|store|landing page)\b/.test(combined)) {
    return "web-development";
  }
  return "other";
}

export const chatTopics = [
  "Plan my project",
  "I want to build a website or app",
  "Help me automate with AI",
  "I want more leads & sales",
  "Show me your products",
  "I'm starting a new business",
];

export const solWelcomeMessage: SolChatMessage = {
  role: "assistant",
  text: "Hi, I’m Sol 👋 Ask me anything about Solutioneers, or choose “Plan my project” for a quick guided start.",
};
