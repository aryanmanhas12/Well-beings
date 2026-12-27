import Link from "next/link";
import { NAV_PAGES, PAGE_BY_PATH, SITE_NAME, breadcrumbsFor } from "@/lib/site";
import { Breadcrumbs } from "./Breadcrumbs";
import { SiteFooter } from "./SiteFooter";
import { CrisisStrip } from "../CrisisStrip";
import { ArunMark } from "../ArunMark";
import { SoundToggle } from "../SoundToggle";
import { OohGuide } from "../OohGuide";
import { SmoothScroll } from "./SmoothScroll";

/**
 * The frame every content page sits in.
 *
 * Deliberately a server component with no "use client" anywhere in its tree.
 * The check-in at "/" is a genuine application and earns its JavaScript; a
 * page explaining why a regular wake time matters does not, and shipping the
 * app bundle to it would make the slowest pages on the site the ones a search
 * engine is most likely to sample. Navigation is plain links, the theme comes
 * from CSS media queries plus the pre-paint script in the root layout, and
 * nothing here needs to hydrate.
 *
 * One exception, on purpose: the crisis strip at the top is a small client
 * island. It reads the region someone chose in the app, so a reader in the
 * UK sees Samaritans rather than India's lines. A few kilobytes of script
 * is a fair price for the right phone number; everything else here stays
 * static.
 *
 * A second, smaller one since November 2026: on the guides and About, a
 * mouse wheel scrolls with an ease (components/site/SmoothScroll.tsx).
 * Reading pages only; Support lines, Privacy and Terms are left exactly
 * as the browser scrolls them.
 *
 * Landmarks are explicit rather than implied: a skip link, then <header>,
 * <nav aria-label>, <main id="main">, <footer>. Screen-reader users get the
 * same three-jump navigation on every page.
 */
export function PageShell({
  path,
  children,
}: {
  /** Route this page is rendered at, used for breadcrumbs and to mark the
      current item in the nav. Must exist in the lib/site.ts table. */
  path: string;
  children: React.ReactNode;
}) {
  const page = PAGE_BY_PATH[path];
  const trail = breadcrumbsFor(path);
  /* The long reads. Not Support lines (helplines), not the small print. */
  const longRead = path.startsWith("/guides/") || path === "/about/";

  return (
    /* English, whatever language the app is set to: the root layout marks
       the document with the reader's, and a Hindi voice reading an English
       guide is no help to anyone. The strip marks its own. */
    <div className="site" lang="en">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <CrisisStrip />

      <header className="site-head">
        <div className="site-head-inner">
          <Link href="/" className="site-wordmark" aria-label={SITE_NAME} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <ArunMark width={40} />
            <span className="arun-wordmark" translate="no">arun</span>
          </Link>
          <nav aria-label="Main">
            <ul className="site-nav">
              {NAV_PAGES.map((p) => {
                // A guide page marks its parent ("Guides") as current too, so
                // the nav never looks like nothing is selected.
                const current = p.path === path || page?.parent === p.path;
                return (
                  <li key={p.path}>
                    <Link href={p.path} aria-current={current ? "page" : undefined}>
                      {p.nav}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="site-sound">
            <SoundToggle />
          </div>
        </div>
      </header>

      {trail.length > 1 && <Breadcrumbs trail={trail} />}

      <main id="main" className="site-main">
        <OohGuide scene={{ kind: "page", path }} />
        {children}
      </main>

      <SiteFooter />
      {longRead && <SmoothScroll />}
    </div>
  );
}
