"use client";

import Link from "next/link";
import { GUIDE_PAGES, NAV_PAGES, SITE_NAME } from "@/lib/site";
import { ArunMark } from "../ArunMark";
import { CrisisStrip } from "../CrisisStrip";
import { OohGuide } from "../OohGuide";
import { SoundToggle } from "../SoundToggle";
import { SiteFooter } from "./SiteFooter";

/**
 * What the 404 page shows (app/not-found.tsx says why it exists).
 *
 * A client component in a file of its own for one reason: Next puts the
 * root 404 inside every page it exports, so Home was carrying all of this
 * as data and downloading a second copy of Ooh, the sound button and the
 * footer to go with it (24 KB of compressed script nobody had asked for).
 * The 404's own HTML is still written out in full, strip and all, before
 * any script arrives.
 */
export function NotFoundPage() {
  return (
    <div className="site" lang="en">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <CrisisStrip />

      <header className="site-head">
        <div className="site-head-inner">
          <Link href="/" className="site-wordmark" aria-label={SITE_NAME} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <ArunMark width={40} />
            <span className="arun-wordmark">arun</span>
          </Link>
          <nav aria-label="Main">
            <ul className="site-nav">
              {NAV_PAGES.map((p) => (
                <li key={p.path}>
                  <Link href={p.path}>{p.nav}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="site-sound">
            <SoundToggle />
          </div>
        </div>
      </header>

      <main id="main" className="site-main">
        <OohGuide scene={{ kind: "page", path: "/404" }} />
        <div className="prose">
          <h1>That page does not exist</h1>
          <p className="lede">
            The address you followed is not a page on this site. Nothing has gone wrong with your
            data: what you saved is still on this phone.
          </p>

          <h2>Where you probably meant to go</h2>
          <ul>
            <li>
              <Link href="/">Home</Link>: the two-tap check-in, one minute for whatever is pressing,
              and everything you have kept.
            </li>
            <li>
              <Link href="/resources/">Support lines</Link>: free, and most open day and night, if
              you need someone now.
            </li>
            <li>
              <Link href="/about/">About Arun</Link>: what it measures and what it does not.
            </li>
            <li>
              <Link href="/privacy/">Privacy</Link>: where your answers live.
            </li>
            <li>
              <Link href="/terms/">Terms of use</Link>: what this tool is and is not.
            </li>
          </ul>

          <h2>All the guides</h2>
          <ul>
            {GUIDE_PAGES.map((p) => (
              <li key={p.path}>
                <Link href={p.path}>{p.nav}</Link>: {p.description}
              </li>
            ))}
          </ul>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
