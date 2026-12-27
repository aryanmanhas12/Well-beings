import { helplineHref } from "@/lib/helplines";
import type { Lang } from "@/lib/i18n";
import { HelplineEntry } from "@/lib/types";
import { lineNote, lineSmall } from "@/lib/words/safety";

/**
 * One renderer for every surface that lists helplines — the crisis dialog,
 * the crisis card in chat, the results banner and the support tab.
 *
 * It exists because those four had drifted into four slightly different
 * layouts, and only one of them made the number tappable. A person reaching
 * any of them is having the same bad moment; they should all behave the same.
 *
 * The number itself is the link. On a phone that dials or opens a message
 * with the keyword pre-filled; on desktop `tel:` is inert, which is fine —
 * the text is still selectable and the name still carries its website.
 *
 * The language is a prop and not a hook, because the written pages render
 * this on the server and it should cost them no script.
 */
export function HelplineList({
  lines,
  lang = "en",
  tone = "surface",
}: {
  lines: HelplineEntry[];
  lang?: Lang;
  /** "accent" for the crisis gradients, which supply their own contrast. */
  tone?: "surface" | "accent";
}) {
  const nameColor = tone === "accent" ? "var(--color-accent-100)" : "var(--color-text)";
  const metaColor = tone === "accent" ? "var(--color-accent-300)" : "var(--color-neutral-500)";
  const contactColor = tone === "accent" ? "var(--color-accent-200)" : "var(--color-accent-300)";
  const border =
    tone === "accent"
      ? "1px solid color-mix(in srgb, var(--color-accent-300) 25%, transparent)"
      : "1px solid var(--color-divider)";

  return (
    <div>
      {lines.map((h) => {
        const href = helplineHref(h);
        const small = lineSmall(h, lang);
        return (
          <div
            key={h.name}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 12,
              flexWrap: "wrap",
              padding: "10px 0",
              borderTop: border,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, color: nameColor }}>
                {/* The name links to the operator's own site, so "is this real?"
                    is answerable without leaving for a search engine. */}
                {h.url ? (
                  <a
                    href={h.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="helpline-name"
                    style={{ color: "inherit", textDecoration: "underline", textDecorationColor: metaColor }}
                  >
                    {h.name}
                  </a>
                ) : (
                  lineNote(h.name, lang)
                )}
              </div>
              {small && <div style={{ fontSize: 12.5, color: metaColor, textWrap: "pretty" }}>{small}</div>}
            </div>
            {href ? (
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="helpline-contact"
                style={{ fontWeight: 500, color: contactColor, whiteSpace: "nowrap", fontSize: 13.5 }}
              >
                {lineNote(h.contact, lang)}
              </a>
            ) : (
              <span style={{ fontWeight: 500, color: contactColor, whiteSpace: "nowrap", fontSize: 13.5 }}>
                {lineNote(h.contact, lang)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
