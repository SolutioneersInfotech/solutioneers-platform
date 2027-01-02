export const industryCases = {
  healthcare: [
    [
      "The front desk misses calls every morning",
      "A WhatsApp booking bot shares open doctor slots and captures patient contact details. Complex reschedule requests or urgent queries transfer directly to the front-desk receptionist.",
      "Morning call queue abandonment rate",
    ],
    [
      "Patients repeatedly call asking for lab report status",
      "Lab software sends automated WhatsApp alerts once reports are ready for pickup. Questions about report details route straight to the clinic desk to book a doctor call.",
      "Inbound report status enquiry volume",
    ],
    [
      "Follow-up visits drop off after initial consultations",
      "Scheduled reminders prompt patients to confirm upcoming follow-up dates via SMS or WhatsApp. Any cancellation or timing request alerts the clinic coordinator to rebook personally.",
      "Confirmed follow-up appointment share",
    ],
  ],
  "financial-services": [
    [
      "Client KYC documents scatter across email and WhatsApp",
      "An intake portal collects PAN, address proof, and forms against a checklist with status alerts. Incomplete or mismatched files queue for a relationship manager to verify.",
      "Document collection turnaround time",
    ],
    [
      "Policy and SIP renewal dates slip past staff",
      "A CRM workflow flags upcoming renewal dates thirty days early and drafts polite client reminders. Clients asking for changes connect directly with their assigned adviser.",
      "Timely renewal follow-up rate",
    ],
    [
      "New enquiries wait days for initial callback scheduling",
      "Website enquiry forms capture basic service interest and offer calendar slots automatically. Qualified leads land in a shared queue for an advisor to call and discuss.",
      "Lead to first callback time",
    ],
  ],
  manufacturing: [
    [
      "A shift starts before anyone spots missing materials",
      "Scan materials as they leave the store. When available stock falls below the next shift’s needs, alert the buyer with a draft reorder for approval.",
      "Hours lost to missing materials",
    ],
    [
      "Sales keeps calling the floor for order updates",
      "Floor supervisors tap job-card milestones on a tablet to update a shared order tracker. Delayed batches flag the production planner to update the customer directly.",
      "Time to answer order enquiries",
    ],
    [
      "Yesterday’s shift report arrives after today’s planning meeting",
      "Shift leads enter batch output and scrap counts in a simple mobile form synced to daily reports. Recurring machine downtime patterns escalate to the plant supervisor.",
      "Time to publish shift reports",
    ],
  ],
  logistics: [
    [
      "Clients keep calling drivers for live delivery updates",
      "Dispatch check-ins push milestone updates via WhatsApp at loading, transit, and arrival points. Route delays or detention issues route immediately to the dispatch desk.",
      "Inbound shipment status call volume",
    ],
    [
      "Signed delivery challans take days to reach billing",
      "Drivers upload photos of signed LR copies and challans through a mobile link after drop-off. Blurred images or shortage remarks flag the billing executive for verification.",
      "Delivery to invoice submission time",
    ],
    [
      "Fleet maintenance and permit renewals get missed frequently",
      "A fleet tracker logs odometer readings and sends alerts before service or permit expiry dates. Workshop booking and vehicle reassignment remain with the fleet manager.",
      "Scheduled vehicle servicing adherence rate",
    ],
  ],
  "retail-and-ecommerce": [
    [
      "Online orders oversell items already sold in store",
      "POS billing syncs inventory counts with the online catalogue after every checkout. Low-stock alerts and supplier restock decisions hand off to the store manager.",
      "Out of stock order cancellations",
    ],
    [
      "WhatsApp product queries pile up unanswered after hours",
      "An automated catalogue assistant shares prices, sizes, and store timings on WhatsApp. Bulk order requests or custom tailoring questions pass directly to a sales associate.",
      "First response time on WhatsApp",
    ],
    [
      "Cash on delivery returns create messy manual reconciliations",
      "Automated WhatsApp confirmation messages verify COD orders before dispatch and log courier return scans. Repeated failed deliveries escalate to a support executive for a call.",
      "Cash on delivery return rate",
    ],
  ],
  education: [
    [
      "Admission leads go cold across spreadsheets and WhatsApp",
      "Enquiry forms send course brochures and batch schedules automatically while logging every prospect in one CRM. Parents seeking fee or campus details connect with an admissions counsellor.",
      "Enquiry to counselling conversion time",
    ],
    [
      "Fee instalment reminders consume hours of office calling",
      "Scheduled SMS and WhatsApp notices share upcoming fee dates and digital payment receipts automatically. Requests for instalment extensions route to the accounts officer for personal review.",
      "Staff hours spent on reminders",
    ],
    [
      "Parents miss attendance updates and exam timetable notices",
      "Teachers mark daily attendance in a mobile app that sends same-day absence alerts to parents. Follow-up conversations on recurring absences stay with the class teacher.",
      "Parent notice acknowledgement rate",
    ],
  ],
  "professional-services": [
    [
      "Client document chases delay monthly filing and reviews",
      "A client portal sends structured monthly checklists with automated reminders for pending statements and invoices. Missing or unclear uploads alert the assigned manager to follow up.",
      "On-time client document submission rate",
    ],
    [
      "Project updates live inside scattered personal chat threads",
      "A shared workspace tracks client deliverables, approvals, and review dates in one place. Scope change requests route directly to the engagement lead for human discussion.",
      "Weekly internal status meeting hours",
    ],
    [
      "Incoming website briefs lack detail for initial scoping",
      "A structured intake form captures project goals, timeline, and contact info before booking an intro slot. Every submitted brief goes straight to a partner for evaluation.",
      "Lead qualification turnaround time",
    ],
  ],
  hospitality: [
    [
      "Direct room enquiries wait too long on WhatsApp",
      "A booking assistant replies immediately with room options, tariffs, and check-in rules on WhatsApp. Group bookings or special stay requests hand over to the reservations desk.",
      "Direct booking enquiry response time",
    ],
    [
      "Housekeeping and maintenance requests get lost on intercoms",
      "Front-desk staff log guest room requests in a mobile board that notifies housekeeping or technicians. Unresolved tickets after twenty minutes escalate to the duty manager.",
      "Guest service request resolution time",
    ],
    [
      "Banquet and event leads slip without structured follow-up",
      "Event enquiry forms capture dates, guest counts, and menu preferences into one pipeline with reminders. Site visits and custom packages transfer directly to the events coordinator.",
      "Event enquiry follow-up completion rate",
    ],
  ],
  wellness: [
    [
      "Peak weekend slots sit empty after silent no-shows",
      "Automated WhatsApp reminders confirm appointments a day ahead and open cancelled slots to waitlisted clients. Reschedule requests for bundled sessions route to the studio reception.",
      "Weekly appointment no-show rate",
    ],
    [
      "Membership and package renewals happen only by chance",
      "A booking CRM tracks remaining session credits and sends gentle renewal nudges before expiry. Clients wanting plan adjustments connect with the studio manager directly.",
      "Package renewal enquiry rate",
    ],
    [
      "Walk-in prospects ask repetitive pricing and timing questions",
      "A web and WhatsApp menu lists services, durations, and available stylists or trainers with booking links. Specific service suitability questions hand off to a staff specialist.",
      "Self-booked appointment share",
    ],
  ],
  nonprofits: [
    [
      "Donor receipts and thank-you notes take weeks manually",
      "Donation forms log contributor details and generate draft acknowledgement letters and receipt records automatically. High-value or corporate donor queries route to the fundraising coordinator.",
      "Donation receipt dispatch time",
    ],
    [
      "Field programme data stays trapped in notebook sheets",
      "Field workers submit attendance and distribution counts through an offline-friendly mobile form synced to dashboards. Unusual gaps or urgent community needs alert the programme manager.",
      "Monthly programme report preparation time",
    ],
    [
      "Volunteer sign-ups drop off before orientation begins",
      "Online registration shares orientation schedules and role guides automatically while tracking confirmations. Volunteers asking about local field placements connect directly with the volunteer coordinator.",
      "Registered volunteer orientation turnout rate",
    ],
  ],
} as const;
