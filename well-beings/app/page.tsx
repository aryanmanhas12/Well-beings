import type { Metadata } from "next";
import { WellbeingsApp } from "@/components/WellbeingsApp";
import { JsonLd } from "@/components/site/JsonLd";
import { metadataFor } from "@/lib/seo";

/* The home route carries the application itself. Its metadata comes from the
   same route table as every static page, so the title and description a
   crawler sees are maintained in one place with the rest of the site.

   The JSON-LD here describes the page — what Arun is and who publishes
   it. It never describes a result: results exist only as client state on this
   one URL, so there is nothing per-person for structured data to expose. */
export const metadata: Metadata = metadataFor("/");

/* Decides, before anything paints, whether the opening sunrise plays, and
   whether it waits for a tap first. Lives here rather than in the root
   layout so it can only ever affect this page: the intro locks body
   scrolling while it is up, and a stale attribute on /guides/ would freeze
   a page that has no intro to dismiss. See lib/intro.ts for the rules:

   - every time the page loads (a new tab, a launch, a reload); coming
     back after two minutes away is handled after load by watchReturns;
     only the end-to-end tests skip it (sessionStorage "arun-intro-session"
     = "e2e");
   - permanent: there is no off switch, and the "arun-intro-v1" = "off" an
     old Settings switch could leave is cleared here;
   - never on a day after a check-in in the last three days reported
     thoughts of suicide or not feeling safe: then the plan and the numbers
     come first, not an animation;
   - with music on ("arun-sound-v1" not "off"), it waits for a tap
     (data-intro-gate), because browsers will not play sound before one
     and the music is meant to rise with the sun.

   One more thing only this script can know in time: whether the check-in
   was answered in the last three hours. The static page is built asking,
   so without this a person who had just answered saw the question again
   for as long as the app took to start, and on the days with no sunrise
   that is someone who has just reported thoughts of suicide. data-home
   keeps the question out of sight (globals.css) until HereTab is ready
   and takes it off. 108e5 ms is RECHECK_MS there. */
const INTRO_BOOTSTRAP = `(function(){try{
var d=document.documentElement;
try{localStorage.removeItem("arun-intro-v1");}catch(e){}
var s=JSON.parse(localStorage.getItem("wellbeings-safe-v1")||"null");
var a=s&&Array.isArray(s.arrivals)?s.arrivals:[];
var l=a[a.length-1];
if(l&&Date.now()-Date.parse(l.at)<108e5)d.setAttribute("data-home","answered");
if(sessionStorage.getItem("arun-intro-session")==="e2e")return;
var cut=Date.now()-3*864e5;
for(var i=a.length-1;i>=0;i--){var x=a[i]||{};if(Date.parse(x.at)<cut)break;if(x.safety==="thoughts"||x.safety==="unsafe")return;}
d.setAttribute("data-intro","pending");
if(localStorage.getItem("arun-sound-v1")!=="off")d.setAttribute("data-intro-gate","1");
}catch(e){}})();`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP }} />
      <JsonLd path="/" />
      <WellbeingsApp />
    </>
  );
}
