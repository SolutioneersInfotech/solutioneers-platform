import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";

export const metadata: Metadata = {
  title: "Terms of Service | Solutioneers",
  description:
    "Terms of Service for Solutioneers Infotech Pvt. Ltd. (solutioneers.in), centralized authentication (auth.solutioneers.in), and Solutioneers products.",
  alternates: { canonical: "https://solutioneers.in/terms-of-service" },
  openGraph: {
    title: "Terms of Service | Solutioneers",
    description:
      "Terms governing account usage, authentication, acceptable use, intellectual property, third-party services, and liability for Solutioneers.",
    url: "https://solutioneers.in/terms-of-service",
    type: "website",
  },
};

const EFFECTIVE_DATE = "December 11, 2026";

export default function TermsOfServicePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell editorial-index">
        <header className="editorial-heading">
          <p className="eyebrow">LEGAL &amp; TERMS</p>
          <h1>Terms of Service</h1>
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
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using{" "}
              <Link href="https://solutioneers.in">solutioneers.in</Link>,{" "}
              <code>auth.solutioneers.in</code>, or any Solutioneers Infotech
              Pvt. Ltd. (&ldquo;Solutioneers&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;,
              or &ldquo;us&rdquo;) product or subdomain—including{" "}
              <strong>BizWapp</strong>, <strong>HireAstra</strong>,{" "}
              <strong>TradeAstra</strong>, <strong>QRAstra</strong>,{" "}
              <strong>DocAstra</strong>, <strong>TeleAI</strong>, and{" "}
              <strong>Solutioneers MarketPlace</strong>—you agree to be bound
              by these Terms of Service and our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </section>

          <section>
            <h2>2. Account Usage &amp; Centralized Authentication</h2>
            <ul>
              <li>
                You are responsible for maintaining the confidentiality of your
                account credentials and for all activities that occur under
                your centralized Solutioneers account (
                <code>auth.solutioneers.in</code>).
              </li>
              <li>
                When you sign in using third-party identity providers such as{" "}
                <strong>Meta Facebook Login</strong> or{" "}
                <strong>Apple Sign In</strong>, you must also comply with the
                applicable terms of those providers.
              </li>
              <li>
                You must provide accurate information and promptly notify us at{" "}
                <a href="mailto:info@solutioneers.in">info@solutioneers.in</a> if
                you suspect unauthorized access to your account.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>
                Use our websites, authentication services, or products for any
                unlawful, fraudulent, or abusive purpose.
              </li>
              <li>
                Attempt to bypass authentication, probe or disrupt
                infrastructure, or access data belonging to other users.
              </li>
              <li>
                Upload, transmit, or distribute malware, automated spam, or
                content that infringes third-party rights.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Intellectual Property</h2>
            <p>
              All trademarks, logos, software, designs, and content on{" "}
              <code>solutioneers.in</code> and our product subdomains are the
              property of Solutioneers Infotech Pvt. Ltd. or its licensors.
              Nothing in these Terms grants you ownership or a license to use
              our brand assets or proprietary software except as expressly
              permitted for normal use of our services.
            </p>
          </section>

          <section>
            <h2>5. Third-Party Services</h2>
            <p>
              Our services may integrate with or link to third-party platforms
              (such as Meta Facebook Login, Apple Sign In, cloud hosting, or
              payment/communication providers). We are not responsible for the
              availability, content, or practices of third-party services.
            </p>
          </section>

          <section>
            <h2>6. Subscriptions &amp; Paid Services</h2>
            <p>
              Where any Solutioneers product offers paid plans or
              subscriptions, applicable pricing, billing cycles, renewal terms,
              and cancellation rules will be presented at the point of purchase
              or in the relevant product agreement.
            </p>
          </section>

          <section>
            <h2>7. Suspension &amp; Termination</h2>
            <p>
              We may suspend or terminate your access to{" "}
              <code>auth.solutioneers.in</code> or any Solutioneers product if
              you violate these Terms, pose a security risk, or if required by
              law. You may stop using our services and request account deletion
              at any time via our{" "}
              <Link href="/data-deletion">Data Deletion</Link> page.
            </p>
          </section>

          <section>
            <h2>8. Disclaimers &amp; Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, our websites
              and services are provided &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; without warranties of any kind. Solutioneers
              Infotech Pvt. Ltd. shall not be liable for any indirect,
              incidental, special, consequential, or punitive damages arising
              out of or relating to your use of our services.
            </p>
          </section>

          <section>
            <h2>9. Contact Us</h2>
            <p>
              For questions regarding these Terms of Service, contact{" "}
              <strong>Solutioneers Infotech Pvt. Ltd.</strong> at{" "}
              <a href="mailto:info@solutioneers.in">info@solutioneers.in</a> or{" "}
              <a href="tel:+917376700783">+91 73767 00783</a>.
            </p>
          </section>
        </article>
      </main>
      <SubpageFooter />
      <ScrollEffects />
    </>
  );
}
