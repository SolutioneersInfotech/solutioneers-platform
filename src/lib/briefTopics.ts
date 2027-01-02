import { standardModules } from "./standardModules";
import { industries, serviceGroups } from "./offerings";
import { industryCases } from "./industryCases";
import { serviceCases } from "./serviceCases";
import type { Topic, Scenario } from "./brief";

const cases: Record<string, readonly Scenario[]> = {
  ...industryCases,
  ...serviceCases,
};
const pilots: Record<string, string> = {
  manufacturing:
    "Pick one production line and one shift. Compare five jobs before and after the change, then review the exceptions with the shift lead.",
  healthcare:
    "Start at one clinic desk with fictional records. Check the handoff with reception staff before testing a small batch of bookings.",
  "financial-services":
    "Use five fictional client files with a relationship manager. Include a missing document and a late follow-up to test the exception path.",
  logistics:
    "Try one depot and one route. Compare the next ten dispatches with last week’s and review exceptions with the dispatcher.",
  "retail-and-ecommerce":
    "Choose one store and one product range. Compare a week of orders across the till and online store, including one return.",
  education:
    "Test with a single course and sample student records. Ask the administrator to check missed notices and duplicate entries.",
  "professional-services":
    "Run one client engagement through the revised process. Compare it with a similar completed project and review gaps with the account lead.",
  hospitality:
    "Try one front-desk shift. Trace ten guest requests from first contact to resolution, including one shift handover.",
  wellness:
    "Test at one location over two comparable weekends. Ask the booking team to review missed opportunities and exceptions.",
  nonprofits:
    "Choose one programme and a small volunteer team. Compare two reporting cycles and record where manual follow-up is still needed.",
  "business-foundations":
    "Use one launch milestone. Assign an owner to each dependency, then walk through a missing document or delayed approval.",
  "brand-and-growth":
    "Try one offer with a single audience. Compare the existing page with a revised version and ask visitors what they would do next.",
  "custom-software":
    "Prototype one task with three team members. Time the current process, then repeat it in the prototype and record errors.",
  "ai-and-automation":
    "Use ten anonymised examples, including two exceptions. Have a human reviewer compare proposed outputs against the current process before any live action.",
  "erp-and-crm":
    "Run five sample records through two connected teams. Compare both systems after an edit, a cancellation and a normal handoff.",
  ecommerce:
    "Use a test catalogue and trace one order through checkout, stock allocation and return. Compare the steps with the existing store.",
};
export function findTopic(slug: unknown): Topic | undefined {
  const item = [...industries, ...serviceGroups].find(
    (entry) => entry.slug === slug,
  );
  if (
    item &&
    cases[item.slug] &&
    pilots[item.slug] &&
    standardModules[item.slug]
  )
    return {
      slug: item.slug,
      title: item.title,
      pilot: pilots[item.slug],
      modules: standardModules[item.slug],
      cases: cases[item.slug],
    };
}
