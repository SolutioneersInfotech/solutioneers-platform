export const chatTopics = [
  "AI & automation",
  "Grow revenue",
  "ERP & CRM",
  "Our services",
  "Project pricing",
];

export function getChatReply(question: string): string {
  const text = question.toLowerCase();
  if (/\b(price|pricing|cost|budget|quote|quotation|rate)\b/.test(text)) {
    return "Projects are scoped around your goals, integrations, and delivery needs. We don’t have a fixed price list. Share your requirements and budget in the enquiry form so the team can discuss an approach and proposal.";
  }
  if (
    /\b(human|person|team|contact|call|phone|email|talk|meeting)\b/.test(text)
  ) {
    return "You can reach the Solutioneers team at info@solutioneers.in or +91 73767 00783. Use ‘Discuss with our team’ below to bring your question into the enquiry form. This chat is an automated service guide, not a live conversation with the team.";
  }
  if (/\b(bizwapp|tradeastra|teleai|marketplace|products?)\b/.test(text)) {
    return "Our product ecosystem includes Bizwapp, TradeAstra, TeleAI, and Solutioneers MarketPlace. Explore the product section for available links, or ask the team for details about a specific product.";
  }
  if (
    /\b(ai|artificial intelligence|automat\w*|chatbot\w*|bot|workflow\w*)\b/.test(
      text,
    )
  ) {
    return "Put AI to work on the tasks slowing your team down. We can discuss chatbot experiences, connected workflows, and automation around your existing software. Start with one repetitive task and a clear goal, then agree on the right solution, human oversight, and how to measure its impact.";
  }
  if (/\b(erp|crm|integration\w*|operations?|software)\b/.test(text)) {
    return "Bring customer relationships, teams, and operations together. Solutioneers builds custom ERP, CRM, integrations, and software around your workflows. Tell us which tools you use today and where manual work or disconnected data is getting in the way.";
  }
  if (
    /\b(revenue|grow\w*|sales|lead\w*|marketing|seo|conversion\w*)\b/.test(text)
  ) {
    return "We help companies grow revenue by connecting their digital presence, marketing, and sales workflows. That could mean a better website, SEO and campaigns, or a CRM that helps your team follow up. Share your biggest growth challenge and we’ll explore a practical starting point.";
  }
  if (
    /\b(register\w*|registration|llp|ngo|private|pvt|company setup)\b/.test(
      text,
    )
  ) {
    return "We support business setup in India, including LLP, Private Limited, and NGO registration. Requirements depend on your chosen entity and circumstances. The team can help you understand the next steps, then support your brand and digital launch.";
  }
  if (/\b(logo|brand\w*|design|ux|ui)\b/.test(text)) {
    return "Make your business easier to recognise and your products easier to use. We help with logos, brand identity, UI/UX, and website design. Bring your audience, business goals, and any existing brand assets to the conversation.";
  }
  if (/\b(website\w*|web|app\w*|ecommerce|e-commerce|store)\b/.test(text)) {
    return "We design and build websites, e-commerce experiences, and custom applications. We start with your audience and business goals, then work through scope, design, development, and launch. Tell us what the site or app needs to help your customers do.";
  }
  if (/\b(service\w*|help|offer\w*|do)\b/.test(text)) {
    return "We connect business registration, brand and UI/UX design, websites and applications, digital marketing, ERP/CRM, and AI-enabled automation. You can start with one service or plan a broader transformation with the team.";
  }
  if (/\b(time|timeline|weeks?|months?|delivery|deadline)\b/.test(text)) {
    return "Timelines depend on scope, integrations, and the content or assets available. Share your target launch date in the enquiry form; the team will discuss milestones before agreeing on delivery dates.";
  }
  if (/^(hi|hello|hey|thanks|thank you)[!.\s]*$/.test(text.trim())) {
    return "Hello! I can help you explore Solutioneers’ services, AI and automation, revenue growth, or project planning. What would you like to improve in your business?";
  }
  return "I don’t have a reliable answer to that in our service guide. I can help with our services, AI and automation, growth, ERP/CRM, and project pricing. For anything more specific, use ‘Discuss with our team’ to pass your question into the enquiry form.";
}
