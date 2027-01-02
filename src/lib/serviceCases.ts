export const serviceCases = {
  "business-foundations": [
    [
      "Founders keep resending the same paperwork",
      "Create one document checklist for each founder. Assign a reviewer, flag missing items and reuse approved details in each filing.",
      "Repeat document requests",
    ],
    [
      "Nobody knows what’s holding up the launch",
      "Put registration, banking and launch tasks on a shared timeline. Show dependencies and notify the next owner when a task clears.",
      "Days blocked before launch",
    ],
    [
      "New enquiries get lost after launch",
      "Connect the launch site to a shared inbox. Give each enquiry an owner and a follow-up date before the team goes live.",
      "Time to first response",
    ],
  ],
  "brand-and-growth": [
    [
      "Search traffic rarely turns into calls",
      "Match each high-intent search to a page that answers the buyer’s question. Track calls and bookings by search term.",
      "Qualified calls per 100 visits",
    ],
    [
      "Your shop and website look unrelated",
      "Audit signs, packaging and social posts side by side. Build a shared kit of logo variants, colours and templates your team can reuse.",
      "Time to publish a campaign",
    ],
    [
      "Visitors can’t tell which service fits",
      "Replace internal product names with customer scenarios. Test whether first-time visitors can pick the right service and request a quote.",
      "Completed quote requests",
    ],
  ],
  "custom-software": [
    [
      "Field staff retype notes at the office",
      "Let technicians capture photos and job notes offline. Sync each visit once connectivity returns and flag conflicting edits for review.",
      "Minutes spent retyping each visit",
    ],
    [
      "Approvals disappear into email threads",
      "Give requests a status, owner and deadline. Route overdue items to a backup reviewer and record each decision.",
      "Median approval time",
    ],
    [
      "Customers call for every progress update",
      "Build a portal that reads milestones from your existing system and shows each customer only their own requests and next actions.",
      "Status calls per active project",
    ],
  ],
  "ai-and-automation": [
    [
      "Support repeats the same answers all day",
      "Draft replies from approved FAQs with source links. Send uncertain questions to an agent with the conversation attached.",
      "Time to answer routine questions",
    ],
    [
      "Staff hunt through outdated policy documents",
      "Index the latest approved documents by team permissions. Return the relevant paragraph and version, or refer the question to the policy owner.",
      "Time to find a verified answer",
    ],
    [
      "Invoices pile up for manual entry",
      "Extract invoice lines into a review queue, compare them to purchase orders and highlight mismatches before a person approves posting.",
      "Corrections per 100 invoices",
    ],
  ],
  "erp-and-crm": [
    [
      "Accepted quotes never reach operations",
      "Convert approved quotes into work orders with quantities, dates and a named owner. Flag missing details before scheduling.",
      "Time from approval to scheduling",
    ],
    [
      "Sales promises stock that’s already committed",
      "Show available units after reservations in the CRM. Release holds on cancelled orders and flag shortages for purchasing.",
      "Orders delayed by stock shortages",
    ],
    [
      "Warm leads go cold between sales calls",
      "Assign every enquiry to a rep, schedule the next contact and surface overdue follow-ups in the morning sales view.",
      "Leads without a next action",
    ],
  ],
  ecommerce: [
    [
      "Shoppers leave when delivery fees appear",
      "Estimate shipping from the postcode on the product page, offer guest checkout and track where shoppers leave.",
      "Completed checkouts per 100 carts",
    ],
    [
      "Two channels sell the last unit",
      "Reserve stock when an order is confirmed and sync quantities across storefronts. Send failed updates to a reconciliation queue.",
      "Cancellations caused by overselling",
    ],
    [
      "Returns trigger long support threads",
      "Let buyers select an order item and return reason. Send exceptions to staff and show the buyer the latest pickup and refund status.",
      "Support messages per return",
    ],
  ],
} as const;
