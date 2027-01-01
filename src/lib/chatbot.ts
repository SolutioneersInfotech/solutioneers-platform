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
  "I want to build a website or app",
  "Help me automate with AI",
  "I want more leads & sales",
  "Show me your products",
  "I'm starting a new business",
];

export const solWelcomeMessage: SolChatMessage = {
  role: "assistant",
  text: "Hey! I’m Sol 👋 What are we building or solving together today? Tell me in your own words—I’m all ears.",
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
        "Good question—we shape pricing around what you actually need rather than forcing rigid packages. What are you thinking of building, and when would you love to launch?",
      suggestedTopics: [
        "Starter scope (under ₹50k)",
        "Full build (₹50k–₹3L)",
        "Email the team for a quote",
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
        "I’d love to connect you with the team right now! Drop your name and email below, tweak the summary if you’d like, and I’ll send it straight over.",
      suggestedTopics: ["I want to build a website or app", "Help me automate with AI"],
      handoffBrief:
        brief || "I'd like to chat with the Solutioneers team about my project.",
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
        "We’ve built 6 live tools you can try right away: DocAstra (PDFs & docs), QRAstra (QR codes), Bizwapp (WhatsApp automation), TradeAstra (trading analytics), TeleAI (AI voice calling), and Marketplace. Which part of your day do you wish were easier?",
      suggestedTopics: [
        "WhatsApp chats (Bizwapp)",
        "AI phone calls (TeleAI)",
        "Something custom for me",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(whatsapp|bizwapp)\b/.test(text)) {
    return {
      reply:
        "Oh nice—Bizwapp is made for exactly that: team inboxes, WhatsApp Cloud API campaigns, and automatic follow-ups. Roughly how many customer chats are you handling each month?",
      suggestedTopics: [
        "Under 1,000 chats/mo",
        "1,000–10,000 chats/mo",
        "Email the team",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(voice|calling|telephony|ivr|teleai)\b/.test(text)) {
    return {
      reply:
        "TeleAI is awesome for that—it handles outbound lead calls, reminders, and 24/7 inbound IVR in English, Hindi, and Hinglish. Would you start with outbound follow-ups or inbound support?",
      suggestedTopics: [
        "Outbound lead calls",
        "24/7 inbound support",
        "Email the team",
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
        "Love that—the best AI wins start with one repetitive task that eats up your week. Are you thinking WhatsApp follow-ups, AI voice calls, or a custom workflow for your team?",
      suggestedTopics: [
        "WhatsApp automation",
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
        "Disconnected tools and spreadsheets slow everything down—I hear you. Which part of your operations feels the most manual right now?",
      suggestedTopics: [
        "Too many spreadsheets",
        "Connect our existing tools",
        "Custom CRM or ERP",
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
        "Let’s get you more predictable growth. Where do you feel leads are slipping away most—getting found on search, converting website visitors, or following up fast?",
      suggestedTopics: [
        "More search traffic (SEO)",
        "Better website conversions",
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
        "Exciting—congrats on starting up! We can handle your LLP, Private Limited, or NGO registration in India and help you launch your brand and website right after. Which setup are you leaning toward?",
      suggestedTopics: ["Private Limited", "LLP", "NGO registration"],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(logo|brand\w*|design|ux|ui)\b/.test(text)) {
    return {
      reply:
        "First impressions matter so much. Are we crafting a brand from scratch, giving an existing one a fresh look, or redesigning your website/app?",
      suggestedTopics: [
        "Brand & logo from scratch",
        "Website / app redesign",
        "Full brand + web launch",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/\b(website\w*|web|app\w*|ecommerce|e-commerce|store|build)\b/.test(text)) {
    return {
      reply:
        "Awesome—I’d love to hear about it! What kind of business is it for, and what’s the #1 thing you want visitors or customers to do on it?",
      suggestedTopics: [
        "Business / SaaS website",
        "Online store",
        "Custom web or mobile app",
      ],
      handoffBrief: brief,
      mode: "guide",
    };
  }

  if (/^(hi|hello|hey|thanks|thank you)[!.\s]*$/.test(text.trim())) {
    return {
      reply:
        "Hey! Great to meet you 👋 What’s the idea or challenge on your mind today?",
      suggestedTopics: chatTopics.slice(0, 4),
      handoffBrief: null,
      mode: "guide",
    };
  }

  return {
    reply:
      "Thanks for sharing that! Tell me a little about your business or what a great outcome looks like for you, and I’ll map out the best next step.",
    suggestedTopics: [
      "I want to build a website or app",
      "Help me automate with AI",
      "Email the team",
    ],
    handoffBrief: brief,
    mode: "guide",
  };
}
