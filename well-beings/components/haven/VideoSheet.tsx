"use client";

import { useEffect, useState } from "react";
import { hold, release } from "@/lib/ambient";
import { embedUrl, sourceName, videoWhen, watchUrl, type Video } from "@/lib/havenContent";
import { VIDEO } from "@/lib/words/video";
import { useDialogBehaviour } from "../dialogs";
import { useEnglishTag, useLang, useWords } from "../lang";
import { SCENE_BG, SceneArt } from "./SceneArt";

/**
 * One place every video opens: the featured deck and the shelves.
 *
 * It asks once per visit before loading anything from YouTube or
 * Instagram, and says which company will see the request. After a "yes"
 * the video plays in the sheet; "Open on YouTube" is always there for
 * anyone who would rather leave the app than let it embed.
 *
 * A bottom sheet on a phone, a centred panel on a wide screen, and a real
 * dialog either way: focus moves in, Tab stays in, Escape closes, and
 * focus goes back to the card that opened it.
 */
export function VideoSheet({
  video,
  consented,
  onConsent,
  onPlay,
  onClose,
}: {
  video: Video;
  consented: boolean;
  onConsent: () => void;
  onPlay: () => void;
  onClose: () => void;
}) {
  const ref = useDialogBehaviour(onClose);
  const [playing, setPlaying] = useState(false);
  const [online, setOnline] = useState(true);
  const src = sourceName(video);
  const w = useWords(VIDEO);
  const lang = useLang();
  const english = useEnglishTag();
  /* The title and the speaker are in the video's language, the rest in the
     reader's. */
  const said = video.lang === "hi" ? "hi" : english;

  /* Two soundtracks at once is noise: the music waits while the sheet is up. */
  useEffect(() => {
    hold("video");
    return () => release("video");
  }, []);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  function play() {
    onConsent();
    setPlaying(true);
    onPlay();
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        ref={ref}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-media" style={{ background: video.scene ? SCENE_BG[video.scene.kind] : `linear-gradient(145deg, ${video.tint[0]}, ${video.tint[1]})` }}>
          {playing ? (
            <iframe
              className="sheet-frame"
              src={embedUrl(video)}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : video.scene ? (
            <SceneArt kind={video.scene.kind} className="sheet-art" />
          ) : null}
        </div>

        <div className="sheet-body">
          <h2 id="sheet-title" className="sheet-title" lang={said}>
            {video.title}
          </h2>
          <p className="sheet-by" lang={said}>
            {video.by} · {video.length}
          </p>
          <p className="sheet-when" lang={lang === "en" ? said : undefined}>
            {videoWhen(video, lang)}
          </p>

          {!online && !playing && (
            <p className="aside-note" role="status">
              {w.offline}
            </p>
          )}

          {!playing && online && (
            <>
              {!consented && <p className="sheet-consent">{w.consent(src.app, src.company)}</p>}
              <div className="btn-row">
                <button type="button" className="btn btn-sun" onClick={play}>
                  {consented ? w.play : w.playHere}
                </button>
                <a className="btn btn-soft" href={watchUrl(video)} target="_blank" rel="noopener noreferrer">
                  {w.open(src.app)}
                </a>
                <button type="button" className="btn btn-quiet" onClick={onClose}>
                  {w.notNow}
                </button>
              </div>
            </>
          )}

          {playing && (
            <div className="btn-row">
              <button type="button" className="btn btn-soft" onClick={onClose}>
                {w.done}
              </button>
              <a
                className="btn btn-quiet"
                href={
                  video.source === "youtube"
                    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(video.title + " " + video.by)}`
                    : watchUrl(video)
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {w.find(src.app)}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
