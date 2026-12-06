// Route: /roadmap
// A career roadmap for IDIC students studying IT, grounded in the Cambodian
// market: the published national digital policy, the basics everyone needs,
// six job paths with three steps and a local hiring picture each, and where
// to study them here.

import type { Metadata } from "next";
import { CareerRoadmapPage } from "@/components/roadmap/CareerRoadmapPage";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "IT Career Roadmap — IDIC",
  description:
    "Six IT job paths for students in Cambodia — websites, backend, phone apps, data and AI, security, and IT support. Who hires for each one here, how it maps to the national digital policy 2021–2035, what to learn, and where to study it free or on a government scholarship.",
  keywords: [
    "IT career roadmap Cambodia",
    "IT jobs Cambodia",
    "Cambodia digital economy policy framework",
    "Cambodia digital government policy",
    "CADT scholarship",
    "Techo Digital Talent",
    "learn programming Cambodia",
    "IT jobs for students",
    "frontend developer",
    "cyber security career",
    "data analyst career",
    "IDIC",
  ],
  alternates: { canonical: absoluteUrl("/roadmap") },
  openGraph: {
    title: "IT Career Roadmap — IDIC",
    description:
      "Pick one of six IT job paths and see what to learn, what to make, and where to learn it free.",
    url: absoluteUrl("/roadmap"),
    siteName: SITE_NAME,
    type: "article",
  },
};

export default function RoadmapRoute() {
  return <CareerRoadmapPage />;
}
