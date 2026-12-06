// Route: /profile
// The instructor's faculty profile — portrait, biography, education,
// experience, expertise, and the course taught.

import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/ProfilePage";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kanel Soeng — Instructor",
  description:
    "Kanel Soeng, instructor for Introduction to Information Technology at IDIC. Nearly 20 years in software engineering, data engineering and technology leadership — biography, education, experience, and contact.",
  alternates: { canonical: absoluteUrl("/profile") },
  openGraph: {
    title: "Kanel Soeng — Instructor",
    description:
      "Instructor profile for IDIC's Introduction to Information Technology course.",
    url: absoluteUrl("/profile"),
    siteName: SITE_NAME,
    type: "profile",
  },
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
