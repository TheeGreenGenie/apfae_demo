import wordmark from "@/assets/afroplus-wordmark.webp";
import { IntroSkip } from "./IntroSkip";

/**
 * Logo entrance: wipe reveal, then a glint across the mark, then the page. Pure CSS, so it never
 * blocks content if JavaScript or the image fails; ~1.6 s total; skipped for reduced motion; plays
 * once per browser session (the inline script hides it before first paint on repeat views).
 */
const once = `try{if(sessionStorage.getItem("afroplus-intro")){document.documentElement.classList.add("intro-seen")}else{sessionStorage.setItem("afroplus-intro","1")}}catch(e){}`;

export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: once }} />
      <div className="rev-intro" aria-hidden="true" style={{ "--logo": `url(${wordmark.src})` } as React.CSSProperties}>
        <div className="rev-intro-mark">
          <span className="rev-intro-logo" />
          <span className="rev-intro-glint" />
        </div>
        <IntroSkip />
      </div>
    </>
  );
}
