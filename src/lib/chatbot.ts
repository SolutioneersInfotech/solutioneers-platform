export interface SolChatMessage {
  role: "assistant" | "user";
  text: string;
}

export interface SolChatResponse {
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
  "Build a website or app",
  "Automate with AI",
  "Grow leads & revenue",
  "Explore Solutioneers products",
  "Start a new business",
];

export const solWelcomeMessage: SolChatMessage = {
  role: "assistant",
  text: "Hi, I’m Sol — Solutioneers’ AI Growth Architect. Tell me what you’re building or trying to improve, and I’ll help you map the fastest path forward.",
};

export function getChatReply(question: string): string {
  return getSolFallbackReply([{ role: "user", text: question }]).reply;
}

export function getSolFallbackReply(
  history: SolChatMessage[],
): SolChatResponse {
  const userMessages = history.filter((m) => m.role === "user");
  const latest = userMessages.at(-1)?.text ?? "";
  const text = latest.toLowerCase();
  const turns = userMessages.length;

  const brief =
    turns >= 2
      ? `Goal & context from Sol chat:\n${userMessages
          .slice(-4)
          .map((m) => `- ${m.text}`)
          .join("\n")}`
      : null;

  if (/\b(price|pricing|cost|budget|quote|quotation|rate)\b/.test(text)) {
    return {
      reply:
        "We scope every engagement around your goals, integrations, and timeline rather than rigid tiers. What are you looking to build, and do you have a rough target launch window?",
      suggestedTopics: [
        "Under ₹50k starter scope",
        "₹50k–₹3L full build",
        "Send brief to team",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (
    /\b(human|person|team|contact|call|phone|email|mail|talk|meeting|send brief)\b/.test(
      text,
    )
  ) {
    return {
      reply:
        "I can email your brief straight to our team right here in chat! Fill in your name and email below, review the summary, and hit Send.",
      suggestedTopics: ["Build a website or app", "Automate with AI"],
      handoffBrief:
        brief || "I'd like to speak with the Solutioneers team about my project.",
      openEmailForm: true,
      mode: "guide",
    };
  }

  if (
    /\b(docastra|qrastra|bizwapp|tradeastra|teleai|marketplace|products?)\b/.test(
      text,
    )
  ) {
    return {
      reply:
        "Our live product ecosystem covers DocAstra (privacy-first PDF & document tools), QRAstra (QR & smart links), Bizwapp (WhatsApp business automation), TradeAstra (trading analytics), TeleAI (AI voice calling agents), and Marketplace. Which workflow are you trying to streamline?",
      suggestedTopics: [
        "WhatsApp automation (Bizwapp)",
        "AI voice calling (TeleAI)",
        "Custom software build",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(whatsapp|bizwapp)\b/.test(text)) {
    return {
      reply:
        "Bizwapp is built specifically for WhatsApp Cloud API team inboxes, template campaigns, and automated customer follow-ups. Roughly how many customer conversations or leads does your team handle each month?",
      suggestedTopics: [
        "Under 1,000 chats/mo",
        "1,000–10,000 chats/mo",
        "Send brief to team",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(voice|calling|telephony|ivr|teleai)\b/.test(text)) {
    return {
      reply:
        "TeleAI handles inbound IVR, outbound lead qualification, and appointment reminders with structured CRM sync in English, Hindi, and Hinglish. Are you looking to automate outbound lead follow-ups or inbound support calls first?",
      suggestedTopics: [
        "Outbound lead qualification",
        "24/7 inbound support",
        "Send brief to team",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (
    /\b(ai|artificial intelligence|automat\w*|chatbot\w*|bot|workflow\w*)\b/.test(
      text,
    )
  ) {
    return {
      reply:
        "Great starting point—AI works best when tied to one clear bottleneck. Are you looking to automate WhatsApp follow-ups (like Bizwapp), inbound/outbound calling (like TeleAI), or a custom internal workflow?",
      suggestedTopics: [
        "WhatsApp customer automation",
        "AI voice calling",
        "Custom AI workflow",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(erp|crm|integration\w*|operations?|software)\b/.test(text)) {
    return {
      reply:
        "We design custom ERP, CRM, and connected internal tools around how your team actually operates. Which tools or spreadsheets are creating the most manual work for you today?",
      suggestedTopics: [
        "Replace manual spreadsheets",
        "Connect existing tools",
        "Custom CRM / ERP",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (
    /\b(revenue|grow\w*|sales|lead\w*|marketing|seo|conversion\w*)\b/.test(text)
  ) {
    return {
      reply:
        "To grow revenue predictably, we connect high-converting websites, SEO/campaigns, and automated lead follow-up. Where do you feel you’re losing the most opportunities right now—traffic, website conversion, or follow-ups?",
      suggestedTopics: [
        "More qualified traffic (SEO)",
        "Higher website conversion",
        "Faster lead follow-up",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (
    /\b(register\w*|registration|llp|ngo|private|pvt|company setup|new business|start a)\b/.test(
      text,
    )
  ) {
    return {
      reply:
        "We help founders go from zero to launch—LLP, Private Limited, or NGO registration in India, followed by brand identity, website, and growth systems. Which entity type are you considering?",
      suggestedTopics: ["Private Limited", "LLP", "NGO registration"],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(logo|brand\w*|design|ux|ui)\b/.test(text)) {
    return {
      reply:
        "Strong design builds instant trust. Are you creating a brand from scratch, refreshing an existing identity, or redesigning a web/mobile product?",
      suggestedTopics: [
        "New brand & logo",
        "Website / app UI redesign",
        "Full brand + web launch",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(website\w*|web|app\w*|ecommerce|e-commerce|store|build)\b/.test(text)) {
    return {
      reply:
        "We build fast websites, e-commerce stores, and custom web/mobile apps. What kind of business is this for, and what’s the main action you want visitors or users to take?",
      suggestedTopics: [
        "Business / SaaS website",
        "E-commerce store",
        "Custom web or mobile app",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/^(hi|hello|hey|thanks|thank you)[!.\s]*$/.test(text.trim())) {
    return {
      reply:
        "Hey there! I’m Sol. What’s the biggest project, bottleneck, or growth goal on your radar right now?",
      suggestedTopics: chatTopics.slice(0, 4),
      handoffBrief: null,
      mode: "guide",
    };
  }

  return {
    reply:
      "Got it—I’d love to understand a bit more so I can point you to the right Solutioneers service or product. What industry are you in, and what outcome would make this project a win?",
    suggestedTopics: [
      "Build a website or app",
      "Automate with AI",
      "Grow leads & revenue",
    ],
    handoffBrief: brief,
    mode: "guide",
  };
}
