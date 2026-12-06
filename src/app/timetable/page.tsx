// The teaching timetable, shown at the /timetable URL: which class meets on
// which day, for the team currently being taught.

import type { Metadata } from "next";
import { TimetablePage } from "@/components/timetable/TimetablePage";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Teaching Timetable",
  description:
    "Weekly teaching schedule: three one-hour sessions, one per shift, for the team currently being taught.",
  alternates: { canonical: absoluteUrl("/timetable") },
  // A private schedule is of no use in search results.
  robots: { index: false, follow: false },
};

export default function Timetable() {
  return <TimetablePage />;
}
