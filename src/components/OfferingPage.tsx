import { LuArrowDown } from "react-icons/lu";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SubpageFooter from "@/components/SubpageFooter";
import { findTopic } from "@/lib/briefTopics";
import BriefGuide from "./BriefGuide";
import styles from "./BriefGuide.module.scss";

export default function OfferingPage({
  slug,
  headline,
  description,
  items,
  kind,
}: {
  slug: string;
  title: string;
  headline: string;
  description: string;
  items?: string[];
  kind: string;
}) {
  const topic = findTopic(slug);
  if (!topic) throw new Error("Missing offering scenarios");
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
        <header className={styles.hero}>
          <div>
            <p className="eyebrow">
              {kind} / {topic.title}
            </p>
            <h1>{headline}</h1>
          </div>
          <div>
            <p>{description}</p>
            {items && (
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <div className={styles.heroActions}>
              <a href="#brief" className={`button ${styles.createBrief}`}>
                Create my project brief <LuArrowDown aria-hidden="true" />
              </a>
              <a href="#modules" className={styles.browse}>
                Browse standard modules
              </a>
            </div>
          </div>
        </header>
        <BriefGuide key={slug} topic={topic} />
      </main>
      <SubpageFooter />
    </>
  );
}
