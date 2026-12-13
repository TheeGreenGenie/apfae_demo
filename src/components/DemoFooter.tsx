const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME ?? "";

/** Reviewer footer for the chooser and not-yet-built concepts. Concept sites render their own footers. */
export function DemoFooter() {
  return (
    <footer className="container footer">
      <p>Created by Swipas International <span className="muted">(credit wording pending approval)</span></p>
      {buildTime && <p className="muted">Build {buildTime.slice(0, 16).replace("T", " ")} UTC</p>}
    </footer>
  );
}
