// Standard scopes for a fit check. These are not claims of packaged inventory.
export type ModuleSpec = readonly [name: string, scope: string];
export const standardModules: Record<string, readonly ModuleSpec[]> = {
  manufacturing: [
    [
      "Bill of materials (BOM)",
      "Define components, quantities, revisions and substitutes for each finished product.",
    ],
    [
      "Material requirements planning (MRP)",
      "Calculate purchase and production needs from orders, stock and supplier lead times.",
    ],
    [
      "Production planning & work orders",
      "Schedule jobs by work centre, issue job cards and record shift output.",
    ],
    [
      "Warehouse & batch tracking",
      "Scan receipts, issue materials and trace batches from supplier to dispatch.",
    ],
    [
      "Quality management (QMS)",
      "Record inspections, quarantine failed lots and assign corrective actions.",
    ],
    [
      "Maintenance management (CMMS)",
      "Schedule preventive service, assign breakdown tickets and track spare parts.",
    ],
  ],
  healthcare: [
    [
      "Appointment scheduling",
      "Manage practitioner calendars, appointment reminders, cancellations and waitlists.",
    ],
    [
      "Front desk & OPD queue",
      "Register visits, issue tokens and display queue status by department.",
    ],
    [
      "Electronic medical records (EMR)",
      "Organise visit histories, staff permissions and access logs.",
    ],
    [
      "Laboratory information system",
      "Track sample collection, processing status and authorised report release.",
    ],
    [
      "Pharmacy inventory",
      "Track batch numbers, expiry dates, stock levels and purchase requests.",
    ],
    [
      "Billing & claims",
      "Prepare itemised invoices and track payments and claim status.",
    ],
  ],
  "financial-services": [
    [
      "Client onboarding & KYC",
      "Collect documents, assign reviewers and track outstanding checks.",
    ],
    [
      "Loan origination",
      "Route applications through document review, approval and disbursement tracking.",
    ],
    [
      "Client relationship management",
      "Assign leads, log meetings and schedule advisor follow-ups.",
    ],
    [
      "Policy administration",
      "Track policy records, renewals and service requests.",
    ],
    [
      "Payment reconciliation",
      "Match transaction files to ledger entries and queue exceptions for review.",
    ],
    [
      "Document management",
      "Control document versions, permissions, approvals and audit history.",
    ],
  ],
  logistics: [
    [
      "Transport management (TMS)",
      "Plan freight movements, assign carriers and reconcile trip costs.",
    ],
    [
      "Warehouse management (WMS)",
      "Direct put-away, bin transfers, picking and packing with barcode scans.",
    ],
    [
      "Fleet management",
      "Manage vehicles, drivers, fuel logs and maintenance schedules.",
    ],
    [
      "Route planning & dispatch",
      "Group stops by delivery window, capacity and driver availability.",
    ],
    [
      "Electronic proof of delivery",
      "Capture delivery acknowledgements and route exceptions to the dispatch team.",
    ],
    [
      "Freight billing",
      "Apply rate cards, check surcharges and invoice completed shipments.",
    ],
  ],
  "retail-and-ecommerce": [
    [
      "Point of sale (POS)",
      "Handle counter sales, discounts, receipts and returns across branches.",
    ],
    [
      "Product catalogue (PIM)",
      "Maintain variants, images and product attributes for each sales channel.",
    ],
    [
      "Omnichannel inventory",
      "Sync stock reservations and availability across stores and marketplaces.",
    ],
    [
      "Order management (OMS)",
      "Route orders to fulfilment locations and track split shipments.",
    ],
    [
      "Loyalty & rewards",
      "Manage points, membership tiers, vouchers and redemption history.",
    ],
    [
      "Returns & exchanges",
      "Validate eligibility, schedule pickups and track refunds or replacements.",
    ],
  ],
  education: [
    [
      "Admissions management",
      "Track enquiries, applications, document checks and enrolment.",
    ],
    [
      "Student information system",
      "Manage student records, class assignments and authorised guardian access.",
    ],
    [
      "Learning management (LMS)",
      "Publish courses, distribute assignments and track learner progress.",
    ],
    [
      "Attendance & timetables",
      "Build schedules, record attendance and notify guardians of absences.",
    ],
    [
      "Fee management",
      "Schedule instalments, record concessions and generate receipts.",
    ],
    [
      "Exams & report cards",
      "Schedule tests, collect marks and publish reviewed results.",
    ],
  ],
  "professional-services": [
    [
      "Proposal & pipeline CRM",
      "Track opportunities, prepare proposals and schedule follow-ups.",
    ],
    [
      "Project management",
      "Assign milestones, deadlines, dependencies and client approvals.",
    ],
    [
      "Time & expense tracking",
      "Capture billable hours, receipts and manager approvals by engagement.",
    ],
    [
      "Client portal",
      "Exchange files, collect feedback and display delivery milestones.",
    ],
    [
      "Resource planning",
      "Match staff availability and skills to upcoming client work.",
    ],
    [
      "Retainer billing",
      "Track included hours, extra work, recurring invoices and collections.",
    ],
  ],
  hospitality: [
    [
      "Property management (PMS)",
      "Manage room allocation, check-in, guest folios and check-out.",
    ],
    [
      "Channel manager",
      "Synchronise rates and room availability across booking channels.",
    ],
    [
      "Direct booking engine",
      "Show live availability, take reservations and send confirmations.",
    ],
    [
      "Housekeeping",
      "Assign room cleaning, inspections and maintenance requests by shift.",
    ],
    [
      "Restaurant POS",
      "Take table orders, send kitchen tickets and post charges to rooms.",
    ],
    [
      "Events & banquets",
      "Reserve venues, prepare packages and coordinate event schedules.",
    ],
  ],
  wellness: [
    [
      "Appointment calendar",
      "Book treatments by staff availability, room and service duration.",
    ],
    [
      "Memberships & packages",
      "Manage session credits, renewals, freezes and expiry reminders.",
    ],
    [
      "Salon & spa POS",
      "Bill services and retail items together and issue receipts.",
    ],
    [
      "Staff rostering",
      "Plan shifts, leave and appointment capacity by location.",
    ],
    [
      "Consumables inventory",
      "Record product usage per service and flag low supplies.",
    ],
    [
      "Client retention",
      "Schedule opt-in follow-ups, rebooking reminders and loyalty offers.",
    ],
  ],
  nonprofits: [
    [
      "Donor management",
      "Record contributions, preferences and donor communication history.",
    ],
    [
      "Donation processing",
      "Collect one-time or recurring gifts and reconcile acknowledgements.",
    ],
    [
      "Grant tracking",
      "Track funding milestones, spending categories and reporting deadlines.",
    ],
    [
      "Volunteer coordination",
      "Manage sign-ups, orientation, shifts and volunteer hours.",
    ],
    [
      "Programme monitoring",
      "Capture field activity offline and consolidate outcome indicators.",
    ],
    [
      "Beneficiary case management",
      "Assign case owners, restrict record access and track follow-ups.",
    ],
  ],
  "business-foundations": [
    [
      "Entity registration",
      "Organise entity selection, incorporation paperwork and filing milestones.",
    ],
    [
      "Founder document collection",
      "Collect required records and flag missing signatures for review.",
    ],
    [
      "Business launch checklist",
      "Assign setup tasks, dependencies and owners across the launch team.",
    ],
    [
      "Compliance calendar",
      "Track recurring deadlines and assign reviews to designated professionals.",
    ],
    [
      "Business email setup",
      "Configure domain email, shared inboxes and staff accounts.",
    ],
    [
      "Starter website",
      "Publish core services, contact details and a working enquiry form.",
    ],
  ],
  "brand-and-growth": [
    [
      "Brand identity kit",
      "Create logo variants, colours, typography and usage guidelines.",
    ],
    [
      "Design system",
      "Create reusable interface components with documented states and spacing.",
    ],
    [
      "Landing pages",
      "Build campaign pages with enquiry forms and conversion tracking.",
    ],
    [
      "Local search optimisation",
      "Organise business listings, location pages and local search reporting.",
    ],
    [
      "Campaign analytics",
      "Connect lead sources to bookings and sales in one dashboard.",
    ],
    [
      "Email campaigns",
      "Set up audience segments, opt-in journeys and campaign reporting.",
    ],
  ],
  "custom-software": [
    [
      "Customer portal",
      "Provide account access, document exchange and service request tracking.",
    ],
    [
      "Approval workflows",
      "Route requests by role and value with escalation and decision history.",
    ],
    [
      "Field service app",
      "Assign visits, capture job notes offline and sync completion reports.",
    ],
    [
      "API integration",
      "Map records between applications and handle retries and failed syncs.",
    ],
    [
      "Reporting dashboard",
      "Combine operational data into filtered reports and scheduled exports.",
    ],
    [
      "Access management",
      "Configure sign-in, user roles, permissions and activity history.",
    ],
  ],
  "ai-and-automation": [
    [
      "Customer support assistant",
      "Answer from approved FAQs and hand uncertain cases to staff.",
    ],
    [
      "Knowledge search (RAG)",
      "Search permitted documents and return answers with source references.",
    ],
    [
      "Document extraction",
      "Turn invoices and forms into structured records for human review.",
    ],
    [
      "Inbox triage",
      "Classify messages, flag priority items and route them to the right queue.",
    ],
    [
      "Workflow automation",
      "Trigger tasks across business tools with approval and exception handling.",
    ],
    [
      "Call summaries",
      "Summarise approved transcripts and prepare follow-up tasks for review.",
    ],
  ],
  "erp-and-crm": [
    [
      "Sales CRM",
      "Manage leads, opportunities, quotations and follow-up reminders.",
    ],
    [
      "Procurement",
      "Link purchase requests, approvals, orders and goods receipts.",
    ],
    [
      "Inventory management",
      "Manage warehouses, stock transfers, reservations and reorder levels.",
    ],
    [
      "Finance & accounts",
      "Track invoices, receivables, payables and bank reconciliation.",
    ],
    [
      "HR & payroll",
      "Manage staff records, attendance, leave and payroll inputs.",
    ],
    [
      "Service desk",
      "Route tickets by priority and track resolution deadlines and escalations.",
    ],
  ],
  ecommerce: [
    [
      "Storefront & catalogue",
      "Manage collections, variants, product filters and promotions.",
    ],
    [
      "Cart & checkout",
      "Offer guest checkout, shipping estimates and payment options.",
    ],
    [
      "Payment integration",
      "Connect payment gateways, verify order status and handle refunds.",
    ],
    [
      "Shipping integration",
      "Compare courier rates, print labels and send tracking updates.",
    ],
    [
      "Marketplace sync",
      "Synchronise listings, orders and inventory across marketplaces.",
    ],
    [
      "Returns portal",
      "Let customers request exchanges, schedule pickups and track refunds.",
    ],
  ],
};
