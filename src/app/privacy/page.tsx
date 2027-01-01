import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";

export const metadata: Metadata = {
  title: "Privacy Policy | Solutioneers",
  description:
    "Privacy Policy for Solutioneers Infotech Pvt. Ltd. (solutioneers.in), centralized authentication (auth.solutioneers.in), and product subdomains including BizWapp, HireAstra, TradeAstra, QRAstra, and DocAstra.",
  alternates: { canonical: "https://solutioneers.in/privacy" },
  openGraph: {
    title: "Privacy Policy | Solutioneers",
    description:
      "How Solutioneers Infotech Pvt. Ltd. handles personal information, centralized authentication, social login, cookies, local storage, advertising disclosures, and user privacy rights.",
    url: "https://solutioneers.in/privacy",
    type: "website",
  },
};

const EFFECTIVE_DATE = "December 11, 2026";

export default function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell editorial-index">
        <header className="editorial-heading">
          <p className="eyebrow">LEGAL &amp; PRIVACY</p>
          <h1>Privacy Policy</h1>
          <p>
            Effective Date: <strong>{EFFECTIVE_DATE}</strong>
          </p>
        </header>

        <article
          className="article-body"
          style={{
            maxWidth: "78ch",
            marginInline: "auto",
            display: "grid",
            gap: "1.5rem",
            lineHeight: 1.75,
          }}
        >
          <section>
            <h2>1. Who We Are</h2>
            <p>
              This Privacy Policy explains how{" "}
              <strong>Solutioneers Infotech Pvt. Ltd.</strong> (&ldquo;Solutioneers&rdquo;,
              &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) collects, uses,
              stores, and protects information when you visit{" "}
              <Link href="https://solutioneers.in">solutioneers.in</Link> (the
              &ldquo;Website&rdquo;), authenticate through our centralized
              identity service at <code>auth.solutioneers.in</code>, or use our
              product ecosystem.
            </p>
            <p>
              Where applicable, this policy covers our product subdomains and
              applications, including <strong>BizWapp</strong>,{" "}
              <strong>HireAstra</strong>, <strong>TradeAstra</strong>,{" "}
              <strong>QRAstra</strong>, <strong>DocAstra</strong>,{" "}
              <strong>TeleAI</strong>, and{" "}
              <strong>Solutioneers MarketPlace</strong>. Individual products may
              publish supplemental product-specific notices that govern features
              unique to those products.
            </p>
          </section>

          <section>
            <h2>2. Information We Collect &amp; Current Practices</h2>
            <p>
              We distinguish between services that are{" "}
              <strong>currently active</strong> on our Website, centralized
              authentication services, and integrations that are{" "}
              <strong>planned or configured for future use</strong>:
            </p>
            <h3>Currently Active on solutioneers.in</h3>
            <ul>
              <li>
                <strong>Contact &amp; Project Enquiries:</strong> When you
                submit our enquiry form, we collect your name, email address,
                optional company name, selected service, budget range, and
                project message. This information is used solely to respond to
                your enquiry and deliver requested communications.
              </li>
              <li>
                <strong>Editorial Studio Authentication:</strong> Contributors
                and editors who sign in to our editorial studio receive an
                essential HTTP-only session cookie used strictly for
                authentication and session security.
              </li>
              <li>
                <strong>Local Storage (Theme Preference):</strong> Our Website
                uses browser <code>localStorage</code> (key{" "}
                <code>theme-manual</code>) to remember your light or dark theme
                preference.
              </li>
              <li>
                <strong>Automated Service Guide:</strong> Sol sends recent chat messages to our server to answer questions and prepare project briefs.
                When enabled, Google Gemini or OpenAI may process those messages.
                Please keep sensitive details out of chat. Sending an enquiry requires a separate action.
              </li>
              <li>
                <strong>Hosting &amp; Server Logs:</strong> Our hosting and
                infrastructure providers automatically process standard
                technical request metadata (such as IP address, browser type,
                timestamps, and requested URLs) for security, reliability, and
                abuse prevention.
              </li>
            </ul>
            <h3>Planned or Configured Integrations</h3>
            <ul>
              <li>
                <strong>Advertising (Google AdSense):</strong> We maintain an{" "}
                <code>ads.txt</code> file for Google AdSense publisher
                verification (<code>pub-9927873722225235</code>). AdSense ad
                scripts and consent-management tags are not currently loaded on
                this Website, and are never loaded on this Privacy Policy page
                or other legal pages. If advertising is activated in the future,
                it will be subject to the disclosures and consent controls
                described below.
              </li>
              <li>
                <strong>Analytics:</strong> Third-party analytics scripts are
                not currently active on this Website. If enabled in the future,
                any non-essential analytics requiring consent will only run
                after obtaining your consent where required by law.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Centralized Authentication &amp; Social Login (auth.solutioneers.in)</h2>
            <p>
              Solutioneers provides centralized identity management at{" "}
              <code>auth.solutioneers.in</code> to support sign-in across
              participating Solutioneers products and subdomains. When you
              register, sign in, or link an account through{" "}
              <code>auth.solutioneers.in</code>, we may process:
            </p>
            <ul>
              <li>
                <strong>Identity &amp; Profile Data:</strong> Your name, email
                address, and basic profile information provided directly or
                received from a connected identity provider.
              </li>
              <li>
                <strong>Social Authentication Providers:</strong> If you choose
                to sign in using <strong>Meta Facebook Login</strong> or{" "}
                <strong>Apple Sign In</strong>, we receive the provider-specific
                user identifier (provider user ID), along with the name, email
                address (including Apple private relay email if selected), and
                basic profile details authorized by you during the provider
                consent flow.
              </li>
              <li>
                <strong>Account Linking:</strong> When you link a social login
                provider to an existing Solutioneers account, we store the
                association between your centralized Solutioneers account and
                the provider user ID so you can sign in seamlessly across
                supported products.
              </li>
              <li>
                <strong>Session Cookies &amp; Tokens:</strong> Essential
                authentication cookies and session tokens are used to maintain
                your signed-in state, prevent CSRF/unauthorized access, and
                route authenticated sessions across supported Solutioneers
                subdomains.
              </li>
              <li>
                <strong>Security &amp; Audit Logs:</strong> Authentication
                events (such as sign-in attempts, provider linking/unlinking,
                IP address, user-agent, and timestamps) may be logged to detect
                fraud, unauthorized access, and abuse.
              </li>
            </ul>
            <p>
              For instructions on unlinking a social provider or requesting
              deletion of your centralized account and associated data, please
              visit our <Link href="/data-deletion">Data Deletion</Link> page.
            </p>
          </section>

          <section>
            <h2>4. Product Ecosystem (BizWapp, HireAstra, TradeAstra, QRAstra, DocAstra)</h2>
            <ul>
              <li>
                <strong>DocAstra:</strong> DocAstra is designed around{" "}
                <strong>browser-local file processing</strong>, meaning
                documents you process are handled locally in your browser
                rather than uploaded to Solutioneers servers for storage. For
                full details on DocAstra&apos;s data handling, please review
                the{" "}
                <a
                  href="https://docastra.solutioneers.in/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  DocAstra Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong>BizWapp, HireAstra, TradeAstra, QRAstra &amp; Other Products:</strong>{" "}
                When you access these product subdomains, only the information
                necessary to provide those respective services (including
                centralized authentication data from{" "}
                <code>auth.solutioneers.in</code> where enabled) is processed,
                subject to this Privacy Policy and any product-specific notices
                presented within those products.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Google AdSense &amp; Third-Party Advertising Disclosures</h2>
            <p>
              When Google AdSense or third-party advertising partners are
              active on our properties:
            </p>
            <ul>
              <li>
                Third-party vendors, including Google, may use cookies or
                similar technologies to serve ads based on a user&apos;s prior
                visits to this Website or other websites.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables it and its
                partners to serve ads to users based on their visit to our
                sites and/or other sites on the Internet.
              </li>
              <li>
                You may learn how Google uses data from sites or apps that use
                its services at{" "}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  policies.google.com/technologies/partner-sites
                </a>
                , review the{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Privacy Policy
                </a>
                , and manage or opt out of personalized advertising at{" "}
                <a
                  href="https://myadcenter.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  myadcenter.google.com
                </a>
                .
              </li>
            </ul>
          </section>

          <section>
            <h2>6. Service Providers &amp; Hosting</h2>
            <p>
              We rely on trusted infrastructure and service providers to operate
              our Website, authentication services, and enquiries, including
              cloud hosting providers, MongoDB for enquiry and editorial data
              storage, and Resend for transactional email delivery. These
              providers process data only as necessary to perform services on
              our behalf and are subject to appropriate confidentiality and
              security obligations.
            </p>
          </section>

          <section>
            <h2>7. Data Retention, Deletion &amp; Security</h2>
            <p>
              We retain enquiry records, authentication records, and
              communications only for as long as necessary to provide our
              services, respond to your requests, maintain security, or comply
              with legal obligations. You may request unlinking of social
              providers or deletion of your account and personal data at any
              time via our <Link href="/data-deletion">Data Deletion</Link>{" "}
              instructions.
            </p>
            <p>
              We implement reasonable technical and organizational
              measures—including encrypted transport (HTTPS), access controls,
              and HTTP-only session cookies—to protect your information against
              unauthorized access, alteration, or disclosure.
            </p>
          </section>

          <section>
            <h2>8. Your Rights &amp; Regional Privacy Laws</h2>
            <p>
              Depending on your location, you may have rights under applicable
              data protection laws, including:
            </p>
            <ul>
              <li>
                <strong>India (Digital Personal Data Protection Act — DPDP):</strong>{" "}
                You may request access to, correction of, or erasure of your
                personal data, or withdraw consent where processing is based on
                consent.
              </li>
              <li>
                <strong>EEA / UK (GDPR):</strong> Where applicable, you may
                have the right to access, rectify, erase, restrict, or object
                to the processing of your personal data, as well as data
                portability and the right to lodge a complaint with a
                supervisory authority.
              </li>
              <li>
                <strong>United States (State Privacy Laws):</strong> Residents
                of applicable US states may have rights to know what personal
                information is collected, request deletion or correction, and
                opt out of targeted advertising or &ldquo;sales&rdquo;/&ldquo;sharing&rdquo;
                of personal information where applicable.
              </li>
            </ul>
            <p>
              <strong>Withdrawing Consent:</strong> Where we rely on your
              consent (such as for future non-essential cookies or personalized
              advertising), you may withdraw consent at any time through your
              browser settings, Google&apos;s{" "}
              <a
                href="https://myadcenter.google.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                My Ad Center
              </a>
              , or by contacting us directly.
            </p>
          </section>

          <section>
            <h2>9. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or wish to
              exercise your privacy rights, please contact{" "}
              <strong>Solutioneers Infotech Pvt. Ltd.</strong>:
            </p>
            <ul>
              <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:info@solutioneers.in">info@solutioneers.in</a>
              </li>
              <li>
                <strong>Phone:</strong>{" "}
                <a href="tel:+917376700783">+91 73767 00783</a>
              </li>
              <li>
                <strong>Website:</strong>{" "}
                <Link href="https://solutioneers.in">https://solutioneers.in</Link>
              </li>
            </ul>
          </section>
        </article>
      </main>
      <SubpageFooter />
      <ScrollEffects />
    </>
  );
}
