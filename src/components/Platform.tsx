"use client";
import {
  Fragment,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import Chatbot from "@/components/Chatbot";
import ServiceCard from "./ServiceCard";
import SiteHeader from "@/components/SiteHeader";
import ScrollEffects from "@/components/ScrollEffects";
import { HeroSolStage } from "@/components/SolFigurine";
import { serviceGroups } from "@/lib/offerings";
import IndustryCarousel from "@/components/IndustryCarousel";
import {
  LuAsterisk,
  LuBuilding2,
  LuChartNoAxesCombined,
  LuChevronDown,
  LuCodeXml,
  LuCommand,
  LuLayers,
  LuPalette,
  LuPlus,
} from "react-icons/lu";
import { products } from "@/lib/products";
import ProductCarousel from "@/components/ProductCarousel";
function GlowPhrase({ children }: { children: string }) {
  return (
    <span>
      {children.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span data-word={word}>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

const services = [
  {
    icon: LuBuilding2,
    label: "Business registration",
    title: "Start with strong foundations.",
    text: "Navigate business setup in India with support for LLP, Private Limited, and NGO registration.",
    effect: "build" as const,
    story: [
      "Ready to launch but unsure which paperwork you need?",
      "One missing document can push back your launch.",
      "We help you choose a business structure and file the right forms.",
    ],
    tags: ["LLP & Pvt. Ltd.", "NGO registration", "Business setup"],
  },
  {
    icon: LuPalette,
    label: "Brand & experience design",
    title: "Make your first impression count.",
    text: "Turn what makes your business different into an identity people recognise and experiences they enjoy.",
    effect: "palette" as const,
    story: [
      "Your website and social posts look like two different brands.",
      "Customers may scroll past you without recognising you.",
      "We give your logo, colours and layouts a consistent look.",
    ],
    tags: ["Logo & identity", "UI/UX design", "Brand strategy"],
  },
  {
    icon: LuCodeXml,
    label: "Websites & applications",
    title: "Build your digital front door.",
    text: "Thoughtful websites and custom applications that connect your business with the people who need it.",
    effect: "code" as const,
    story: [
      "Shoppers fill their carts, then leave at checkout.",
      "A confusing form can cost you a sale.",
      "We find where shoppers drop off and simplify those steps.",
    ],
    tags: ["Web development", "E-commerce", "Custom software"],
  },
  {
    icon: LuChartNoAxesCombined,
    label: "Marketing & growth",
    title: "Turn visibility into opportunity.",
    text: "Bring your brand to the right audience with a connected approach to content, search, and digital marketing.",
    effect: "growth" as const,
    story: [
      "People visit your site, but few get in touch.",
      "You could be paying for clicks from the wrong audience.",
      "We target searches your buyers make and track which ones lead to calls.",
    ],
    tags: ["SEO", "Social media", "Digital campaigns"],
  },
  {
    icon: LuLayers,
    label: "ERP, CRM & automation",
    title: "Automate the work. Unlock growth.",
    text: "Connect your teams, customer relationships, and operations with software built around the way you work.",
    effect: "connect" as const,
    story: [
      "Your sales team still copies orders between spreadsheets.",
      "One missed update can leave a customer waiting.",
      "We connect sales and inventory so each order updates both.",
    ],
    tags: ["ERP & CRM", "Integrations", "Workflow automation"],
  },
  {
    icon: LuCommand,
    label: "AI & automation consulting",
    title: "Less busywork. More momentum.",
    text: "Find where AI can make a practical difference. Explore chatbots, smarter workflows, and connected tools that give your team more time for customers.",
    effect: "flow" as const,
    story: [
      "Your team answers the same questions every day.",
      "Customers with urgent issues wait longer for help.",
      "We train an assistant on your FAQs and route complex requests to your team.",
    ],
    tags: ["AI strategy", "Chatbot experiences", "Smart workflows"],
  },
];
const faqs = [
  [
    "Where should we start with AI and automation?",
    "Start with a repetitive task or a customer experience you want to improve. We help identify a practical use case, explore integrations, and define how to measure progress before building a solution.",
  ],
  [
    "Can you help us start a business from scratch?",
    "Yes. We can help with entity registration in India, then bring your brand, website, marketing, and business software together. We will scope each stage with you before work begins.",
  ],
  [
    "Can we work with you on just one service?",
    "Absolutely. Start with a logo, website, marketing engagement, or software project. You can bring in other services whenever your business needs them.",
  ],
  [
    "Do you build custom ERP and CRM solutions?",
    "Yes. We start by understanding your workflows and existing tools, then plan the modules, integrations, and implementation around your requirements.",
  ],
  [
    "How much will my project cost?",
    "Pricing depends on scope, integrations, and delivery needs. Tell us about your goals and budget, and we will discuss a suitable approach before sharing a proposal.",
  ],
];
function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Solutioneers home">
      <LuAsterisk />
      Solutioneers<span>.</span>
    </a>
  );
}
function productHref(p: (typeof products)[number]) {
  return (
    p.url ||
    `mailto:info@solutioneers.in?subject=${encodeURIComponent(`Tell me about ${p.name}`)}`
  );
}
export default function Platform({
  onlineContactAvailable,
  articlePreview,
}: {
  onlineContactAvailable: boolean;
  articlePreview: ReactNode;
}) {
  const [step, setStep] = useState(0);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  function changeStep(next: number) {
    setStep(next);
    setStatus("idle");
    requestAnimationFrame(() => stepTitle.current?.focus());
  }
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const enquiryRef = useRef<HTMLTextAreaElement>(null);
  const submissionRef = useRef<{ payload: string; id: string } | null>(null);
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error" | "email-draft"
  >("idle");
  const [draftHref, setDraftHref] = useState("");
  const [submitError, setSubmitError] = useState("");
  function prepareEmailDraft(
    form: HTMLFormElement,
    data: Record<string, FormDataEntryValue>,
  ) {
    const service = (form.elements.namedItem("service") as HTMLSelectElement)
      .selectedOptions[0].text;
    const budget = (form.elements.namedItem("budget") as HTMLSelectElement)
      .selectedOptions[0].text;
    const subject = `Solutioneers enquiry: ${service}`;
    const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "Not provided"}\nCompany: ${data.company || "Not provided"}\nService: ${service}\nBudget: ${budget}\n\n${data.message}`;
    setDraftHref(
      `mailto:info@solutioneers.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
    setStatus("email-draft");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    if (step < 2) {
      changeStep(step + 1);
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    if (!onlineContactAvailable) {
      prepareEmailDraft(form, data);
      return;
    }
    const serviceSelect = form.elements.namedItem(
      "service",
    ) as HTMLSelectElement;
    if (data.service === "other")
      data.message = `Service: ${serviceSelect.selectedOptions[0].text}\n\n${data.message}`;
    setStatus("sending");
    setSubmitError("");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 65000);
    const payload = JSON.stringify(data);
    if (submissionRef.current?.payload !== payload) {
      submissionRef.current = { payload, id: crypto.randomUUID() };
    }
    try {
      const response = await fetch(
        process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/api/contact",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            submissionId: submissionRef.current.id,
          }),
          signal: controller.signal,
        },
      );
      const result = await response.json();
      if (result.code === "CONTACT_NOT_CONFIGURED") {
        prepareEmailDraft(form, data);
        return;
      }
      if (!response.ok || !result.success) {
        if (
          result.code === "EMAIL_DOMAIN_NOT_VERIFIED" ||
          result.code === "EMAIL_DELIVERY_FAILED"
        ) {
          setSubmitError(
            "Email delivery is temporarily unavailable. Your enquiry has not been sent.",
          );
        }
        throw new Error("Submission failed");
      }
      setStatus("success");
      setStep(0);
      form.reset();
      setEnquiryMessage("");
      submissionRef.current = null;
    } catch (error) {
      if (
        error instanceof TypeError ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        setSubmitError(
          "We couldn’t confirm delivery. Your enquiry may already have reached us. Check for a confirmation email before retrying.",
        );
      }
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <ScrollEffects />
      <main id="main">
        <HeroSolStage onActivate={() => setChatOpen(true)}>
          <div>
            <p className="eyebrow">
              <span />
              YOUR GROWTH. OUR ENGINEERING.
            </p>
            <h1>
              Grow revenue.
              <br />
              Work smarter.
              <br />
              <em>Build with AI.</em>
            </h1>
            <p className="hero-description">
              We help companies grow revenue with better digital experiences,
              connected software, and practical AI. From your first registration
              to your next transformation, let’s build a business that works
              smarter.
            </p>
            <div className="hero-actions">
              <a className="button" href="#contact">
                Build with us <LuPlus />
              </a>
              <a className="text-link" href="#services">
                Explore our services <LuChevronDown />
              </a>
            </div>
            <div className="hero-note">
              <LuChartNoAxesCombined aria-hidden="true" />
              AI-powered possibilities. Automation that moves you forward.
            </div>
          </div>
        </HeroSolStage>
        <section className="section shell" id="services">
          <div className="section-heading">
            <div>
              <p className="eyebrow">WHAT WE DO</p>
              <h2>
                Everything you need.
                <br />
                <span>Connected by one team.</span>
              </h2>
            </div>
            <p>
              Less juggling between vendors.
              <br />
              More moving your business forward.
              <br />
              Find the right support for your next step.
            </p>
          </div>
          <div className="services-grid">
            {services.map(({ icon: Icon, ...s }, index) => (
              <ServiceCard
                key={s.label}
                icon={<Icon />}
                {...s}
                href={`/services/${serviceGroups[[0, 1, 2, 1, 4, 3][index]].slug}`}
              />
            ))}
          </div>
        </section>
        <section className="about-section" id="about">
          <div className="shell about-grid">
            <div>
              <p className="eyebrow">THE SOLUTIONEERS WAY</p>
              <h2
                className="about-intro"
                aria-label="We see the whole picture. Then build it."
              >
                We see the
                <br />
                whole picture.
                <br />
                <em aria-hidden="true">
                  {Array.from("Then build it.", (letter, index) => (
                    <span
                      key={index}
                      style={{ animationDelay: `${1000 + index * 55}ms` }}
                    >
                      {letter}
                    </span>
                  ))}
                </em>
              </h2>
            </div>
            <div className="about-copy">
              <p className="large-copy">
                A great business needs more than a great website. It needs the{" "}
                <GlowPhrase>right foundations</GlowPhrase>, a{" "}
                <GlowPhrase>clear identity</GlowPhrase>, and{" "}
                <GlowPhrase>systems that work together</GlowPhrase>.
              </p>
              <p>
                That’s why Solutioneers brings business setup, creative
                thinking, and software engineering under one roof. Whether
                you’re a founder starting out, an NGO making a difference, or an
                established organisation ready to evolve — we meet you where you
                are.
              </p>
              <div className="principles">
                {[
                  "Your goals, before our tools",
                  "One team, from idea to implementation",
                  "Practical solutions, built around you",
                ].map((t) => (
                  <div key={t}>
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path pathLength="1" d="M4 12l5 5L20 6" />
                    </svg>
                    {t}
                  </div>
                ))}
              </div>
              <a className="text-link" href="#contact">
                Meet your next technology partner <LuPlus />
              </a>
            </div>
          </div>
        </section>
        <section className="section shell" id="products">
          <div className="section-heading">
            <div>
              <p className="eyebrow">BUILT BY SOLUTIONEERS</p>
              <h2>Solutioneers Ecosystem</h2>
            </div>
            <p>
              Explore the products in our ecosystem.
              <br />
              Different ideas. The same drive
              <br />
              to make technology useful.
            </p>
          </div>
          <ProductCarousel
            onEnquire={(p) => {
              window.location.href = productHref(p);
            }}
          />
        </section>
        <section className="section process-section" id="process">
          <div className="shell">
            <div className="section-heading">
              <div>
                <p className="eyebrow">HOW WE WORK</p>
                <h2>
                  A clear path.
                  <br />
                  <span>A shared destination.</span>
                </h2>
              </div>
              <p>
                No unnecessary complexity.
                <br />
                Just a thoughtful process that keeps
                <br />
                you involved, from day one.
              </p>
            </div>
            <div className="process-grid">
              {[
                {
                  label: "Discover",
                  text: "We listen, ask questions, and get to know your business, your challenges, and where you want to go.",
                  icon: LuCommand,
                },
                {
                  label: "Define",
                  text: "Together, we map the scope, priorities, and milestones. You know what we’re building and why.",
                  icon: LuLayers,
                },
                {
                  label: "Deliver",
                  text: "We design, build, and refine with your feedback. Progress stays visible along the way.",
                  icon: LuCodeXml,
                },
                {
                  label: "Evolve",
                  text: "Launch is a beginning. We help you plan improvements and support your next stage of growth.",
                  icon: LuChartNoAxesCombined,
                },
              ].map(({ label, text, icon: Icon }) => (
                <article key={label}>
                  <div className="process-icon">
                    <Icon />
                  </div>
                  <h3>{label}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section shell faq-section" id="faq">
          <div>
            <p className="eyebrow">A LITTLE MORE CLARITY</p>
            <h2>
              Good questions.
              <br />
              <span>Straight answers.</span>
            </h2>
            <a className="text-link" href="mailto:info@solutioneers.in">
              Ask us something else <LuPlus />
            </a>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <LuPlus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="contact-section" id="contact">
          <div className="shell contact-grid">
            <div>
              <p className="eyebrow">LET’S MAKE IT HAPPEN</p>
              <h2 className="contact-headlines">
                <span>
                  Your next chapter<br />
                  starts with<br />
                  <em>a conversation.</em>
                </span>
                <span aria-hidden="true">
                  From idea to<br />
                  first draft<br />
                  <em>in days.</em>
                </span>
                <span aria-hidden="true">
                  Agile sprints.<br />
                  Weekly reports.<br />
                  <em>We ship often.</em>
                </span>
              </h2>
              <p className="contact-messages">
                <span>Have an idea? Let’s talk.</span>
                <span>Your first consultation is on us.</span>
                <span>Get your first draft in days, not weeks.</span>
                <span>Start free.</span>
                <span>Connect with your team anytime.</span>
                <span>Continuous delivery brings you each update as it’s ready.</span>
              </p>
              <a className="contact-email" href="mailto:info@solutioneers.in">
                info@solutioneers.in
              </a>
              <a className="phone-link" href="tel:+917376700783">
                +91 73767 00783
              </a>
              <span className="contact-note">
                Business, design, and technology. All connected.
              </span>
            </div>
            <form className="contact-form" onSubmit={submit}>
              <span className="contact-progress">Step {step + 1} of 3</span>
              <h3 ref={stepTitle} tabIndex={-1}>
                {
                  [
                    "What are you looking to build?",
                    "How can we reach you?",
                    "Organisation and budget",
                  ][step]
                }
              </h3>
              <div hidden={step !== 0}>
                <label>
                  A little about your project *
                  <textarea
                    ref={enquiryRef}
                    name="message"
                    value={enquiryMessage}
                    onChange={(event) => setEnquiryMessage(event.target.value)}
                    placeholder="What are you looking to build or improve?"
                    required={step === 0}
                    rows={4}
                    maxLength={5000}
                  />
                </label>
                <label>
                  I’m interested in *
                  <select name="service" required={step === 0} defaultValue="">
                    <option value="" disabled>
                      Select a service
                    </option>
                    <option value="other">Business registration</option>
                    <option value="ui-ux-design">Brand & UI/UX design</option>
                    <option value="web-development">Website development</option>
                    <option value="mobile-app-development">
                      Application development
                    </option>
                    <option value="digital-marketing">Digital marketing</option>
                    <option value="seo-services">SEO services</option>
                    <option value="other">ERP, CRM & custom software</option>
                    <option value="other">AI & automation</option>
                    <option value="devops-devsecops">DevOps & DevSecOps</option>
                    <option value="security-audit">Security Audit</option>
                    <option value="data-science">Data Science</option>
                    <option value="machine-learning">Machine Learning</option>
                  </select>
                </label>
              </div>
              <div hidden={step !== 1}>
                <div className="form-row">
                  <label>
                    Your name *
                    <input
                      name="name"
                      autoComplete="name"
                      placeholder="Full name"
                      required={step === 1}
                      maxLength={100}
                    />
                  </label>
                  <label>
                    Email address *
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      required={step === 1}
                      maxLength={254}
                    />
                  </label>
                </div>
                <label>
                  Phone number
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    placeholder="Include country code"
                    maxLength={32}
                  />
                </label>
              </div>
              <div hidden={step !== 2}>
                <label>
                  Company / organisation
                  <input
                    name="company"
                    autoComplete="organization"
                    placeholder="Your organisation’s name"
                    maxLength={200}
                  />
                </label>
                <label>
                  Estimated budget *
                  <select name="budget" required={step === 2} defaultValue="">
                    <option value="" disabled>
                      Select a range
                    </option>
                    <option value="under-25k">Under ₹25,000</option>
                    <option value="25k-50k">₹25,000–₹50,000</option>
                    <option value="50k-100k">₹50,000–₹1,00,000</option>
                    <option value="100k-300k">₹1,00,000–₹3,00,000</option>
                    <option value="over-300k">₹3,00,000+</option>
                    <option value="not-sure">Let’s figure it out</option>
                  </select>
                </label>
              </div>
              <p className="form-note">
                {onlineContactAvailable
                  ? "We’ll use these details to respond to your enquiry."
                  : "Online delivery is being set up. We’ll prepare a prefilled email for you to send."}
              </p>
              <div className="contact-actions">
                {step > 0 && (
                  <button
                    type="button"
                    disabled={status === "sending"}
                    onClick={() => changeStep(step - 1)}
                  >
                    Back
                  </button>
                )}
                <button
                  className="button"
                  type="submit"
                  disabled={status === "sending"}
                >
                  {status === "sending"
                    ? "Sending your enquiry…"
                    : ["Start the conversation", "Next", "Submit to Team"][
                        step
                      ]}
                  <LuPlus />
                </button>
              </div>
              <div aria-live="polite" role="status">
                {status === "success" && (
                  <p className="form-success">
                    Thank you! Your enquiry has been received. We’ll be in
                    touch.
                  </p>
                )}
                {status === "error" && (
                  <p className="form-error">
                    {submitError || "We couldn’t send your enquiry."} Your
                    details are still here — please try again or{" "}
                    <a href="mailto:info@solutioneers.in">email us directly</a>.
                  </p>
                )}
                {status === "email-draft" && (
                  <p className="form-draft">
                    Your details are ready.{" "}
                    <a href={draftHref}>Open the prefilled email</a> and send it
                    from your email app. This form has not sent it for you.
                  </p>
                )}
              </div>
            </form>
          </div>
        </section>
        <section className="section shell" id="insights">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE SOLUTIONEERS JOURNAL</p>
              <h2>
                Ideas for your
                <br />
                <em>next move.</em>
              </h2>
            </div>
            <Link className="text-link" href="/articles">
              Explore all articles <LuPlus />
            </Link>
          </div>
          {articlePreview}
        </section>
        <section className="section industries-section" id="industries">
          <div className="shell">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR WORLD. OUR NEXT CHALLENGE.</p>
                <h2>
                  Different industries.
                  <br />
                  <em>Shared ambition.</em>
                </h2>
              </div>
              <p>
                Technology starts with understanding your business. Explore the
                possibilities for your industry.
              </p>
            </div>
            <IndustryCarousel />
          </div>
        </section>
      </main>
      <footer className="site-footer shell">
        <div className="footer-top">
          <div>
            <Brand />
            <p>
              Ideas into businesses.
              <br />
              Businesses into possibilities.
            </p>
          </div>
          <div>
            <h3>Explore</h3>
            <a href="#services">Our services</a>
            <a href="#about">About Solutioneers</a>
            <a href="#process">Our approach</a>
            <a href="#faq">FAQs</a>
          </div>
          <div>
            <h3>Our ecosystem</h3>
            {products.map((p) => (
              <a
                key={p.name}
                href={productHref(p)}
                target={p.url ? "_blank" : undefined}
                rel={p.url ? "noopener noreferrer" : undefined}
              >
                {p.name}
              </a>
            ))}
          </div>
          <div>
            <h3>Let’s connect</h3>
            <a href="mailto:info@solutioneers.in">info@solutioneers.in</a>
            <a href="tel:+917376700783">+91 73767 00783</a>
            <p>
              We help companies grow revenue.
              <br />
              AI. Automation. Real progress.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Solutioneers. All rights reserved.
          </span>
          <span>Built with purpose. By Solutioneers.</span>
          <a href="#home">Back to top</a>
        </div>
      </footer>
      <Chatbot
        open={chatOpen}
        onOpenChange={setChatOpen}
        onlineContactAvailable={onlineContactAvailable}
        onEnquire={(message) => {
          setStep(0);
          setEnquiryMessage((previous) =>
            previous ? `${previous}\n\n${message}`.slice(0, 5000) : message,
          );
          setStatus("idle");
          document.getElementById("contact")?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
          });
          requestAnimationFrame(() =>
            enquiryRef.current?.focus({ preventScroll: true }),
          );
        }}
      />
    </>
  );
}
