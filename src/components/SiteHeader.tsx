"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  LuAsterisk,
  LuArrowUpRight,
  LuChevronDown,
  LuMenu,
  LuX,
} from "react-icons/lu";
import { serviceGroups, industries } from "@/lib/offerings";

export default function SiteHeader() {
  const [mobile, setMobile] = useState(false);
  const [panel, setPanel] = useState<"services" | "industries" | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const serviceButton = useRef<HTMLButtonElement>(null);
  const industryButton = useRef<HTMLButtonElement>(null);
  function close() {
    setMobile(false);
    setPanel(null);
  }
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <header
      className="site-header"
      ref={header}
      onPointerLeave={(e) => {
        if (
          e.pointerType === "mouse" &&
          matchMedia("(min-width: 1001px) and (hover: hover)").matches
        )
          setPanel(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (panel) {
            (panel === "services"
              ? serviceButton
              : industryButton
            ).current?.focus();
            setPanel(null);
          } else {
            close();
            menuButton.current?.focus();
          }
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <div className="shell nav-shell">
        <Link className="brand" href="/#home" aria-label="Solutioneers home">
          <LuAsterisk />
          Solutioneers<span>.</span>
        </Link>
        <button
          className="menu-toggle"
          ref={menuButton}
          aria-label={mobile ? "Close navigation" : "Open navigation"}
          aria-expanded={mobile}
          aria-controls="navigation"
          onClick={() => {
            setMobile(!mobile);
            setPanel(null);
          }}
        >
          {mobile ? <LuX /> : <LuMenu />}
        </button>
        <nav
          id="navigation"
          className={mobile ? "open" : ""}
          aria-label="Main navigation"
        >
          <div className="nav-disclosure">
            <button
              ref={serviceButton}
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  matchMedia("(min-width: 1001px) and (hover: hover)").matches
                )
                  setPanel("services");
              }}
              className="nav-trigger"
              aria-expanded={panel === "services"}
              aria-controls="services-menu"
              onClick={(e) =>
                setPanel(
                  e.detail > 0 &&
                    matchMedia("(min-width: 1001px) and (hover: hover)").matches
                    ? "services"
                    : panel === "services"
                      ? null
                      : "services",
                )
              }
            >
              Services <LuChevronDown />
            </button>
            <div
              id="services-menu"
              className="mega-panel"
              hidden={panel !== "services"}
            >
              <div className="mega-intro">
                <span>ONE PARTNER. EVERY STAGE.</span>
                <Link href="/#services" onClick={close}>
                  Explore our services <LuArrowUpRight />
                </Link>
              </div>
              <div className="mega-services">
                {serviceGroups.map((group) => (
                  <div className="mega-group" key={group.slug}>
                    <Link
                      className="mega-title"
                      href={`/services/${group.slug}`}
                      onClick={close}
                    >
                      {group.title}
                      <LuArrowUpRight />
                    </Link>
                    {group.items.map((item) => (
                      <Link
                        key={item}
                        href={`/services/${group.slug}`}
                        onClick={close}
                      >
                        {item}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="nav-disclosure">
            <button
              ref={industryButton}
              onPointerEnter={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  matchMedia("(min-width: 1001px) and (hover: hover)").matches
                )
                  setPanel("industries");
              }}
              className="nav-trigger"
              aria-expanded={panel === "industries"}
              aria-controls="industries-menu"
              onClick={(e) =>
                setPanel(
                  e.detail > 0 &&
                    matchMedia("(min-width: 1001px) and (hover: hover)").matches
                    ? "industries"
                    : panel === "industries"
                      ? null
                      : "industries",
                )
              }
            >
              Industries <LuChevronDown />
            </button>
            <div
              id="industries-menu"
              className="mega-panel"
              hidden={panel !== "industries"}
            >
              <div className="mega-industry-layout">
                <div className="mega-industries">
                  {industries.map((industry) => (
                    <Link
                      key={industry.slug}
                      href={`/industries/${industry.slug}`}
                      onClick={close}
                    >
                      <strong>
                        {industry.title}
                        <LuArrowUpRight />
                      </strong>
                      <span>{industry.headline}</span>
                    </Link>
                  ))}
                </div>
                <aside className="mega-feature">
                  <LuAsterisk />
                  <h2>
                    Your industry.
                    <br />
                    New possibilities.
                  </h2>
                  <p>
                    Practical AI, connected software, and a plan built around
                    your business.
                  </p>
                  <Link className="button" href="/#contact" onClick={close}>
                    Explore a solution <LuArrowUpRight />
                  </Link>
                </aside>
              </div>
            </div>
          </div>
          <Link href="/#about" onClick={close}>
            Company
          </Link>
          <Link href="/#products" onClick={close}>
            Products
          </Link>
          <Link href="/articles" onClick={close}>
            Articles
          </Link>
          <Link className="button small" href="/#contact" onClick={close}>
            Let’s talk <span className="button-dot" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
