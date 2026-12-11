import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import ScrollEffects from "@/components/ScrollEffects";

export const metadata: Metadata = {
  title: "Data Deletion | Solutioneers",
  description:
    "Instructions for unlinking social login providers (Meta Facebook Login, Apple Sign In) and requesting deletion of your Solutioneers centralized account and product data.",
  alternates: { canonical: "https://solutioneers.in/data-deletion" },
  openGraph: {
    title: "Data Deletion | Solutioneers",
    description:
      "How to unlink social providers or request deletion of your Solutioneers account and associated data.",
    url: "https://solutioneers.in/data-deletion",
    type: "website",
  },
};

export default function DataDeletionPage() {
  const deletionMailto =
    "mailto:info@solutioneers.in?subject=" +
    encodeURIComponent("Data Deletion Request - Solutioneers Account") +
    "&body=" +
    encodeURIComponent(
      "Hello Solutioneers Team,\n\nPlease process my data deletion request.\n\n- Registered Email Address:\n- Login Method (Email / Facebook Login / Apple Sign In):\n- Products Used (e.g., BizWapp, HireAstra, TradeAstra, QRAstra, DocAstra):\n- Request Type (Unlink Social Provider / Full Centralized Account Deletion / Product-Specific Data Deletion):\n\nThank you."
    );

  return (
    <>
      <SiteHeader />
      <main id="main" className="shell editorial-index">
        <header className="editorial-heading">
          <p className="eyebrow">PRIVACY &amp; USER CONTROLS</p>
          <h1>Data Deletion</h1>
          <p>
            How to unlink social login providers or request deletion of your
            Solutioneers centralized account and product data.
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
            <h2>1. Social-Provider Unlinking vs. Account Deletion</h2>
            <p>
              Please note the difference between{" "}
              <strong>unlinking a social login provider</strong> and{" "}
              <strong>deleting your centralized Solutioneers account</strong>:
            </p>
            <ul>
              <li>
                <strong>Unlinking a Social Provider (Facebook / Apple):</strong>{" "}
                Removes the connection between your third-party provider
                (such as Meta Facebook Login or Apple Sign In) and your
                centralized account at <code>auth.solutioneers.in</code>. Your
                centralized Solutioneers account and product-specific data
                remain intact if you have another sign-in method (such as
                email).
              </li>
              <li>
                <strong>Centralized Account Deletion:</strong> Permanently
                deletes your centralized identity profile at{" "}
                <code>auth.solutioneers.in</code> and revokes active sessions
                across participating Solutioneers products.
              </li>
              <li>
                <strong>Product-Specific Data:</strong> Data stored within
                individual products (such as BizWapp, HireAstra, TradeAstra, or
                QRAstra) may be deleted as part of a full account deletion
                request or targeted to a specific product upon request. Note
                that <strong>DocAstra</strong> processes files locally in your
                browser and does not store your documents on Solutioneers
                servers.
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Facebook Login Data Deletion Instructions</h2>
            <p>
              If you signed in to a Solutioneers service using{" "}
              <strong>Meta Facebook Login</strong> and wish to remove
              Solutioneers&apos; access or request deletion of associated data:
            </p>
            <ol>
              <li>
                <strong>Revoke App Access in Facebook:</strong> Go to your
                Facebook Account{" "}
                <strong>Settings &amp; Privacy &gt; Settings &gt; Apps and Websites</strong>,
                locate <strong>Solutioneers</strong>, and click{" "}
                <strong>Remove</strong>.
              </li>
              <li>
                <strong>Request Data Deletion from Solutioneers:</strong> Send
                an email to{" "}
                <a href="mailto:info@solutioneers.in">info@solutioneers.in</a>{" "}
                with the subject{" "}
                <code>Data Deletion Request - Solutioneers Account</code>{" "}
                (or use the pre-filled request link below) so we can delete
                your stored Facebook provider ID, profile data, and associated
                account records.
              </li>
            </ol>
          </section>

          <section>
            <h2>3. Submit a Deletion or Unlinking Request</h2>
            <p>
              To request social-provider unlinking, centralized account
              deletion, or product-specific data deletion, email our privacy
              team at{" "}
              <a href="mailto:info@solutioneers.in">info@solutioneers.in</a>.
            </p>
            <p>
              <a className="button" href={deletionMailto}>
                Email Data Deletion Request ↗
              </a>
            </p>
            <p>Please include:</p>
            <ul>
              <li>Your registered email address.</li>
              <li>
                Your sign-in method (Email, Meta Facebook Login, or Apple Sign
                In).
              </li>
              <li>
                Whether you want to unlink a social provider, delete your
                centralized <code>auth.solutioneers.in</code> account, or
                delete data for specific products (e.g., BizWapp, HireAstra,
                TradeAstra, QRAstra).
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Identity Verification &amp; Retention Exceptions</h2>
            <p>
              To protect your account against unauthorized deletion, we will
              verify your identity (for example, by confirming ownership of your
              registered email address) before processing your request.
            </p>
            <p>
              Certain limited records—such as security/audit logs, fraud
              prevention records, or information required to comply with legal,
              tax, or regulatory obligations—may be retained where permitted or
              required by applicable law.
            </p>
            <p>
              For more details on how we handle personal data, see our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </section>
        </article>
      </main>
      <SubpageFooter />
      <ScrollEffects />
    </>
  );
}
