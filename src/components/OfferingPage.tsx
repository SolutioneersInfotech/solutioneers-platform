import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
export default function OfferingPage({
  title,
  headline,
  description,
  items,
  kind,
}: {
  title: string;
  headline: string;
  description: string;
  items?: string[];
  kind: string;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="shell offering-page">
        <Link
          className="back-link"
          href={kind === "Services" ? "/#services" : "/#industries"}
        >
          ← Explore {kind.toLowerCase()}
        </Link>
        <header className="editorial-heading">
          <p className="eyebrow">
            {kind} / {title}
          </p>
          <h1>{headline}</h1>
          <p>{description}</p>
          <Link className="button" href="/#contact">
            Discuss your requirements ↗
          </Link>
        </header>
        <section className="offering-detail">
          <div>
            <p className="eyebrow">BUILT AROUND YOUR BUSINESS</p>
            <h2>
              A clear purpose.
              <br />
              <em>A practical plan.</em>
            </h2>
          </div>
          <div>
            <p>
              We start with your team, your customers, and the work you want to
              improve. Together, we identify priorities, review your existing
              tools, and agree on a focused scope before implementation.
            </p>
            {items && (
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <p>
              From design and integrations to testing and launch, the approach
              is shaped around your workflows. We discuss data access, security
              needs, and ongoing ownership as part of the plan.
            </p>
            <Link className="text-link" href="/articles">
              Explore our thinking ↗
            </Link>
          </div>
        </section>
      </main>
      <SubpageFooter />
    </>
  );
}
