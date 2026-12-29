import { helplineHref, lineGroups, oneWord } from "@/lib/helplines";
import { htmlLang, type Lang } from "@/lib/i18n";
import type { HelplineEntry, HelplineRegion } from "@/lib/types";
import { HURT_LINES, lineNote, lineSmall } from "@/lib/words/safety";

/**
 * One renderer for every surface that lists helplines: the crisis dialog,
 * Home's safety card, Talk, "Sit with me", the wellbeing check, its results
 * and the support page.
 *
 * It exists because those had drifted into slightly different layouts, and
 * only one of them made the number tappable. A person reaching any of them
 * is having the same bad moment; they should all behave the same.
 *
 * The number itself is the link. On a phone that dials or opens a message
 * with the keyword pre-filled; on desktop `tel:` is inert, which is fine:
 * the text is still selectable and the name still carries its website.
 *
 * Who and the number share a line, and the small print goes under both.
 * The small print used to sit under the name, inside its box, and a long
 * one ("For women: violence or harassment, at home or outside") made that
 * box so wide that a three-digit number was pushed onto a line of its own.
 * On a 640px screen the name of the women's helpline showed, and 181 did
 * not. Rows were 140px tall there. They are 57 to 96px now, measured at
 * 360px wide: 57 with no small print, 96 with two lines of it.
 *
 * The language is a prop and not a hook, because the written pages render
 * this on the server and it should cost them no script. It is also marked on
 * the list, because the wellbeing check around some of these is English and
 * a screen reader has to know when to change its voice.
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
  return (
    <div role="list" className="helplines" data-tone={tone} lang={htmlLang(lang)}>
      {lines.map((h) => {
        const href = helplineHref(h);
        const small = lineSmall(h, lang);
        const contact = oneWord(lineNote(h.contact, lang));
        return (
          <div role="listitem" className="helpline" key={h.name}>
            <span className="helpline-who">
              {/* The name links to the operator's own site, so "is this real?"
                  is answerable without leaving for a search engine. */}
              {h.url ? (
                <a href={h.url} target="_blank" rel="noopener noreferrer" className="helpline-name">
                  {h.name}
                </a>
              ) : (
                lineNote(h.name, lang)
              )}
            </span>
            {href ? (
              <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="helpline-contact">
                {contact}
              </a>
            ) : (
              <span className="helpline-contact">{contact}</span>
            )}
            {small && <span className="helpline-note">{small}</span>}
          </div>
        );
      })}
    </div>
  );
}

/**
 * A region's whole list, for the places where browsing is the point: Talk,
 * Help and the support page. It is in two parts since December 2026, when
 * the lines for being hurt by somebody were added. Nine rows in one column
 * is a list to read through, and "my father hits me" and "I feel low" are
 * not looking for the same row.
 */
export function HelplineGroups({ region, lang = "en", heading: Heading = "h3" }: { region: HelplineRegion; lang?: Lang; heading?: "h2" | "h3" }) {
  const { open, hurt } = lineGroups(region);
  return (
    <>
      <HelplineList lines={open} lang={lang} />
      {hurt.length > 0 && (
        <>
          <Heading className="helplines-part" lang={htmlLang(lang)}>{HURT_LINES[lang]}</Heading>
          <HelplineList lines={hurt} lang={lang} />
        </>
      )}
    </>
  );
}
