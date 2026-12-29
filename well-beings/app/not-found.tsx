import type { Metadata } from "next";
import { NotFoundPage } from "@/components/site/notFoundPart";
import { SITE_NAME } from "@/lib/site";

/**
 * The 404.
 *
 * Deliberately not the framework default, which says "This page could not be
 * found" on a blank white page and names the framework in the process. This
 * one is branded, navigable, and says nothing about what is running
 * underneath: a stack trace, a framework name or a route pattern on an error
 * page is free reconnaissance and is never useful to the person reading it.
 *
 * noindex is set because a 404 body served at some arbitrary URL is exactly
 * the kind of page that ends up in an index if you let it. There is no search
 * on this site, so the useful fallback is the real route list rather than a
 * search box that would find nothing.
 *
 * What it shows is in components/site/NotFoundPage.tsx, out of the way of
 * every page that is not a 404.
 */
export const metadata: Metadata = {
  title: `Page not found · ${SITE_NAME}`,
  description: "That page does not exist. Here is everything on the site instead.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundPage />;
}
