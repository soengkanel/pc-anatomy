"use client";

// This file is a client component (runs in the browser).
//
// The teaching page behind /explore. It is a lecture surface, not a browsing
// one: a top bar with quick navigation across the sixteen topics, the 3D
// model filling the room, and a slide column that walks a topic from its big
// idea through how it works to a question for the class.
//
// On desktop the model and the slides sit side by side; below 1024px the
// slides stack underneath the model. See TeachMode.tsx for the lecture.
import { useEffect, useState } from "react";
import { Viewer } from "./Viewer";
import { ExploreLoader } from "./ExploreLoader";
import { KeyDifferences } from "./KeyDifferences";
import { TeachBar, TeachPanel, useTeachSession } from "./TeachMode";
import { LaserPointer } from "@/components/lecture/LaserPointer";

export function TeachPage() {
  // Whether the "Key Differences" comparisons are open.
  const [differencesOpen, setDifferencesOpen] = useState(false);
  // Whether the quick-navigation topic menu is open.
  const [menuOpen, setMenuOpen] = useState(false);
  // The live lecture state (current topic + slide), shared by the bar and
  // the slide panel.
  const session = useTeachSession();

  // Escape closes the quick-nav menu. The lesson itself has nothing to exit.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Flag the document so globally-mounted furniture (the chat launcher in
  // the corner) stays out of a lesson's way.
  useEffect(() => {
    document.body.dataset.teaching = "true";
    return () => {
      delete document.body.dataset.teaching;
    };
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      <TeachBar
        session={session}
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
        onOpenDifferences={() => setDifferencesOpen(true)}
      />

      {/* Model beside the slides on desktop; stacked on smaller screens. */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="relative min-h-0 flex-1">
            <Viewer />
          </div>
        </main>

        <TeachPanel session={session} />
      </div>

      {/* Key Differences comparisons — opens from the bar. */}
      <KeyDifferences open={differencesOpen} onClose={() => setDifferencesOpen(false)} />

      {/* The laser's drawing layer. Its button lives in the bar above. */}
      <LaserPointer />

      <ExploreLoader />
    </div>
  );
}
